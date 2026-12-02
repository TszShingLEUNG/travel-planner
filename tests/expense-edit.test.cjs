const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('        function initExpenseTracker()');
const end = html.indexOf('        // --- Saved Spots Logic ---', start);
assert.ok(start !== -1 && end !== -1);
const source = html.slice(start, end);

function setup(initial) {
    const data = { tripExpenses: JSON.stringify(initial) };
    const elements = new Map(), alerts = [], saves = [];
    let tripId = 'trip-a', failSave = false;
    function element(id) {
        if (!elements.has(id)) elements.set(id, {
            value: '', textContent: '', innerHTML: '', disabled: false, options: [], listeners: {},
            addEventListener(type, fn) { this.listeners[type] = fn; },
            appendChild(child) { if (id.startsWith('exp')) this.options.push(child); }
        });
        return elements.get(id);
    }
    for (const [id, values] of Object.entries({
        expCurrency: ['JPY', 'USD', 'CNY', 'HKD', 'EUR'], expMethod: ['Cash', 'Credit Card'], expCategory: ['Food', 'Hotel']
    })) {
        const el = element(id);
        el.options = values.map(value => ({ value, textContent: value }));
        el.value = values[0];
    }
    const modal = { show() { this.visible = true; }, hide() { this.visible = false; } };
    const win = {};
    const sandbox = {
        window: win,
        document: { getElementById: element, createElement: () => ({}) },
        bootstrap: { Modal: function() { return modal; } },
        TripStore: {
            getItem: key => data[key] || null,
            hasTrip: () => !!tripId,
            getTripId: () => tripId
        },
        TravelI18n: { setText: (el, value) => { el.textContent = value; } },
        ExpenseExport: {}, t: value => value, escapeHtml: value => String(value),
        alert: value => alerts.push(value), confirm: () => true, newRecordId: () => 99,
        saveTripData: async changes => {
            saves.push(changes);
            if (failSave) return false;
            Object.assign(data, changes);
            return true;
        },
        console
    };
    vm.runInNewContext(source + '\ninitExpenseTracker();', sandbox);
    return {
        win, element, data, alerts, saves, modal,
        setTripId(value) { tripId = value; },
        failSave(value) { failSave = value; }
    };
}

const original = { id: 11, date: '2026-12-01', amount: '25.50', currency: 'HKD', method: 'Cash', category: 'Food', note: 'Lunch' };

test('editing changes an existing expense without changing its id or other records', async () => {
    const app = setup([original, { ...original, id: 12, note: 'Other' }]);
    app.win.editExpense(11);
    assert.equal(app.element('expenseModalTitle').textContent, 'Edit Record');
    assert.equal(app.element('expCurrency').value, 'HKD');
    app.element('expAmount').value = '32.10';
    app.element('expNote').value = 'Dinner';
    await app.element('saveExpenseBtn').listeners.click();
    const saved = JSON.parse(app.data.tripExpenses);
    assert.equal(saved.length, 2);
    assert.equal(saved[0].id, 11);
    assert.equal(saved[0].amount, '32.10');
    assert.equal(saved[0].note, 'Dinner');
    assert.equal(saved[1].note, 'Other');
    assert.equal(app.modal.visible, false);
});

test('rejects stale edits and trip switches without overwriting newer records', async () => {
    const app = setup([original]);
    app.win.editExpense(11);
    app.data.tripExpenses = JSON.stringify([{ ...original, amount: '30' }]);
    await app.element('saveExpenseBtn').listeners.click();
    assert.match(app.alerts[0], /changed or was deleted/);
    assert.equal(app.saves.length, 0);
    app.win.editExpense(11);
    app.setTripId('trip-b');
    await app.element('saveExpenseBtn').listeners.click();
    assert.match(app.alerts[1], /trip changed/);
    assert.equal(app.saves.length, 0);
});

test('preserves unknown legacy currency and leaves failed edits open', async () => {
    const app = setup([{ ...original, currency: 'ISK' }]);
    app.win.editExpense(11);
    assert.equal(app.element('expCurrency').value, 'ISK');
    assert.ok(app.element('expCurrency').options.some(option => option.value === 'ISK'));
    app.failSave(true);
    await app.element('saveExpenseBtn').listeners.click();
    assert.equal(app.modal.visible, true);
    assert.equal(app.element('saveExpenseBtn').disabled, false);
    assert.equal(app.element('expenseFields').disabled, false);
});

test('opening a new record after editing does not replace the previous record', async () => {
    const app = setup([original]);
    app.win.editExpense(11);
    app.element('openExpenseModalBtn').listeners.click();
    app.element('expDate').value = '2026-12-02';
    app.element('expAmount').value = '10';
    await app.element('saveExpenseBtn').listeners.click();
    const saved = JSON.parse(app.data.tripExpenses);
    assert.equal(saved.length, 2);
    assert.equal(saved[0].id, 11);
    assert.equal(saved[1].id, 99);
});
