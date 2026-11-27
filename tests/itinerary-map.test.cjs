const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'itinerary-map.js'), 'utf8');

function setup(invokeMap) {
    const elements = new Map();
    const listeners = {};
    const createdLayers = [];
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
        const result = {
            kind, point, options,
            addTo(target) { if (target.layers) target.layers.push(this); return this; },
            bindPopup(label) { this.label = label; return this; },
            getLatLng() { return this.point; },
            openPopup() { this.opened = true; }
        };
        createdLayers.push(result);
        return result;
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
        createElement: () => ({
            children: [], textContent: '',
            appendChild(child) { this.children.push(child); }
        }),
        addEventListener: (type, fn) => { listeners[type] = fn; }
    };
    const navigator = {
        geolocation: {
            getCurrentPosition: success => success({ coords: { latitude: 2, longitude: 3, accuracy: 10 } })
        }
    };
    vm.runInNewContext(source, { window: win, document, navigator, L, Map, setTimeout, alert() {} });
    return { api: win.itineraryMap, map, group, element, createdLayers, ready: () => listeners.DOMContentLoaded() };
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
    const marker = app.group.layers.find(item => item.label && item.label.children[0].textContent === '2. Spot 2');
    assert.equal(marker.opened, true);
    assert.equal(marker.label.children[1].target, '_blank');
    assert.equal(marker.label.children[1].rel, 'noopener noreferrer');
    assert.match(marker.label.children[1].href, /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/);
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

test('walking and driving draw full provider geometry without replacing it with a straight line', async () => {
    const calls = [];
    const coordinates = [[0, 0], [1, 0.4], [2, 1], [3, 0.3], [4, 0]];
    const app = setup(async request => {
        calls.push(request);
        return { features: [{ geometry: { type: 'LineString', coordinates } }] };
    });
    await app.api.render([spot(1, 0, 'walking'), spot(2, 4, 'driving'), spot(3, 8)]);
    assert.deepEqual(calls.map(call => call.profile), ['foot-walking', 'driving-car']);
    const routes = app.group.layers.filter(item => item.kind === 'geoJSON');
    assert.equal(routes.length, 2);
    for (const route of routes) {
        assert.deepEqual(route.point.features[0].geometry.coordinates, coordinates);
        assert.equal(route.options.style.smoothFactor, 0);
    }
    assert.equal(app.group.layers.filter(item => item.kind === 'polyline').length, 0);
});

test('routing failures are reported without drawing a misleading straight-line fallback', async () => {
    const app = setup(async () => { throw new Error('Route service unavailable'); });
    await app.api.render([spot(1, 0, 'driving'), spot(2, 4)]);
    assert.match(app.element('mapStatus').textContent, /Route service unavailable/);
    assert.equal(app.group.layers.filter(item => item.kind === 'polyline' || item.kind === 'geoJSON').length, 0);
});

test('saved attraction lookup stores valid coordinates and clears them when the address changes', async () => {
    const requests = [];
    const app = setup(async request => {
        requests.push(request);
        return { features: [{ geometry: { coordinates: [135.77, 35.01] }, properties: { label: 'Kyoto' } }] };
    });
    app.ready();
    app.element('savedSpotAddress').value = 'Kyoto';
    await app.element('locateSavedSpotBtn').listeners.click();
    assert.equal(requests[0].address, 'Kyoto');
    const point = app.api.getSavedCoordinates();
    assert.equal(point.latitude, 35.01);
    assert.equal(point.longitude, 135.77);
    assert.match(app.element('savedSpotLocationStatus').textContent, /Kyoto/);
    app.element('savedSpotAddress').listeners.input();
    assert.equal(app.api.getSavedCoordinates(), null);
    app.api.resetSavedLocation({ latitude: 0, longitude: 0 });
    assert.equal(app.api.getSavedCoordinates().latitude, 0);
    app.api.resetSavedLocation({ latitude: 91, longitude: 1 });
    assert.equal(app.api.getSavedCoordinates(), null);
});

test('itinerary spot lookup displays a preview with a safely encoded Google Maps link', async () => {
    const app = setup(async () => ({
        features: [{ geometry: { coordinates: [135.77, 35.01] }, properties: { label: 'Kyoto' } }]
    }));
    app.ready();
    app.element('modalSpotAddress').value = 'Kyoto & Station';
    await app.element('locateSpotBtn').listeners.click();
    assert.equal(app.element('spotMapWrap').hidden, false);
    const marker = app.createdLayers.find(item => item.kind === 'marker' && item.label);
    assert.equal(marker.label.children[1].href, 'https://www.google.com/maps/search/?api=1&query=Kyoto%20%26%20Station');
    assert.equal(marker.label.children[1].rel, 'noopener noreferrer');
    app.element('modalSpotAddress').listeners.input();
    assert.equal(app.element('spotMapWrap').hidden, true);
    app.api.resetSpotLocation({ latitude: 35.01, longitude: 135.77 });
    assert.equal(app.element('spotMapWrap').hidden, false);
});

test('stale saved-attraction lookups cannot overwrite a newer address or enable its pending button', async () => {
    const pending = [];
    const app = setup(() => new Promise(resolve => pending.push(resolve)));
    app.ready();
    app.element('savedSpotAddress').value = 'Old address';
    const oldRequest = app.element('locateSavedSpotBtn').listeners.click();
    app.element('savedSpotAddress').value = 'New address';
    app.element('savedSpotAddress').listeners.input();
    const newRequest = app.element('locateSavedSpotBtn').listeners.click();
    pending[0]({ features: [{ geometry: { coordinates: [1, 2] }, properties: {} }] });
    await oldRequest;
    assert.equal(app.api.getSavedCoordinates(), null);
    assert.equal(app.element('locateSavedSpotBtn').disabled, true);
    pending[1]({ features: [{ geometry: { coordinates: [3, 4] }, properties: {} }] });
    await newRequest;
    assert.equal(app.api.getSavedCoordinates().latitude, 4);
    assert.equal(app.element('locateSavedSpotBtn').disabled, false);
});

test('address lookup rejects invalid coordinates and ignores results after modal close', async () => {
    let resolve;
    const app = setup(() => new Promise(done => { resolve = done; }));
    app.ready();
    app.element('savedSpotAddress').value = 'Somewhere';
    const closedRequest = app.element('locateSavedSpotBtn').listeners.click();
    app.element('savedSpotModal').listeners['hidden.bs.modal']();
    resolve({ features: [{ geometry: { coordinates: [1, 2] } }] });
    await closedRequest;
    assert.equal(app.api.getSavedCoordinates(), null);
    const invalidRequest = app.element('locateSavedSpotBtn').listeners.click();
    resolve({ features: [{ geometry: { coordinates: [181, 2] } }] });
    await invalidRequest;
    assert.equal(app.api.getSavedCoordinates(), null);
    assert.match(app.element('savedSpotLocationStatus').textContent, /invalid coordinates/);
});
