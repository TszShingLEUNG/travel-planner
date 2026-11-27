(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const t = key => window.TravelI18n.t(key);
    const languageCodes = { en: 'eng', 'zh-Hant': 'chi_tra', 'zh-Hans': 'chi_sim', ja: 'jpn', es: 'spa', fr: 'fra', ko: 'kor', de: 'deu' };
    const languages = new Set(Object.values(languageCodes));
    const cdn = 'https://cdn.jsdelivr.net/npm/';
    let loader;

    function loadOcr() {
        if (window.Tesseract && typeof window.Tesseract.createWorker === 'function') return Promise.resolve(window.Tesseract);
        if (loader) return loader;
        loader = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = cdn + 'tesseract.js@6.0.1/dist/tesseract.min.js';
            script.integrity = 'sha384-r1ru3tcf6FhnCFR4B7pIFG+BhFF9LlFtz/P1y4pblWn3AGs9y3lBx5SKLNf4+rED';
            script.crossOrigin = 'anonymous';
            const timer = setTimeout(() => fail(), 30000);
            function fail() {
                clearTimeout(timer);
                script.remove();
                reject(new Error('Could not load the screenshot recognition service. Check your connection.'));
            }
            script.onload = () => {
                clearTimeout(timer);
                if (!window.Tesseract || typeof window.Tesseract.createWorker !== 'function') return fail();
                resolve(window.Tesseract);
            };
            script.onerror = fail;
            document.head.appendChild(script);
        }).catch(error => {
            loader = null;
            throw error;
        });
        return loader;
    }

    function dateFromMatch(match) {
        const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
        const date = new Date(Date.UTC(year, month - 1, day));
        if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return '';
        return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }

    function parseCandidates(text) {
        const result = [];
        let currentDate = '';
        let pendingField = '';
        const datePattern = /\b(20\d{2})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?/;
        const timePattern = /(上午|下午|早上|晚上|午前|午後|오전|오후)?\s*\b([01]?\d|2[0-3]):([0-5]\d)\s*(a\.?m\.?|p\.?m\.?)?/gi;
        const checkInPattern = /^(?:check[\s-]*in|arrival|llegada|arriv[ée]e|anreise|入住(?:日期|時間|时间)?|チェックイン|체크인)\s*[:：-]?\s*/i;
        const checkOutPattern = /^(?:check[\s-]*out|departure|salida|d[ée]part|abreise|退房(?:日期|時間|时间)?|チェックアウト|체크아웃)\s*[:：-]?\s*/i;
        const addressPattern = /^(?:address|direcci[oó]n|adresse|地址|住所|주소)\s*[:：-]?\s*/i;
        for (const raw of text.split(/\r?\n/)) {
            const line = raw.trim();
            if (!line) continue;
            const match = line.match(datePattern);
            const times = [...line.matchAll(timePattern)].map(item => {
                let hour = Number(item[2]);
                const suffix = (item[4] || '').toLowerCase().replace(/\./g, '');
                const meridiem = item[1] || suffix;
                if (meridiem) {
                    if (hour < 1 || hour > 12) return '';
                    const afternoon = ['下午', '晚上', '午後', '오후', 'pm'].includes(meridiem);
                    hour = hour % 12 + (afternoon ? 12 : 0);
                }
                return `${String(hour).padStart(2, '0')}:${item[3]}`;
            });
            const last = result[result.length - 1];
            const label = checkInPattern.test(line) ? 'checkin' : checkOutPattern.test(line) ? 'checkout'
                : addressPattern.test(line) ? 'address' : '';
            if (last && (label || pendingField)) {
                const fieldName = label || pendingField;
                const stripped = line.replace(fieldName === 'checkin' ? checkInPattern
                    : fieldName === 'checkout' ? checkOutPattern : addressPattern, '').trim();
                if (fieldName === 'address' && stripped && (label || !match)) {
                    last.address = stripped;
                    pendingField = '';
                    continue;
                } else if (fieldName !== 'address' && (match || times.length)) {
                    const date = match ? dateFromMatch(match) : '';
                    if (fieldName === 'checkin') {
                        if (date) { last.date = date; currentDate = date; }
                        if (times[0]) last.startTime = times[0];
                    } else {
                        if (date) { last.endDate = date; last.overnight = true; }
                        if (times[0]) last.endTime = times[0];
                    }
                    pendingField = '';
                    continue;
                } else if (label) {
                    pendingField = fieldName;
                    continue;
                }
                pendingField = '';
            }
            if (match) currentDate = dateFromMatch(match);
            const name = line.replace(datePattern, '').replace(timePattern, '')
                .replace(/^[\s,，:：\-–—]+|[\s,，:：\-–—]+$/g, '').trim();
            if (name.length >= 2) result.push({ name, date: currentDate, startTime: times[0] || '', endTime: times[1] || '',
                address: '', endDate: '', overnight: false });
        }
        return result;
    }

    function buildChanges(candidates, tripStart, tripDays, existing, idFactory) {
        const selected = candidates.filter(item => item.include);
        if (!selected.length) throw new Error('Select at least one place.');
        const spots = JSON.parse(existing || '{}');
        if (!spots || typeof spots !== 'object' || Array.isArray(spots)) throw new Error('Trip data is invalid.');
        for (const item of selected) {
            if (!item.confirmed) throw new Error('Confirm every selected place before saving.');
            if (item.locating) throw new Error('Wait for address search to finish before saving.');
            const name = item.name.trim();
            if (!name) throw new Error('Enter a name for each selected place.');
            if (item.day === '') throw new Error('Select a day for each selected place.');
            const day = Number(item.day);
            const offset = window.SpotSchedule.validate(tripStart, tripDays, day, item.startTime, item.endTime, item.overnight, item.endDate);
            if (!spots[day]) spots[day] = [];
            if (!Array.isArray(spots[day])) throw new Error('Trip data is invalid.');
            spots[day].push({
                id: idFactory(), name, address: item.address.trim(),
                startTime: item.startTime, endTime: item.endTime, endDayOffset: offset,
                latitude: item.point ? item.point.latitude : null,
                longitude: item.point ? item.point.longitude : null,
                transport: item.transport
            });
        }
        return { tripSpots: JSON.stringify(spots) };
    }

    window.ScreenshotImport = { parseCandidates, buildChanges };

    document.addEventListener('DOMContentLoaded', () => {
        const modalElement = $('screenshotImportModal');
        const modal = new bootstrap.Modal(modalElement);
        const file = $('screenshotFile');
        const language = $('screenshotLanguage');
        const controls = $('screenshotControls');
        const text = $('screenshotText');
        const list = $('screenshotCandidates');
        const status = $('screenshotStatus');
        const recognize = $('screenshotRecognizeBtn');
        const create = $('screenshotCandidatesBtn');
        const save = $('screenshotSaveBtn');
        let tripId = null, tripStart = '', tripDays = 0, version = 0, worker = null, saving = false;
        let cards = [], textChanged = false;
        const stoppedWorkers = new WeakSet();

        function message(key) {
            window.TravelI18n.setText(status, key);
        }
        function field(tag, className, value) {
            const node = document.createElement(tag);
            if (className) node.className = className;
            if (value !== undefined) node.value = value;
            return node;
        }
        function label(parent, title, input) {
            const wrapper = field('label', 'd-block small mb-2');
            const caption = document.createElement('span');
            caption.textContent = t(title);
            wrapper.append(caption, input);
            parent.appendChild(wrapper);
        }
        function makeId() {
            const parts = crypto.getRandomValues(new Uint32Array(2));
            return (parts[0] & 0x1fffff) * 0x100000000 + parts[1];
        }
        async function stopWorker(active) {
            if (!active || stoppedWorkers.has(active)) return;
            stoppedWorkers.add(active);
            await active.terminate();
        }
        function reset() {
            version++;
            file.value = '';
            text.value = '';
            list.replaceChildren();
            cards = [];
            textChanged = false;
            message('');
            if (worker) {
                const active = worker;
                worker = null;
                stopWorker(active).catch(error => console.error('Could not stop screenshot recognition:', error));
            }
            recognize.disabled = false;
            file.disabled = false;
            language.disabled = false;
            text.disabled = false;
            create.disabled = false;
            save.disabled = false;
        }
        function createCard(candidate) {
            const card = field('div', 'border rounded-3 p-3 mb-3');
            const include = field('input', 'form-check-input me-2');
            include.type = 'checkbox';
            const includeLabel = field('label', 'form-check-label d-block mb-2');
            includeLabel.append(include, document.createTextNode(t('Include this place')));
            card.appendChild(includeLabel);

            const name = field('input', 'form-control', candidate.name);
            name.maxLength = 200;
            label(card, 'Spot Name', name);
            const address = field('input', 'form-control', candidate.address);
            address.maxLength = 200;
            label(card, 'Address', address);
            const locate = field('button', 'btn btn-sm btn-outline-secondary mb-2');
            locate.type = 'button';
            locate.textContent = t('Find on map');
            const locationStatus = field('div', 'small text-muted mb-2');
            locationStatus.setAttribute('role', 'status');
            card.append(locate, locationStatus);
            const day = field('select', 'form-select');
            const placeholder = document.createElement('option');
            placeholder.value = '';
            placeholder.textContent = t('Select Day');
            day.appendChild(placeholder);
            for (let i = 0; i < tripDays; i++) {
                const option = document.createElement('option');
                option.value = String(i);
                option.textContent = `${t('Day')} ${i + 1} — ${window.SpotSchedule.dateAt(tripStart, i)}`;
                day.appendChild(option);
            }
            if (candidate.date) {
                const index = window.SpotSchedule.dayIndexOf(tripStart, candidate.date);
                if (Number.isInteger(index) && index >= 0 && index < tripDays) day.value = String(index);
            }
            label(card, 'Select Day', day);
            const start = field('input', 'form-control', candidate.startTime);
            start.type = 'time';
            label(card, 'Start Time', start);
            const end = field('input', 'form-control', candidate.endTime);
            end.type = 'time';
            label(card, 'End Time', end);
            const overnight = field('input', 'form-check-input me-2');
            overnight.type = 'checkbox';
            overnight.checked = candidate.overnight;
            const overnightLabel = field('label', 'form-check-label d-block mb-2');
            overnightLabel.append(overnight, document.createTextNode(t('Cross overnight')));
            card.appendChild(overnightLabel);
            const endDate = field('input', 'form-control', candidate.endDate);
            endDate.type = 'date';
            endDate.disabled = !overnight.checked;
            endDate.min = tripStart;
            endDate.max = window.SpotSchedule.dateAt(tripStart, tripDays - 1);
            label(card, 'End Date', endDate);
            const transport = field('select', 'form-select');
            for (const [value, key] of [['walking', 'Walking'], ['driving', 'Driving'], ['transit', 'Public transport (illustrative line)']]) {
                const option = document.createElement('option');
                option.value = value;
                option.textContent = t(key);
                transport.appendChild(option);
            }
            label(card, 'Transport to next spot', transport);
            const confirmed = field('input', 'form-check-input me-2');
            confirmed.type = 'checkbox';
            const confirmedLabel = field('label', 'form-check-label d-block');
            confirmedLabel.append(confirmed, document.createTextNode(t('I checked this place. Unlocated places cannot show a route.')));
            card.appendChild(confirmedLabel);
            let point = null, lookupVersion = 0, locating = false;
            for (const input of [name, address, day, start, end, overnight, endDate, transport]) {
                input.addEventListener('input', () => { confirmed.checked = false; });
                input.addEventListener('change', () => { confirmed.checked = false; });
            }
            address.addEventListener('input', () => {
                lookupVersion++;
                point = null;
                locating = false;
                locate.disabled = false;
                locationStatus.textContent = '';
            });
            overnight.addEventListener('change', () => { endDate.disabled = !overnight.checked; });
            locate.addEventListener('click', async () => {
                const query = address.value.trim();
                if (!query) { locationStatus.textContent = t('Enter an address first.'); return; }
                const request = ++lookupVersion, opened = version;
                point = null;
                confirmed.checked = false;
                locating = true;
                locate.disabled = true;
                locationStatus.textContent = t('Searching for address...');
                try {
                    const result = await window.TravelAccount.invokeMap({ action: 'geocode', address: query });
                    if (opened !== version || request !== lookupVersion) return;
                    const feature = result.features && result.features[0];
                    const coordinates = feature && feature.geometry && feature.geometry.coordinates;
                    if (!Array.isArray(coordinates) || coordinates.length < 2 ||
                        !Number.isFinite(coordinates[0]) || !Number.isFinite(coordinates[1]) ||
                        Math.abs(coordinates[0]) > 180 || Math.abs(coordinates[1]) > 90) {
                        throw new Error('No matching address found. Try a more specific address.');
                    }
                    point = { latitude: coordinates[1], longitude: coordinates[0] };
                    confirmed.checked = false;
                    const found = feature.properties && feature.properties.label || query;
                    locationStatus.textContent = t('Found: {label}. Check this is the correct location.').replace('{label}', found);
                } catch (error) {
                    if (opened === version && request === lookupVersion) locationStatus.textContent = t(error.message);
                } finally {
                    if (opened === version && request === lookupVersion) {
                        locating = false;
                        locate.disabled = false;
                    }
                }
            });
            list.appendChild(card);
            return () => ({
                include: include.checked, confirmed: confirmed.checked, name: name.value, address: address.value,
                day: day.value, startTime: start.value, endTime: end.value, overnight: overnight.checked,
                endDate: endDate.value, transport: transport.value, point, locating
            });
        }

        $('screenshotImportBtn').addEventListener('click', () => {
            if (!window.TripStore.hasTrip()) { alert(t('Sign in and select a trip before saving.')); return; }
            const start = window.TripStore.getItem('tripStartDate');
            const end = window.TripStore.getItem('tripEndDate');
            if (!start || !end) { alert(t('Please set dates first.')); return; }
            try {
                const days = window.SpotSchedule.dayIndexOf(start, end) + 1;
                if (!Number.isInteger(days) || days < 1) throw new Error('Trip date is invalid.');
                reset();
                tripId = window.TripStore.getTripId();
                tripStart = start;
                tripDays = days;
                language.value = languageCodes[window.TravelI18n.getLanguage()] || 'eng';
                modal.show();
            } catch (error) { alert(t(error.message)); }
        });
        modalElement.addEventListener('hide.bs.modal', event => { if (saving) event.preventDefault(); });
        modalElement.addEventListener('hidden.bs.modal', reset);
        recognize.addEventListener('click', async () => {
            const selected = file.files && file.files[0];
            const lang = language.value;
            if (!selected || !['image/png', 'image/jpeg', 'image/webp'].includes(selected.type) || selected.size > 10 * 1024 * 1024 || !selected.size) {
                message('Choose a PNG, JPEG or WebP screenshot no larger than 10 MB.');
                return;
            }
            if (!languages.has(lang)) { message('Choose a valid text language.'); return; }
            if (text.value.trim() && !confirm(t('Replace the existing recognized text?'))) return;
            const request = ++version;
            recognize.disabled = true;
            file.disabled = true;
            language.disabled = true;
            text.disabled = true;
            create.disabled = true;
            save.disabled = true;
            message('Downloading the recognition engine and reading the image...');
            let active;
            try {
                const ocr = await loadOcr();
                if (request !== version) return;
                active = await ocr.createWorker(lang, 1, {
                    workerPath: cdn + 'tesseract.js@6.0.1/dist/worker.min.js',
                    corePath: cdn + 'tesseract.js-core@6.0.0',
                    langPath: cdn + `@tesseract.js-data/${lang}@1.0.0/4.0.0_best_int`,
                    cacheMethod: 'none'
                });
                if (request !== version) return;
                worker = active;
                const result = await active.recognize(selected);
                if (request !== version) return;
                if (!result.data || typeof result.data.text !== 'string' || !result.data.text.trim()) {
                    throw new Error('No text was found. Try a clearer screenshot.');
                }
                text.value = result.data.text;
                textChanged = cards.length > 0;
                message('Text recognized. Check it before creating candidates.');
            } catch (error) {
                if (request === version) {
                    console.error('Screenshot recognition failed:', error instanceof Error ? error.name : 'unknown error');
                    message('Screenshot recognition failed. Check your connection, language and image, then try again.');
                }
            } finally {
                if (active && worker === active) worker = null;
                if (active) {
                    try { await stopWorker(active); } catch (error) { console.error('Could not stop screenshot recognition:', error); }
                }
                if (request === version) {
                    recognize.disabled = false;
                    file.disabled = false;
                    language.disabled = false;
                    text.disabled = false;
                    create.disabled = false;
                    save.disabled = false;
                }
            }
        });
        text.addEventListener('input', () => {
            if (cards.length) {
                textChanged = true;
                message('Text changed. Recreate candidates before saving.');
            }
        });
        create.addEventListener('click', () => {
            const candidates = parseCandidates(text.value);
            if (!candidates.length) { message('No candidate places found. Edit the text and try again.'); return; }
            if (candidates.length > 100) { message('Too many lines. Crop the screenshot or shorten the text to 100 lines.'); return; }
            if (cards.length && !confirm(t('Replace the existing candidates?'))) return;
            version++;
            list.replaceChildren();
            cards = candidates.map(createCard);
            textChanged = false;
            message('Select and check each place before saving.');
        });
        save.addEventListener('click', async () => {
            if (saving) return;
            try {
                if (!tripId || tripId !== window.TripStore.getTripId() ||
                    tripStart !== window.TripStore.getItem('tripStartDate') ||
                    window.SpotSchedule.dateAt(tripStart, tripDays - 1) !== window.TripStore.getItem('tripEndDate')) {
                    throw new Error('The trip changed. Reopen the importer and check your places again.');
                }
                if (textChanged) throw new Error('Text changed. Recreate candidates before saving.');
                const changes = buildChanges(cards.map(read => read()), tripStart, tripDays, window.TripStore.getItem('tripSpots'), makeId);
                saving = true;
                save.disabled = true;
                controls.disabled = true;
                message('Saving to the cloud...');
                await window.TripStore.commit(changes);
                saving = false;
                modal.hide();
                window.dispatchEvent(new CustomEvent('trip-state-changed', { detail: { tripChanged: false } }));
            } catch (error) {
                message(error.message);
            } finally {
                saving = false;
                save.disabled = false;
                controls.disabled = false;
            }
        });
    });
}());
