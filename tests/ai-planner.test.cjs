const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { stripTypeScriptTypes } = require('node:module');

const source = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'functions', 'ai-planner', 'index.ts'), 'utf8');

function setup(options = {}) {
    let handler;
    const calls = [];
    const env = {
        SUPABASE_URL: 'https://example.invalid',
        SUPABASE_SERVICE_ROLE_KEY: 'test-service-key',
        SUPABASE_PUBLISHABLE_KEYS: '{"default":"test-public-key"}',
        AI_ALLOWED_EMAIL: 'owner@example.invalid',
        OPENROUTER_API_KEY: 'test-ai-key',
        GOOGLE_PLACES_API_KEY: 'test-places-key',
        ...options.env
    };
    const user = options.user === undefined
        ? { email: 'owner@example.invalid', email_confirmed_at: '2027-01-01' }
        : options.user;
    const createClient = (url, key) => key === env.SUPABASE_SERVICE_ROLE_KEY
        ? { rpc: async (name, args) => {
            calls.push({ type: 'quota', name, args });
            return { data: options.quota === undefined ? true : options.quota, error: options.quotaError || null };
        } }
        : { auth: { getUser: async token => ({ data: { user }, error: options.authError || null }) } };
    const fakeFetch = async (url, request) => {
        calls.push({ type: 'provider', url, request });
        if (options.providerStatus) return new Response('', { status: options.providerStatus });
        const content = options.content || '{"suggestions":[{"name":"Kyoto Tower","reason":"Views"}]}';
        const body = url.includes('openrouter')
            ? { choices: [{ message: { content } }] }
            : { places: [{ displayName: { text: 'Kyoto Tower' }, rating: 4.2 }] };
        return Response.json(body);
    };
    const javascript = stripTypeScriptTypes(source.replace(/^import .*;\s*/, ''));
    vm.runInNewContext(javascript, {
        createClient, Deno: { env: { get: key => env[key] }, serve: fn => { handler = fn; } },
        Response, Request, AbortSignal, fetch: fakeFetch, console
    });
    const request = (body, authorization = 'Bearer test-token') => handler(new Request('https://example.invalid', {
        method: 'POST', headers: { authorization, 'content-type': 'application/json' }, body: JSON.stringify(body)
    }));
    return { request, calls };
}

test('planner rejects unconfirmed and unauthorised accounts before spending quota', async () => {
    for (const user of [
        { email: 'someone@example.invalid', email_confirmed_at: '2027-01-01' },
        { email: 'owner@example.invalid', email_confirmed_at: null }
    ]) {
        const app = setup({ user });
        const result = await app.request({ action: 'generate', city: 'Kyoto', mode: 'culture', language: 'en' });
        assert.equal(result.status, 403);
        assert.equal(app.calls.length, 0);
    }
});

test('planner checks quota before calling providers and refuses invalid requests', async () => {
    const app = setup({ quota: false });
    const limited = await app.request({ action: 'places', city: 'Kyoto', name: 'Tower' });
    assert.equal(limited.status, 429);
    assert.equal(app.calls.length, 1);
    assert.equal(app.calls[0].args.request_kind, 'places');
    const invalid = await app.request({ action: 'generate', city: 'https://booking.invalid/secret', mode: 'culture', language: 'en' });
    assert.equal(invalid.status, 400);
    const privateText = await app.request({ action: 'generate', city: 'Kyoto 2027-01-01', mode: 'culture', language: 'en' });
    assert.equal(privateText.status, 400);
    assert.equal(app.calls.length, 1);
});

test('AI sends only approved public inputs, and responses cannot be cached', async () => {
    const app = setup();
    const result = await app.request({
        action: 'generate', city: 'Kyoto', mode: 'culture', language: 'en',
        bookingUrl: 'https://booking.invalid/private', hotel: 'Private hotel', travelDate: '2027-01-01'
    });
    assert.equal(result.status, 200);
    assert.equal(result.headers.get('cache-control'), 'no-store');
    const outgoing = app.calls.find(call => call.type === 'provider');
    const body = JSON.parse(outgoing.request.body);
    assert.equal(app.calls[0].args.request_kind, 'ai');
    assert.match(body.messages[1].content, /Kyoto/);
    assert.doesNotMatch(JSON.stringify(body), /booking\.invalid|Private hotel|2027-01-01/);
    assert.equal(body.provider.data_collection, 'deny');
    assert.equal((await result.json()).suggestions[0].name, 'Kyoto Tower');
});

test('invalid provider output fails explicitly and Google requests use the separate limit', async () => {
    const malformed = setup({ content: '{"suggestions":[]}' });
    assert.equal((await malformed.request({ action: 'generate', city: 'Kyoto', mode: 'culture', language: 'en' })).status, 502);
    const places = setup();
    const response = await places.request({ action: 'places', city: 'Kyoto', name: 'Tower' });
    assert.equal(response.status, 200);
    assert.equal(places.calls[0].args.request_kind, 'places');
    assert.match(places.calls[1].request.headers['X-Goog-FieldMask'], /reviews/);
    assert.equal(response.headers.get('cache-control'), 'no-store');
});
