const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'spot-schedule.js'), 'utf8'), context);
const schedule = context.window.SpotSchedule;

test('validates overnight date, required times, and trip boundaries', () => {
    assert.equal(schedule.validate('2026-12-30', 5, 0, '22:30', '07:00', true, '2027-01-02'), 3);
    assert.throws(() => schedule.validate('2026-12-30', 5, 0, '22:30', '', true, '2026-12-31'), /start time, end date and end time/);
    assert.throws(() => schedule.validate('2026-12-30', 5, 0, '22:30', '07:00', true, '2026-12-30'), /after the start day/);
    assert.throws(() => schedule.validate('2026-12-30', 5, 0, '22:30', '07:00', true, '2027-01-04'), /within the trip/);
    assert.throws(() => schedule.validate('2026-12-30', 5, 0, '22:30', '07:00', false, ''), /Cross overnight/);
    assert.equal(schedule.validate('2026-12-30', 5, 0, '08:00', '10:00', false, ''), 0);
    assert.throws(() => schedule.validate('2026-12-30', 5, 0, '22:30', '07:00', true, '2027-02-31'), /valid end date/);
});

test('projects one stored spot onto each day in its range, including the map ordering time', () => {
    const saved = { 0: [{ id: 1, startTime: '22:00', endTime: '08:00', endDayOffset: 2 }],
        1: [{ id: 2, startTime: '09:00', endTime: '10:00' }] };
    const first = schedule.spotsForDay(saved, 0);
    const second = schedule.spotsForDay(saved, 1);
    const third = schedule.spotsForDay(saved, 2);
    assert.equal(first.length, 1);
    assert.equal(first[0].startTime, '22:00');
    assert.equal(second.length, 2);
    assert.equal(second[0].id, 1);
    assert.equal(second[0].startTime, '00:00');
    assert.equal(second[0].originalStartTime, '22:00');
    assert.equal(second[0].sourceDayIndex, 0);
    assert.equal(third[0].id, 1);
    assert.equal(schedule.spotsForDay(saved, 3).length, 0);
    assert.equal(saved[0][0].startTime, '22:00');
});

test('prevents shortening trips or swapping days that intersect overnight spots', () => {
    const saved = { 0: [{ id: 1, endDayOffset: 2 }], 3: [{ id: 2 }] };
    assert.equal(schedule.spansFit(saved, 3), true);
    assert.equal(schedule.spansFit(saved, 2), false);
    assert.equal(schedule.hasOvernightOnDay(saved, 0), true);
    assert.equal(schedule.hasOvernightOnDay(saved, 1), true);
    assert.equal(schedule.hasOvernightOnDay(saved, 2), true);
    assert.equal(schedule.hasOvernightOnDay(saved, 3), false);
    assert.equal(schedule.dateAt('2026-12-31', 1), '2027-01-01');
});
