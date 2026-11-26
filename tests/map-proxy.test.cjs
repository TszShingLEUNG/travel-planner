const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { stripTypeScriptTypes } = require('node:module');

function createHandler(settings = {}) {
    let handler;
    const calls = [];
    const variables = {
        SUPABASE_URL: 'https://example.supabase.co',
        SUPABASE_PUBLISHABLE_KEYS: JSON.stringify({ default: 'public-key' }),
        ORS_API_KEY: 'server-only-key',
        ...settings.variables
    };
    const client = {
        auth: { getUser: async token => ({
            data: { user: token === 'valid-session' ? { id: 'user-id' } : null },
            error: null
        }) },
        rpc: async () => ({ data: settings.allowed !== false, error: settings.quotaError || null })
    };
    const sandbox = {
        Deno: { env: { get: name => variables[name] }, serve: callback => { handler = callback; } },
        createClient: () => client,
        Response, Request, URL, AbortSignal,
        console: { error() {} },
        fetch: async (url, options) => {
            calls.push({ url: String(url), options });
            return settings.upstream || Response.json({ features: [] });
        }
    };
    const source = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'functions', 'map-proxy', 'index.ts'), 'utf8')
        .replace('import { createClient } from "npm:@supabase/supabase-js@2.112.3";', '');
    vm.runInNewContext(stripTypeScriptTypes(source), sandbox);
    return { handler, calls };
}

function request(body, token = 'valid-session') {
    const headers = { 'content-type': 'application/json' };
    if (token) headers.authorization = `Bearer ${token}`;
    return new Request('https://example.test/map-proxy', {
        method: 'POST', headers, body: JSON.stringify(body)
    });
}

test('requires a valid user session before using the provider', async () => {
    const { handler, calls } = createHandler();
    assert.equal((await handler(request({ action: 'geocode', address: 'Tokyo' }, null))).status, 401);
    assert.equal((await handler(request({ action: 'geocode', address: 'Tokyo' }, 'invalid'))).status, 401);
    assert.equal(calls.length, 0);
});

test('rejects invalid endpoints and coordinates before consuming provider quota', async () => {
    const { handler, calls } = createHandler();
    assert.equal((await handler(request({ action: 'route', profile: 'https://other.example', coordinates: [[1, 2], [3, 4]] }))).status, 400);
    assert.equal((await handler(request({ action: 'route', profile: 'foot-walking', coordinates: [[181, 2], [3, 4]] }))).status, 400);
    assert.equal((await handler(request({ action: 'geocode', address: 'x'.repeat(201) }))).status, 400);
    assert.equal(calls.length, 0);
});

test('enforces quota before contacting the provider', async () => {
    const { handler, calls } = createHandler({ allowed: false });
    const response = await handler(request({ action: 'geocode', address: 'Tokyo' }));
    assert.equal(response.status, 429);
    assert.equal(calls.length, 0);
});

test('geocoding and routing use the server key without returning it', async () => {
    const { handler, calls } = createHandler();
    const geocode = await handler(request({ action: 'geocode', address: 'Tokyo' }));
    assert.equal(geocode.status, 200);
    assert.equal(new URL(calls[0].url).origin, 'https://api.heigit.org');
    assert.equal(new URL(calls[0].url).pathname, '/pelias/v1/search');
    assert.equal(new URL(calls[0].url).searchParams.get('api_key'), 'server-only-key');
    assert.doesNotMatch(await geocode.text(), /server-only-key/);
    const route = await handler(request({ action: 'route', profile: 'driving-car', coordinates: [[114, 22], [115, 23]] }));
    assert.equal(route.status, 200);
    assert.equal(new URL(calls[1].url).pathname, '/openrouteservice/v2/directions/driving-car/geojson');
    assert.equal(calls[1].options.headers.Authorization, 'server-only-key');
    assert.doesNotMatch(await route.text(), /server-only-key/);
});

test('upstream and quota failures do not expose credentials', async () => {
    const provider = createHandler({ upstream: new Response('server-only-key', { status: 403 }) });
    const response = await provider.handler(request({ action: 'geocode', address: 'Tokyo' }));
    assert.equal(response.status, 502);
    assert.doesNotMatch(await response.text(), /server-only-key/);
    const quota = createHandler({ quotaError: { message: 'database failure' } });
    assert.equal((await quota.handler(request({ action: 'geocode', address: 'Tokyo' }))).status, 503);
    assert.equal(quota.calls.length, 0);
});

test('reports missing or malformed server configuration without invoking the provider', async () => {
    for (const variables of [
        { ORS_API_KEY: '' },
        { SUPABASE_PUBLISHABLE_KEYS: 'invalid' },
        { SUPABASE_PUBLISHABLE_KEYS: '{}' }
    ]) {
        const { handler, calls } = createHandler({ variables });
        assert.equal((await handler(request({ action: 'geocode', address: 'Tokyo' }))).status, 503);
        assert.equal(calls.length, 0);
    }
});
