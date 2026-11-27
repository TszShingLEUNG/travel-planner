(function () {
    const libraryUrl = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
    const integrity = 'sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT';
    let libraryPromise;

    function loadLibrary() {
        if (window.XLSX) return Promise.resolve(window.XLSX);
        if (!libraryPromise) {
            libraryPromise = new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = libraryUrl;
                script.integrity = integrity;
                script.crossOrigin = 'anonymous';
                script.onload = () => {
                    if (window.XLSX) resolve(window.XLSX);
                    else reject(new Error('The Excel export library did not load correctly.'));
                };
                script.onerror = () => reject(new Error('Could not load the Excel export library. Check your connection and try again.'));
                document.head.appendChild(script);
            }).catch(error => {
                libraryPromise = null;
                throw error;
            });
        }
        return libraryPromise;
    }

    function amountCell(value) {
        const text = String(value == null ? '' : value);
        if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(text)) return text;
        const digits = text.split(/[eE]/)[0].replace(/[+.\-]/g, '').replace(/^0+/, '');
        const number = Number(text);
        return Number.isFinite(number) && digits.length <= 15 ? number : text;
    }

    function buildWorkbook(XLSX, expenses) {
        if (!Array.isArray(expenses)) throw new Error('Expense data is invalid.');
        const rows = [['Date', 'Category', 'Note', 'Method', 'Amount', 'Currency']];
        expenses.forEach(expense => {
            if (!expense || typeof expense !== 'object' || Array.isArray(expense)) throw new Error('An expense record is invalid.');
            const text = value => String(value == null ? '' : value);
            const row = [text(expense.date), text(expense.category), text(expense.note),
                text(expense.method), amountCell(expense.amount), text(expense.currency)];
            if (row.some(value => typeof value === 'string' && value.length > 32767)) {
                throw new Error('An expense field exceeds Excel’s 32,767-character cell limit.');
            }
            rows.push(row);
        });
        const sheet = XLSX.utils.aoa_to_sheet(rows);
        sheet['!cols'] = [{ wch: 14 }, { wch: 18 }, { wch: 36 }, { wch: 18 }, { wch: 16 }, { wch: 12 }];
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, sheet, 'Expenses');
        return workbook;
    }

    async function download(expenses) {
        const XLSX = await loadLibrary();
        const workbook = buildWorkbook(XLSX, expenses);
        XLSX.writeFile(workbook, 'travel-expenses.xlsx', { bookType: 'xlsx', compression: true });
    }

    window.ExpenseExport = { buildWorkbook, download };
}());
