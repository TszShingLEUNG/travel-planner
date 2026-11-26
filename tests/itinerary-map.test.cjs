const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'itinerary-map.js'), 'utf8');

function setup(invokeMap) {
    const elements = new Map();
    const listeners = {};
    const group = {
        layers: [],
        addTo() { return this; },
        clearLayers() { this.layers = []; }
    };
    const map = {
        attributionControl: { setPrefix() {}, setPosition() {} },
        setView(point, zoom) { this.view = { point, zoom }; return this; },
        fitBounds() {}, invalidateSize() {}, closePopup() {},
        getZoom() { return 12; },
        removeLayer() {}
    };
    function element(id) {
        if (!elements.has(id)) {
            const classes = new Set();
            elements.set(id, {
                value: '', textContent: '', disabled: false, hidden: false,
                firstElementChild: {}, listeners: {},
                classList: { toggle(name) { if (classes.has(name)) { classes.delete(name); return false; } classes.add(name); return true; } },
                addEventListener(type, fn) { this.listeners[type] = fn; },
                setAttribute(name, value) { this[name] = value; },
                scrollIntoView() { this.scrolled = true; }
            });
        }
        return elements.get(id);
    }
    function layer(kind, point, options) {
        return {
            kind, point, options,
            addTo(target) { if (target.layers) target.layers.push(this); return this; },
            bindPopup(label) { this.label = label; return this; },
            getLatLng() { return this.point; },
            openPopup() { this.opened = true; }
        };
    }
    const L = {
        map: () => map,
        tileLayer: () => layer('tile'),
        layerGroup: () => group,
        marker: (point, options) => layer('marker', point, options),
        polyline: (points, options) => layer('polyline', points, options),
        geoJSON: (data, options) => layer('geoJSON', data, options),
        circle: (point, options) => layer('circle', point, options),
        circleMarker: (point, options) => layer('circleMarker', point, options),
        divIcon: options => options,
        latLng: ([lat, lng]) => ({
            lat, lng,
            distanceTo(other) { return Math.hypot(other.lat - lat, other.lng - lng); }
        })
    };
    const win = {
        TravelAccount: { isSignedIn: () => true, invokeMap },
        addEventListener() {}
    };
    const document = {
        getElementById: element,
        createElement: () => ({}),
        addEventListener: (type, fn) => { listeners[type] = fn; }
    };
    const navigator = {
        geolocation: {
            getCurrentPosition: success => success({ coords: { latitude: 2, longitude: 3, accuracy: 10 } })
        }
    };
    vm.runInNewContext(source, { window: win, document, navigator, L, Map, setTimeout, alert() {} });
    return { api: win.itineraryMap, map, group, element, ready: () => listeners.DOMContentLoaded() };
}

function spot(id, longitude, transport = 'walking', startTime = '') {
    return { id, name: `Spot ${id}`, latitude: 0, longitude, transport, startTime };
}

test('numbers real and illustrative routes in chronological order and focuses a spot', async () => {
    const app = setup(async () => ({
        features: [{ geometry: { type: 'LineString', coordinates: [[0, 0], [4, 0], [10, 0]] } }]
    }));
    await app.api.render([spot(3, 12, 'walking', '11:00'), spot(2, 10, 'transit', '10:00'), spot(1, 0, 'walking', '09:00')]);
    const numbers = app.group.layers.filter(item => item.options && item.options.icon);
    assert.deepEqual(numbers.map(item => item.options.icon.html), ['1', '2']);
    assert.deepEqual(Array.from(numbers[0].point), [0, 5]);
    assert.deepEqual(Array.from(numbers[1].point), [0, 11]);
    app.api.focusSpot(2);
    const marker = app.group.layers.find(item => item.label && item.label.textContent === '2. Spot 2');
    assert.equal(marker.opened, true);
    assert.equal(app.element('mapWrap').scrolled, true);
    assert.deepEqual(Array.from(app.map.view.point), [0, 10]);
    assert.match(app.element('mapStatus').textContent, /illustrative/);
});

test('missing locations do not create misleading connections and later route numbers retain their order', async () => {
    const app = setup(async () => { throw new Error('Unexpected request'); });
    await app.api.render([spot(1, 0), { id: 2, name: 'Missing' }, spot(3, 3, 'transit'), spot(4, 5)]);
    const numbers = app.group.layers.filter(item => item.options && item.options.icon);
    assert.deepEqual(numbers.map(item => item.options.icon.html), ['3']);
    assert.match(app.element('mapStatus').textContent, /1 spot/);
});

test('a late route cannot add labels after changing the displayed day', async () => {
    let resolveRoute;
    const app = setup(() => new Promise(resolve => { resolveRoute = resolve; }));
    const first = app.api.render([spot(1, 0), spot(2, 2)]);
    await app.api.render([]);
    resolveRoute({ features: [{ geometry: { type: 'LineString', coordinates: [[0, 0], [2, 0]] } }] });
    await first;
    assert.equal(app.group.layers.length, 0);
    assert.match(app.element('mapStatus').textContent, /Add locations/);
});

test('location control hides when the map is shrunk', () => {
    const app = setup(async () => ({}));
    app.ready();
    app.element('mapLocationBtn').listeners.click();
    assert.match(app.element('mapStatus').textContent, /not saved/);
    const toggle = app.element('mapToggle');
    toggle.listeners.click.call(toggle);
    assert.equal(app.element('mapLocationBtn').hidden, true);
    assert.equal(toggle['aria-label'], 'Expand map');
    toggle.listeners.click.call(toggle);
    assert.equal(app.element('mapLocationBtn').hidden, false);
});
