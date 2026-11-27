const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('window.openSavedSpotModal =');
const end = html.indexOf('// --- Reference Links Logic ---', start);
assert.ok(start !== -1 && end !== -1);
const source = html.slice(start, end);

function setup(initial = []) {
    const data = { savedAttractions: JSON.stringify(initial) };
    const elements = new Map();
    const calls = { alerts: [], saves: [], spotSaves: [], statuses: [] };
    let coordinates = null;
    function element(id) {
        if (!elements.has(id)) elements.set(id, {
            value: '', hidden: false, textContent: '', innerHTML: '',
            focus() {}, appendChild() {}
        });
        return elements.get(id);
    }
    const modal = { show() {}, hide() {} };
    const hasCoordinates = spot => !!spot && Number.isFinite(spot.latitude) && Number.isFinite(spot.longitude);
    const sandbox = {
        window: {},
        document: { getElementById: element, createElement: () => ({}) },
        savedSpotsModalBS: modal, addToItineraryModalBS: modal,
        TravelI18n: { setText: (el, text) => { el.textContent = text; } },
        itineraryMap: {
            hasCoordinates,
            resetSavedLocation: spot => { coordinates = hasCoordinates(spot) ? spot : null; },
            getSavedCoordinates: () => coordinates,
            updateSavedLocationStatus: text => calls.statuses.push(text)
        },
        TripStore: { getItem: key => data[key] || null },
        saveTripData: async changes => { calls.saves.push(changes); Object.assign(data, changes); return true; },
        saveSpot: async (...args) => { calls.spotSaves.push(args); return true; },
        renderSavedSpots() {}, t: value => value, alert: value => calls.alerts.push(value),
        confirm: () => true, newRecordId: () => 123, totalTripDays: 2,
        dayLabel: day => `Day ${day}`, updateOvernightControls() {}, overnightOffset: () => 0
    };
    vm.runInNewContext(source, sandbox);
    return { api: sandbox.window, element, calls, data, setCoordinates: value => { coordinates = value; } };
}

test('requires a located address and persists coordinates with the saved attraction', async () => {
    const app = setup();
    app.api.openSavedSpotModal();
    app.element('savedSpotName').value = 'Test';
    app.element('savedSpotAddress').value = 'Kyoto';
    await app.api.saveSavedSpot();
    assert.equal(app.calls.saves.length, 0);
    assert.match(app.calls.statuses[0], /before saving/);
    app.setCoordinates({ latitude: 35, longitude: 135 });
    await app.api.saveSavedSpot();
    const saved = JSON.parse(app.data.savedAttractions)[0];
    assert.equal(saved.latitude, 35);
    assert.equal(saved.longitude, 135);
    assert.equal(saved.address, 'Kyoto');
});

test('legacy attractions need locating and selected transport and coordinates reach the itinerary', async () => {
    const app = setup([
        { id: 1, name: 'Old', address: 'Tokyo' },
        { id: 2, name: 'Located', address: 'Kyoto', latitude: 35, longitude: 135 }
    ]);
    app.api.openAddToItineraryModal(1);
    assert.match(app.calls.alerts[0], /find its address/);
    app.api.openAddToItineraryModal(2);
    app.element('addToDaySelect').value = '1';
    app.element('addToStartTime').value = '09:00';
    app.element('addToEndTime').value = '10:00';
    app.element('addToTransport').value = 'driving';
    await app.api.confirmAddToItinerary();
    const args = app.calls.spotSaves[0];
    assert.equal(args[0], '1');
    assert.equal(args[1], 'Located');
    assert.equal(args[6].latitude, 35);
    assert.equal(args[6].longitude, 135);
    assert.equal(args[6].transport, 'driving');
});
