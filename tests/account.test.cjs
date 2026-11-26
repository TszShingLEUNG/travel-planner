const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'account.js'), 'utf8');

function setup(hash = '', search = '') {
    const elements = new Map();
    const listeners = {};
    const calls = { resets: [], updates: [], tabs: [] };
    let authListener;
    const auth = {
        onAuthStateChange: fn => { authListener = fn; },
        resetPasswordForEmail: async (email, options) => {
            calls.resets.push({ email, options });
            return { error: null };
        },
        updateUser: async values => {
            calls.updates.push(values);
            return { error: null };
        },
        signOut: async () => {
            authListener('SIGNED_OUT', null);
            return { error: null };
        }
    };
    function element(id) {
        if (!elements.has(id)) {
            const hidden = new Set(['d-none']);
            elements.set(id, {
                value: '', textContent: '', disabled: false, listeners: {},
                classList: {
                    toggle: (name, force) => force ? hidden.add(name) : hidden.delete(name),
                    contains: name => hidden.has(name)
                },
                addEventListener(type, fn) { this.listeners[type] = fn; },
                checkValidity() { return this.value.includes('@'); }
            });
        }
        return elements.get(id);
    }
    const win = {
        TRAVEL_CONFIG: { supabaseUrl: 'https://example.test', supabasePublishableKey: 'public' },
        supabase: { createClient: () => ({ auth }) },
        switchTab: tab => calls.tabs.push(tab),
        dispatchEvent: () => {}
    };
    const location = {
        href: `https://example.test/app/${search}${hash}`, protocol: 'https:',
        hostname: 'example.test', hash, search
    };
    const document = {
        getElementById: element,
        addEventListener: (type, fn) => { listeners[type] = fn; }
    };
    vm.runInNewContext(source, {
        window: win, document, location, URL, URLSearchParams, Response,
        fetch, Event, setTimeout
    });
    return {
        element, calls, auth,
        emit: (event, session) => authListener(event, session),
        ready: () => listeners.DOMContentLoaded()
    };
}

test('requests a recovery link without exposing whether an account exists', async () => {
    const app = setup('#invite=private', '?ignored=1');
    app.ready();
    const email = app.element('accountEmail');
    await app.element('forgotPasswordBtn').listeners.click();
    assert.match(app.element('accountStatus').textContent, /valid email/i);
    email.value = 'person@example.test';
    await app.element('forgotPasswordBtn').listeners.click();
    assert.equal(app.calls.resets.length, 1);
    assert.equal(app.calls.resets[0].email, email.value);
    assert.equal(app.calls.resets[0].options.redirectTo, 'https://example.test/app/');
    assert.match(app.element('accountStatus').textContent, /If an account exists/);
});

test('handles a recovery event received before DOM ready and checks confirmation', async () => {
    const app = setup('#type=recovery');
    app.emit('PASSWORD_RECOVERY', { user: { id: 'user', email: 'person@example.test' } });
    app.ready();
    assert.equal(app.element('accountRecovery').classList.contains('d-none'), false);
    assert.equal(app.calls.tabs.at(-1), 'date-selection');
    app.element('newPassword').value = 'new-password';
    app.element('confirmPassword').value = 'different';
    await app.element('updatePasswordBtn').listeners.click();
    assert.equal(app.calls.updates.length, 0);
    assert.match(app.element('accountStatus').textContent, /same new password/);
    app.element('confirmPassword').value = 'new-password';
    await app.element('updatePasswordBtn').listeners.click();
    assert.equal(app.calls.updates[0].password, 'new-password');
    assert.equal(app.element('newPassword').value, '');
    assert.equal(app.element('confirmPassword').value, '');
    assert.equal(app.element('accountRecovery').classList.contains('d-none'), true);
    assert.match(app.element('accountStatus').textContent, /Password updated/);
});

test('reports invalid links and server failures, and lets the user cancel recovery', async () => {
    const app = setup('#error=access_denied&error_code=otp_expired');
    app.ready();
    assert.match(app.element('accountStatus').textContent, /invalid or expired/);
    app.element('accountEmail').value = 'person@example.test';
    app.auth.resetPasswordForEmail = async () => ({ error: { message: 'rate limited' } });
    await app.element('forgotPasswordBtn').listeners.click();
    assert.match(app.element('accountStatus').textContent, /rate limited/);
    app.emit('PASSWORD_RECOVERY', { user: { id: 'user', email: 'person@example.test' } });
    app.element('newPassword').value = 'not-saved';
    await app.element('cancelRecoveryBtn').listeners.click();
    assert.equal(app.element('newPassword').value, '');
    assert.equal(app.element('accountSignedOut').classList.contains('d-none'), false);
});
