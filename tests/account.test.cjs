const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'account.js'), 'utf8');

function setup(hash = '', search = '', persisted = new Map(), initialTime = 1000000) {
    const elements = new Map();
    const listeners = {};
    const calls = { resets: [], updates: [], tabs: [], signups: [], resends: [], modal: [], signins: [] };
    const timers = new Map();
    let timerId = 0;
    let now = initialTime;
    let clientOptions;
    let authListener;
    const auth = {
        onAuthStateChange: fn => { authListener = fn; },
        signInWithPassword: async values => {
            calls.signins.push(values);
            const session = { user: { id: 'user', email: values.email } };
            authListener('SIGNED_IN', session);
            return { data: { session }, error: null };
        },
        signUp: async values => {
            calls.signups.push(values);
            return { data: { session: null }, error: null };
        },
        resend: async values => {
            calls.resends.push(values);
            return { error: null };
        },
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
                focus() {},
                checkValidity() { return this.value.includes('@'); }
            });
        }
        return elements.get(id);
    }
    const win = {
        TRAVEL_CONFIG: {
            supabaseUrl: 'https://example.test', supabasePublishableKey: 'public',
            signupRedirectUrl: 'https://example.test/app/'
        },
        supabase: { createClient: (_url, _key, options) => { clientOptions = options; return { auth }; } },
        sessionStorage: {
            getItem: key => persisted.has(key) ? persisted.get(key) : null,
            setItem: (key, value) => persisted.set(key, String(value)),
            removeItem: key => persisted.delete(key)
        },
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
        fetch, Event,
        Date: class extends Date { static now() { return now; } },
        setTimeout: (fn, delay) => { const id = ++timerId; timers.set(id, { fn, at: now + delay }); return id; },
        clearTimeout: id => timers.delete(id),
        bootstrap: { Modal: class {
            constructor(el) { this.el = el; }
            show() { calls.modal.push('show'); if (this.el.listeners['shown.bs.modal']) this.el.listeners['shown.bs.modal'](); }
            hide() {
                calls.modal.push('hide');
                if (this.el.listeners['hidden.bs.modal']) this.el.listeners['hidden.bs.modal']();
            }
        } }
    });
    return {
        element, calls, auth, storage: clientOptions.auth.storage, storageKey: clientOptions.auth.storageKey,
        persisted, account: win.TravelAccount,
        advance: ms => { now += ms; for (const [id, timer] of timers) { if (timer.at <= now) { timers.delete(id); timer.fn(); } } },
        emit: (event, session) => authListener(event, session),
        ready: () => listeners.DOMContentLoaded()
    };
}

test('persists in this tab for four hours without extending the deadline on refresh', async () => {
    const app = setup();
    app.ready();
    assert.equal(app.storageKey, 'sb-example-auth-token');
    app.storage.setItem(app.storageKey, 'first-session');
    const expiry = app.persisted.get(`${app.storageKey}-etravel-expiry`);
    app.emit('SIGNED_IN', { user: { id: 'user', email: 'person@example.test' } });
    app.advance(3 * 60 * 60 * 1000);
    app.storage.setItem(app.storageKey, 'refreshed-session');
    assert.equal(app.persisted.get(`${app.storageKey}-etravel-expiry`), expiry);
    const reloaded = setup('', '', app.persisted, 1000000 + 3 * 60 * 60 * 1000);
    assert.equal(reloaded.storage.getItem(reloaded.storageKey), 'refreshed-session');
    assert.equal(reloaded.persisted.get(`${reloaded.storageKey}-etravel-expiry`), expiry);
    app.advance(60 * 60 * 1000);
    assert.equal(app.account.isSignedIn(), false);
    assert.match(app.element('accountStatus').textContent, /four-hour session expired/);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(app.persisted.has(app.storageKey), false);
});

test('rejects expired stored sessions on reload and does not restore them', () => {
    const saved = new Map([
        ['sb-example-auth-token', 'expired'],
        ['sb-example-auth-token-etravel-expiry', '1000']
    ]);
    const app = setup('', '', saved, 2000);
    assert.equal(app.storage.getItem(app.storageKey), null);
    assert.equal(saved.has(app.storageKey), false);
    assert.throws(() => app.storage.setItem(app.storageKey, 'refresh'), /expired/);
});

test('opens sign-in dialog and shows account information only after sign-in', async () => {
    const app = setup();
    app.ready();
    assert.equal(app.element('accountCard').classList.contains('d-none'), true);
    assert.equal(app.element('overviewLoginBtn').classList.contains('d-none'), false);
    app.account.openSignIn();
    assert.deepEqual(app.calls.modal, ['show']);
    app.element('accountEmail').value = 'person@example.test';
    app.element('accountPassword').value = 'password';
    await app.element('loginForm').listeners.submit({ preventDefault() {} });
    assert.equal(app.calls.signins[0].email, 'person@example.test');
    assert.equal(app.element('overviewLoginBtn').classList.contains('d-none'), true);
    assert.equal(app.element('accountCard').classList.contains('d-none'), false);
    assert.equal(app.element('accountEmailLabel').textContent, 'person@example.test');
    assert.equal(app.element('accountPassword').value, '');
    assert.deepEqual(app.calls.modal, ['show', 'hide']);
});

test('forgot password switches dialog mode and can return to sign-in', () => {
    const app = setup();
    app.ready();
    app.account.openSignIn();
    app.element('forgotPasswordBtn').listeners.click();
    assert.equal(app.element('accountPasswordWrap').classList.contains('d-none'), true);
    assert.equal(app.element('resetActions').classList.contains('d-none'), false);
    assert.equal(app.element('accountPassword').disabled, true);
    app.element('backToSignInBtn').listeners.click();
    assert.equal(app.element('accountPasswordWrap').classList.contains('d-none'), false);
    assert.equal(app.element('resetActions').classList.contains('d-none'), true);
    assert.equal(app.element('accountPassword').disabled, false);
});

test('opens signup modal and sends a public confirmation redirect', async () => {
    const app = setup('#invite=private', '?ignored=1');
    app.ready();
    app.element('accountEmail').value = 'person@example.test';
    app.element('signUpBtn').listeners.click();
    assert.deepEqual(app.calls.modal, ['hide', 'show']);
    assert.equal(app.element('signupEmail').value, 'person@example.test');
    app.element('signupPassword').value = 'new-password';
    app.element('signupConfirmPassword').value = 'wrong';
    await app.element('signupForm').listeners.submit({ preventDefault() {} });
    assert.equal(app.calls.signups.length, 0);
    assert.match(app.element('signupStatus').textContent, /same password/);
    app.element('signupConfirmPassword').value = 'new-password';
    await app.element('signupForm').listeners.submit({ preventDefault() {} });
    assert.equal(app.calls.signups.length, 1);
    assert.equal(app.calls.signups[0].email, 'person@example.test');
    assert.equal(app.calls.signups[0].options.emailRedirectTo, 'https://example.test/app/');
    assert.equal(app.element('signupPassword').value, '');
    assert.equal(app.element('signupConfirmPassword').value, '');
    assert.match(app.element('signupStatus').textContent, /confirmation link/);
});

test('resends confirmation without requiring a password and surfaces provider errors', async () => {
    const app = setup();
    app.ready();
    await app.element('resendSignupBtn').listeners.click();
    assert.match(app.element('signupStatus').textContent, /Enter the email address/);
    app.element('signupEmail').value = 'person@example.test';
    await app.element('resendSignupBtn').listeners.click();
    assert.equal(app.calls.resends[0].type, 'signup');
    assert.equal(app.calls.resends[0].options.emailRedirectTo, 'https://example.test/app/');
    assert.match(app.element('signupStatus').textContent, /If this account needs confirmation/);
    app.auth.resend = async () => ({ error: { message: 'rate limited' } });
    await app.element('resendSignupBtn').listeners.click();
    assert.match(app.element('signupStatus').textContent, /rate limited/);
});

test('clears registration passwords on close and prevents closing during requests', async () => {
    const app = setup();
    app.ready();
    app.element('signupPassword').value = 'secret';
    app.element('signupConfirmPassword').value = 'secret';
    app.element('signupModal').listeners['hidden.bs.modal']();
    assert.equal(app.element('signupPassword').value, '');
    assert.equal(app.element('signupConfirmPassword').value, '');
    let finish;
    app.auth.resend = () => new Promise(resolve => { finish = resolve; });
    app.element('signupEmail').value = 'person@example.test';
    const request = app.element('resendSignupBtn').listeners.click();
    let prevented = false;
    app.element('signupModal').listeners['hide.bs.modal']({ preventDefault() { prevented = true; } });
    assert.equal(prevented, true);
    finish({ error: null });
    await request;
    assert.equal(app.element('resendSignupBtn').disabled, false);
});

test('requests a recovery link without exposing whether an account exists', async () => {
    const app = setup('#invite=private', '?ignored=1');
    app.ready();
    const email = app.element('accountEmail');
    await app.element('forgotPasswordBtn').listeners.click();
    await app.element('loginForm').listeners.submit({ preventDefault() {} });
    assert.match(app.element('accountStatus').textContent, /valid email/i);
    email.value = 'person@example.test';
    await app.element('loginForm').listeners.submit({ preventDefault() {} });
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
    await app.element('loginForm').listeners.submit({ preventDefault() {} });
    assert.match(app.element('accountStatus').textContent, /rate limited/);
    app.emit('PASSWORD_RECOVERY', { user: { id: 'user', email: 'person@example.test' } });
    app.element('newPassword').value = 'not-saved';
    await app.element('cancelRecoveryBtn').listeners.click();
    assert.equal(app.element('newPassword').value, '');
    assert.equal(app.element('overviewLoginBtn').classList.contains('d-none'), false);
});

test('sign-in failure remains visible in the dialog', async () => {
    const app = setup();
    app.ready();
    app.account.openSignIn();
    app.element('accountEmail').value = 'person@example.test';
    app.element('accountPassword').value = 'wrong-password';
    app.auth.signInWithPassword = async () => ({ data: { session: null }, error: { message: 'Invalid credentials' } });
    await app.element('loginForm').listeners.submit({ preventDefault() {} });
    assert.match(app.element('loginStatus').textContent, /Invalid credentials/);
    assert.equal(app.element('overviewLoginBtn').classList.contains('d-none'), false);
    assert.deepEqual(app.calls.modal, ['show']);
});
