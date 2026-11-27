const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function setup() {
    const scripts = [];
    const window = {};
    const document = {
        createElement: () => ({}),
        head: { appendChild: script => scripts.push(script) }
    };
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'expense-export.js'), 'utf8'), { window, document });
    return { api: window.ExpenseExport, window, scripts };
}

function mockLibrary() {
    const writes = [];
    return {
        writes,
        utils: {
            aoa_to_sheet: rows => ({ rows }),
            book_new: () => ({ sheets: [] }),
            book_append_sheet: (book, sheet, name) => book.sheets.push({ sheet, name })
        },
        writeFile: (...args) => writes.push(args)
    };
}

test('exports expense columns as values and preserves high-precision amounts', () => {
    const { api } = setup();
    const XLSX = mockLibrary();
    const book = api.buildWorkbook(XLSX, [
        { date: '2026-12-01', category: '=1+1', note: '+SUM(A1:A2)', method: '@card', amount: '12.50', currency: 'HKD' },
        { amount: '1234567890123456', currency: 'JPY' },
        { amount: '1e999', note: '-not a formula' }
    ]);
    assert.equal(book.sheets[0].name, 'Expenses');
    const rows = book.sheets[0].sheet.rows;
    assert.deepEqual(Array.from(rows[0]), ['Date', 'Category', 'Note', 'Method', 'Amount', 'Currency']);
    assert.deepEqual(Array.from(rows[1]), ['2026-12-01', '=1+1', '+SUM(A1:A2)', '@card', 12.5, 'HKD']);
    assert.equal(rows[2][4], '1234567890123456');
    assert.equal(rows[3][4], '1e999');
});

test('rejects invalid records and fields that exceed Excel cell limits', () => {
    const { api } = setup();
    const XLSX = mockLibrary();
    assert.throws(() => api.buildWorkbook(XLSX, {}), /invalid/);
    assert.throws(() => api.buildWorkbook(XLSX, [null]), /invalid/);
    assert.throws(() => api.buildWorkbook(XLSX, [{ note: 'x'.repeat(32768) }]), /32,767/);
});

test('reports CDN failure and retries successfully', async () => {
    const { api, window, scripts } = setup();
    const failure = api.download([{ amount: '3' }]);
    assert.match(scripts[0].src, /^https:\/\/cdn\.sheetjs\.com\/xlsx-0\.20\.3\//);
    assert.match(scripts[0].integrity, /^sha384-/);
    assert.equal(scripts[0].crossOrigin, 'anonymous');
    scripts[0].onerror();
    await assert.rejects(failure, /Could not load/);
    const success = api.download([{ amount: '3' }]);
    window.XLSX = mockLibrary();
    scripts[1].onload();
    await success;
    assert.equal(window.XLSX.writes[0][1], 'travel-expenses.xlsx');
});
