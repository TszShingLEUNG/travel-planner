const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const context = { window: {}, document: { addEventListener() {} } };
vm.runInNewContext(fs.readFileSync(path.join(root, 'spot-schedule.js'), 'utf8'), context);
vm.runInNewContext(fs.readFileSync(path.join(root, 'screenshot-import.js'), 'utf8'), context);
const api = context.window.ScreenshotImport;
const clean = value => JSON.parse(JSON.stringify(value));

function item(overrides = {}) {
    return {
        include: true, confirmed: true, name: 'Hotel', address: 'Example Street',
        day: '0', startTime: '21:00', endTime: '08:00', overnight: true, endDate: '2027-01-02',
        transport: 'walking', point: { latitude: 0, longitude: 0 }, ...overrides
    };
}

test('parses date headings and times without silently confirming places', () => {
    const result = clean(api.parseCandidates('2027年1月1日\n09:30 - 10:45 Tower\nMuseum\n2027/01/02 11:00 Garden'));
    assert.deepEqual(result.map(({ name, date, startTime, endTime }) => ({ name, date, startTime, endTime })), [
        { name: 'Tower', date: '2027-01-01', startTime: '09:30', endTime: '10:45' },
        { name: 'Museum', date: '2027-01-01', startTime: '', endTime: '' },
        { name: 'Garden', date: '2027-01-02', startTime: '11:00', endTime: '' }
    ]);
    assert.equal(api.parseCandidates('2027-02-31\nPlace')[0].date, '');
    const chinese = clean(api.parseCandidates('2027 年 1 月 1 日\n09:30 東京 塔'));
    assert.equal(chinese.length, 1);
    assert.equal(chinese[0].date, '2027-01-01');
    assert.equal(chinese[0].name, '東京 塔');
    const times = clean(api.parseCandidates('9:30 PM - 10:45 pm Dinner\n下午 1:15 - 下午 2:30 Museum\n12:00 AM Station'));
    assert.deepEqual(times.map(value => [value.startTime, value.endTime]), [
        ['21:30', '22:45'], ['13:15', '14:30'], ['00:00', '']
    ]);
    const hotel = clean(api.parseCandidates('Example Hotel\nAddress: 1 Example Street\nCheck-in: 2027-01-01 15:00\nCheck-out: 2027-01-02 11:00'));
    assert.equal(hotel.length, 1);
    assert.deepEqual(hotel[0], {
        name: 'Example Hotel', date: '2027-01-01', startTime: '15:00', endTime: '11:00',
        address: '1 Example Street', endDate: '2027-01-02', overnight: true
    });
    const french = clean(api.parseCandidates('Hôtel Exemple\nAdresse: Rue Exemple\nArrivée: 2027-01-01 15:00\nDépart: 2027-01-02 11:00'));
    assert.equal(french.length, 1);
    assert.equal(french[0].address, 'Rue Exemple');
    assert.equal(french[0].endDate, '2027-01-02');
});

test('requires each selected item to be explicitly confirmed and assigned a day', () => {
    assert.throws(() => api.buildChanges([item({ include: false })], '2027-01-01', 3, null, () => 1), /Select at least/);
    assert.throws(() => api.buildChanges([item({ confirmed: false })], '2027-01-01', 3, null, () => 1), /Confirm every/);
    assert.throws(() => api.buildChanges([item({ locating: true })], '2027-01-01', 3, null, () => 1), /Wait for address/);
    assert.throws(() => api.buildChanges([item({ day: '' })], '2027-01-01', 3, null, () => 1), /Select a day/);
    assert.throws(() => api.buildChanges([item({ name: ' ' })], '2027-01-01', 3, null, () => 1), /Enter a name/);
    assert.throws(() => api.buildChanges([item({ endDate: '2027-01-04' })], '2027-01-01', 3, null, () => 1), /within the trip/);
});

test('validates on-device AI output before creating candidates', () => {
    const place = {
        name: 'Tower', address: 'Example Street', date: '2027-01-01', endDate: '',
        startTime: '09:30', endTime: '10:30', overnight: false
    };
    assert.deepEqual(clean(api.parseAiCandidates(JSON.stringify({ places: [place] }))), [place]);
    for (const invalid of [
        { places: [] },
        { places: [{ ...place, date: '2027-02-31' }] },
        { places: [{ ...place, endDate: '2027-13-01' }] },
        { places: [{ ...place, startTime: '25:00' }] },
        { places: [{ ...place, endTime: '09:60' }] },
        { places: [{ ...place, name: '' }] },
        { places: [{ ...place, name: 'x'.repeat(201) }] },
        { places: [{ ...place, overnight: 'yes' }] },
        { places: Array.from({ length: 101 }, () => place) },
        { places: [null] }
    ]) {
        assert.throws(() => api.parseAiCandidates(JSON.stringify(invalid)), /invalid results/);
    }
    assert.throws(() => api.parseAiCandidates('{"places":'));
    const suspicious = '<img src=x onerror=alert(1)>';
    assert.equal(api.parseAiCandidates(JSON.stringify({ places: [{ ...place, name: suspicious }] }))[0].name, suspicious);
});

test('builds one snapshot preserving existing items, overnight dates, and zero coordinates', () => {
    const previous = '{"0":[{"id":10,"name":"Existing"}]}';
    const changes = api.buildChanges([
        item(),
        item({ include: false, confirmed: false, name: 'Excluded' }),
        item({ name: 'Museum', day: '1', overnight: false, startTime: '10:00', endTime: '11:00', point: null })
    ], '2027-01-01', 3, previous, (() => { let id = 100; return () => id++; })());
    const spots = JSON.parse(changes.tripSpots);
    assert.equal(spots['0'][0].name, 'Existing');
    assert.equal(spots['0'][1].endDayOffset, 1);
    assert.equal(spots['0'][1].latitude, 0);
    assert.equal(spots['0'][1].longitude, 0);
    assert.equal(spots['1'][0].name, 'Museum');
    assert.equal(spots['1'][0].latitude, null);
    assert.equal(Object.values(spots).flat().length, 3);
    assert.equal(previous, '{"0":[{"id":10,"name":"Existing"}]}');
});
