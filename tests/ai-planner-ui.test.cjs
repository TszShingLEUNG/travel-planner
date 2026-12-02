const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function setup() {
    class Element {
        constructor(tag) { this.tag = tag; this.children = []; this.textContent = ''; this.style = {}; }
        appendChild(child) { this.children.push(child); return child; }
        append(...children) { this.children.push(...children); }
        replaceChildren(...children) { this.children = children; }
    }
    const win = {};
    const document = {
        addEventListener() {},
        createElement: tag => new Element(tag),
        createTextNode: text => ({ textContent: text })
    };
    win.TravelI18n = { t: value => value, setText: (element, value) => { element.textContent = value; } };
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'ai-planner.js'), 'utf8'), {
        window: win, document, URL, Number, String
    });
    return { api: win.AiPlanner, Element };
}

test('only allows HTTPS external links', () => {
    const { api } = setup();
    assert.equal(api.safeHttps('javascript:alert(1)'), null);
    assert.equal(api.safeHttps('http://example.test/'), null);
    assert.equal(api.safeHttps('https://example.test/a'), 'https://example.test/a');
});

test('Google result keeps logo, author attribution, review and third-party credits together', () => {
    const { api, Element } = setup();
    const parent = new Element('div');
    api.displayGoogle(parent, {
        displayName: { text: 'Example Place' }, formattedAddress: 'Example address',
        rating: 4.2, userRatingCount: 123, googleMapsUri: 'https://maps.google.com/example',
        attributions: [{ provider: 'Example provider', providerUri: 'https://example.test/' }],
        reviews: [
            { authorAttribution: { displayName: 'Reviewer', uri: 'https://maps.google.com/user',
                photoUri: 'https://example.test/avatar' }, rating: 5, text: { text: 'Nice place' } },
            { authorAttribution: { displayName: 'Missing details' }, text: { text: 'Do not display' } }
        ]
    });
    const nodes = [];
    function walk(node) { nodes.push(node); for (const child of node.children || []) walk(child); }
    walk(parent);
    assert.ok(nodes.some(node => node.tag === 'img' && node.alt === 'Google Maps'));
    assert.ok(nodes.some(node => node.tag === 'a' && node.textContent === 'Reviewer' && node.rel === 'noopener noreferrer'));
    assert.ok(nodes.some(node => node.textContent === 'Example provider'));
    assert.ok(nodes.some(node => node.textContent === 'Nice place'));
    assert.ok(!nodes.some(node => node.textContent === 'Do not display'));
    assert.ok(nodes.some(node => /could not be displayed/.test(node.textContent)));
    assert.ok(nodes.some(node => node.textContent === '★ 4.2 / 5 (123)'));
});
