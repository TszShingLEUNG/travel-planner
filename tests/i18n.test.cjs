const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'i18n.js'), 'utf8');

function setup({ saved, browserLanguage = 'en-US', failStorage = false } = {}) {
    const values = new Map(saved ? [['etravel-language', saved]] : []);
    const selector = {
        value: '',
        addEventListener(type, handler) { this[type] = handler; }
    };
    const status = { textContent: '', isConnected: true };
    const text = { data: ' Itinerary ', isConnected: true, parentElement: { closest: () => false } };
    const label = {
        isConnected: true,
        attributes: { 'aria-label': 'Language' },
        getAttribute(name) { return this.attributes[name] || null; },
        setAttribute(name, value) { this.attributes[name] = value; }
    };
    const document = {
        documentElement: {},
        body: { querySelectorAll: () => [label] },
        getElementById: id => id === 'languageSelect' ? selector : status,
        createTreeWalker: () => {
            let visited = false;
            return { currentNode: text, nextNode() { if (visited) return false; visited = true; return true; } };
        }
    };
    const localStorage = {
        getItem(key) { if (failStorage) throw new Error('unavailable'); return values.get(key) || null; },
        setItem(key, value) { if (failStorage) throw new Error('unavailable'); values.set(key, value); }
    };
    const window = { dispatchEvent() {} };
    const context = {
        document, localStorage, window, navigator: { language: browserLanguage },
        NodeFilter: { SHOW_TEXT: 4 }, CustomEvent: class { constructor(type, options) { this.type = type; this.detail = options.detail; } },
        console: { error() {} }
    };
    vm.runInNewContext(source, context);
    return { window, selector, text, label, status, values, document };
}

test('all supported languages translate navigation and preserve the chosen preference', () => {
    const app = setup();
    const expected = {
        en: 'Itinerary', 'zh-Hant': '行程', 'zh-Hans': '行程',
        ja: '旅程', es: 'Itinerario', fr: 'Itinéraire', ko: '일정', de: 'Reiseplan'
    };
    for (const [language, translated] of Object.entries(expected)) {
        app.selector.value = language;
        app.selector.change();
        assert.equal(app.text.data, ` ${translated} `);
        assert.equal(app.document.documentElement.lang, language);
        assert.equal(app.values.get('etravel-language'), language);
        assert.notEqual(app.label.attributes['aria-label'], '');
    }
    assert.equal(setup({ saved: 'de' }).selector.value, 'de');
});

test('selects Chinese variants from browser settings and falls back for invalid preferences', () => {
    assert.equal(setup({ browserLanguage: 'zh-HK' }).selector.value, 'zh-Hant');
    assert.equal(setup({ browserLanguage: 'zh-CN' }).selector.value, 'zh-Hans');
    assert.equal(setup({ browserLanguage: 'zh-Hans-HK' }).selector.value, 'zh-Hans');
    assert.equal(setup({ saved: 'invalid', browserLanguage: 'ja-JP' }).selector.value, 'ja');
    assert.equal(setup({ browserLanguage: 'it-IT' }).selector.value, 'en');
});

test('screenshot import controls and confirmation messages have translations', () => {
    const app = setup();
    for (const language of ['zh-Hant', 'zh-Hans', 'ja', 'es', 'fr', 'ko', 'de']) {
        app.selector.value = language;
        app.selector.change();
        for (const text of ['Import screenshot', 'Create candidates', 'Confirm every selected place before saving.']) {
            assert.notEqual(app.window.TravelI18n.t(text), text, `${language}: ${text}`);
        }
    }
});

test('translates status updates without altering unknown or user-provided text', () => {
    const app = setup();
    const element = { textContent: '', isConnected: true };
    app.window.TravelI18n.setText(element, 'Signing in...');
    app.selector.value = 'zh-Hant';
    app.selector.change();
    assert.equal(element.textContent, '正在登入…');
    app.window.TravelI18n.setText(element, 'User-entered place');
    app.selector.value = 'ja';
    app.selector.change();
    assert.equal(element.textContent, 'User-entered place');
});

test('translates lookup results while preserving the original place label', () => {
    const app = setup();
    const element = { textContent: '', isConnected: true };
    app.window.TravelI18n.setText(element, 'Found: {label}. Check this is the correct location.', { label: 'Tokyo {lat}' });
    app.selector.value = 'zh-Hant';
    app.selector.change();
    assert.equal(element.textContent, '已找到：Tokyo {lat}。請確認位置正確。');
});

test('shows an explicit warning when language preference cannot be stored', () => {
    const app = setup({ failStorage: true, browserLanguage: 'zh-HK' });
    assert.match(app.status.textContent, /無法/);
    app.selector.value = 'en';
    app.selector.change();
    assert.match(app.status.textContent, /Could not save/);
});
