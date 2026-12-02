(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const t = key => window.TravelI18n.t(key);

    function safeHttps(value) {
        try {
            const url = new URL(value);
            return url.protocol === 'https:' ? url.href : null;
        } catch {
            return null;
        }
    }

    function link(parent, text, address) {
        const href = safeHttps(address);
        if (!href) return null;
        const node = document.createElement('a');
        node.href = href;
        node.target = '_blank';
        node.rel = 'noopener noreferrer';
        node.textContent = text;
        parent.appendChild(node);
        return node;
    }

    function displayGoogle(container, place) {
        container.replaceChildren();
        const box = document.createElement('div');
        box.className = 'border rounded-3 bg-light p-3 mt-2';
        const logo = document.createElement('img');
        logo.src = 'google-maps-attribution.png';
        logo.alt = 'Google Maps';
        logo.style.height = '18px';
        logo.style.margin = '10px 10px 5px';
        box.appendChild(logo);
        const label = document.createElement('div');
        label.className = 'small fw-bold';
        window.TravelI18n.setText(label, 'Google Maps result — check that this is the same place.');
        box.appendChild(label);
        const heading = document.createElement('div');
        heading.textContent = place.displayName && place.displayName.text || '';
        box.appendChild(heading);
        if (typeof place.formattedAddress === 'string') {
            const address = document.createElement('div');
            address.className = 'small';
            address.textContent = place.formattedAddress;
            box.appendChild(address);
        }
        if (typeof place.rating === 'number' && Number.isFinite(place.rating)) {
            const rating = document.createElement('div');
            rating.textContent = `★ ${place.rating} / 5${Number.isInteger(place.userRatingCount) ? ` (${place.userRatingCount})` : ''}`;
            box.appendChild(rating);
        } else {
            const noRating = document.createElement('div');
            window.TravelI18n.setText(noRating, 'No Google rating available.');
            box.appendChild(noRating);
        }
        const mapsLink = link(box, t('Open in Google Maps'), place.googleMapsUri);
        if (mapsLink) window.TravelI18n.setText(mapsLink, 'Open in Google Maps');
        if (Array.isArray(place.attributions)) {
            for (const attribution of place.attributions) {
                if (!attribution || typeof attribution.provider !== 'string') continue;
                const element = document.createElement('div');
                element.className = 'small';
                if (!link(element, attribution.provider, attribution.providerUri)) element.textContent = attribution.provider;
                box.appendChild(element);
            }
        }
        let omittedReviews = 0;
        if (Array.isArray(place.reviews)) {
            for (const review of place.reviews) {
                const author = review && review.authorAttribution;
                if (!author || typeof author.displayName !== 'string' || !safeHttps(author.uri) ||
                    !safeHttps(author.photoUri) || !review.text || typeof review.text.text !== 'string') {
                    omittedReviews++;
                    continue;
                }
                const entry = document.createElement('div');
                entry.className = 'border-top mt-2 pt-2 small';
                const avatar = document.createElement('img');
                avatar.src = safeHttps(author.photoUri);
                avatar.alt = '';
                avatar.width = 32;
                avatar.height = 32;
                avatar.referrerPolicy = 'no-referrer';
                avatar.className = 'rounded-circle me-2';
                entry.appendChild(avatar);
                link(entry, author.displayName, author.uri);
                if (typeof review.relativePublishTimeDescription === 'string') {
                    entry.appendChild(document.createTextNode(` · ${review.relativePublishTimeDescription}`));
                }
                if (review.visitDate && Number.isInteger(review.visitDate.year) && Number.isInteger(review.visitDate.month)) {
                    entry.appendChild(document.createTextNode(` · ${review.visitDate.year}-${String(review.visitDate.month).padStart(2, '0')}`));
                }
                if (typeof review.rating === 'number' && Number.isFinite(review.rating)) {
                    entry.appendChild(document.createTextNode(` · ★ ${review.rating} / 5`));
                }
                const body = document.createElement('p');
                body.className = 'mb-0 mt-1';
                body.textContent = review.text.text;
                entry.appendChild(body);
                box.appendChild(entry);
            }
        }
        if (omittedReviews) {
            const note = document.createElement('div');
            note.className = 'small text-muted mt-2';
            window.TravelI18n.setText(note, 'Some reviews could not be displayed with the required attribution.');
            box.appendChild(note);
        }
        container.appendChild(box);
    }

    window.AiPlanner = { safeHttps, displayGoogle };
    document.addEventListener('DOMContentLoaded', () => {
        const modalNode = $('aiPlannerModal');
        const modal = new bootstrap.Modal(modalNode);
        const city = $('aiCity'), mode = $('aiMode'), status = $('aiStatus'), results = $('aiResults');
        const generate = $('aiGenerate');
        let version = 0, pendingSpot = null;
        const message = key => window.TravelI18n.setText(status, key);

        function createButton(label, action) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'btn btn-sm btn-outline-secondary me-2 mb-2';
            window.TravelI18n.setText(button, label);
            button.addEventListener('click', action);
            return button;
        }
        async function request(button, body, onSuccess) {
            const started = version;
            button.disabled = true;
            message('Loading suggestions...');
            try {
                const data = await window.TravelAccount.invokePlanner(body);
                if (started !== version) return;
                onSuccess(data);
                message('');
            } catch (error) {
                if (started === version) message(error.message);
            } finally {
                button.disabled = false;
            }
        }
        function suggestionCards(suggestions, target, requestCity, requestMode, food) {
            if (!Array.isArray(suggestions) || !suggestions.length) throw new Error('No suggestions were returned.');
            target.replaceChildren();
            for (const item of suggestions) {
                if (!item || typeof item.name !== 'string' || typeof item.reason !== 'string') continue;
                const card = document.createElement('div');
                card.className = 'border rounded-3 p-3 mt-3';
                const name = document.createElement('div');
                name.className = 'fw-bold';
                name.textContent = item.name;
                const reason = document.createElement('p');
                reason.className = 'small text-muted mb-2';
                reason.textContent = item.reason;
                const google = document.createElement('div');
                const nearby = document.createElement('div');
                card.append(name, reason);
                const ratingBtn = createButton('Check Google rating', () => {
                    request(ratingBtn, { action: 'places', city: requestCity, name: item.name }, data => {
                        if (!data || !Array.isArray(data.places) || !data.places[0]) {
                            window.TravelI18n.setText(google, 'No matching Google result found.');
                            return;
                        }
                        displayGoogle(google, data.places[0]);
                    });
                });
                card.appendChild(ratingBtn);
                if (!food) {
                    const foodBtn = createButton('Suggest nearby restaurants', () => {
                        request(foodBtn, {
                            action: 'generate', city: requestCity, mode: requestMode,
                            language: window.TravelI18n.getLanguage(), near: item.name
                        }, data => suggestionCards(data.suggestions, nearby, requestCity, requestMode, true));
                    });
                    card.appendChild(foodBtn);
                }
                card.appendChild(createButton('Add to Itinerary', () => {
                    if (!window.TripStore.hasTrip()) { message('Sign in and select a trip before saving.'); return; }
                    const start = window.TripStore.getItem('tripStartDate');
                    const end = window.TripStore.getItem('tripEndDate');
                    if (!start || !end) { message('Please set dates first.'); return; }
                    pendingSpot = { name: item.name, tripId: window.TripStore.getTripId(), start, end };
                    modal.hide();
                }));
                card.append(google, nearby);
                target.appendChild(card);
            }
            if (!target.children.length) throw new Error('No suggestions were returned.');
        }
        $('openAiPlannerBtn').addEventListener('click', () => {
            if (!window.TravelAccount.isSignedIn()) {
                window.TravelAccount.openSignIn();
                return;
            }
            modal.show();
        });
        modalNode.addEventListener('hidden.bs.modal', () => {
            version++;
            results.replaceChildren();
            message('');
            if (!pendingSpot) return;
            const pending = pendingSpot;
            pendingSpot = null;
            if (pending.tripId !== window.TripStore.getTripId() ||
                pending.start !== window.TripStore.getItem('tripStartDate') ||
                pending.end !== window.TripStore.getItem('tripEndDate')) {
                alert(t('The trip changed. Reopen the importer and check your places again.'));
                return;
            }
            const days = window.SpotSchedule.dayIndexOf(pending.start, pending.end) + 1;
            window.openSpotModal(days);
            $('modalSpotName').value = pending.name;
        });
        for (const control of [city, mode]) {
            control.addEventListener('change', () => {
                version++;
                results.replaceChildren();
                message('');
            });
        }
        generate.addEventListener('click', () => {
            const requestCity = city.value.trim();
            if (!requestCity) { message('Enter a destination city.'); return; }
            const requestMode = mode.value;
            version++;
            results.replaceChildren();
            request(generate, {
                action: 'generate', city: requestCity, mode: requestMode, language: window.TravelI18n.getLanguage()
            }, data => suggestionCards(data.suggestions, results, requestCity, requestMode, false));
        });
    });
}());
