(function () {
    const keys = new Set(['tripStartDate', 'tripEndDate', 'tripStartLoc', 'tripEndLoc',
        'tripSpots', 'tripExpenses', 'savedAttractions', 'tripRefLinks']);
    let data = {};
    let revision = 0;
    let currentTrip = null;
    let trips = [];
    let busy = false;
    let generation = 0;
    let pendingInvite = new URLSearchParams(location.hash.slice(1)).get('invite');
    const element = id => document.getElementById(id);
    const status = text => {
        if (window.TravelI18n) window.TravelI18n.setText(element('tripStatus'), text);
        else element('tripStatus').textContent = text;
    };
    const client = () => window.TravelAccount.getClient();
    const notify = tripChanged => window.dispatchEvent(new CustomEvent('trip-state-changed', { detail: { tripChanged } }));

    function checkData(value) {
        if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Trip data is invalid.');
        for (const [key, item] of Object.entries(value)) {
            if (!keys.has(key) || typeof item !== 'string') throw new Error('Trip data contains unsupported values.');
        }
        for (const [key, shape] of [['tripSpots', 'object'], ['tripExpenses', 'array'],
            ['savedAttractions', 'array'], ['tripRefLinks', 'array']]) {
            if (!(key in value)) continue;
            let parsed;
            try { parsed = JSON.parse(value[key]); } catch { throw new Error(`Trip data for ${key} is invalid.`); }
            if (shape === 'array' ? !Array.isArray(parsed) : !parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                throw new Error(`Trip data for ${key} has an invalid format.`);
            }
        }
        return value;
    }

    function controls() {
        const signedIn = window.TravelAccount.isSignedIn();
        element('tripSignedOut').classList.toggle('d-none', signedIn);
        element('tripSignedIn').classList.toggle('d-none', !signedIn);
        element('tripSelect').disabled = busy || !trips.length;
        element('createTripBtn').disabled = busy;
        element('toggleCreateTripBtn').disabled = busy;
        element('refreshTripBtn').disabled = busy || !currentTrip;
        element('inviteTripBtn').disabled = busy || !currentTrip || currentTrip.owner_id !== window.TravelAccount.getUserId();
    }

    function clearTrip() {
        generation++;
        data = {};
        revision = 0;
        currentTrip = null;
        element('inviteBox').classList.add('d-none');
        element('inviteUrl').value = '';
        controls();
        notify(true);
    }

    async function readSnapshot(tripId) {
        const { data: result, error } = await client().from('travel_trip_state')
            .select('data,revision').eq('trip_id', tripId).single();
        if (error) throw new Error(`Could not load trip: ${error.message}`);
        if (!Number.isSafeInteger(result.revision) || result.revision < 0) throw new Error('Trip revision is invalid.');
        return { data: checkData(result.data), revision: result.revision };
    }

    async function selectTrip(trip) {
        clearTrip();
        if (!trip) {
            status('Create a trip to start planning.');
            return;
        }
        const requestGeneration = generation;
        status('Loading trip from the cloud...');
        const snapshot = await readSnapshot(trip.id);
        if (requestGeneration !== generation || !window.TravelAccount.isSignedIn()) return;
        currentTrip = trip;
        data = snapshot.data;
        revision = snapshot.revision;
        controls();
        status('Cloud trip loaded. Members share itinerary, expenses and attractions.');
        notify(true);
    }

    async function listTrips(preferredId) {
        const requestUser = window.TravelAccount.getUserId();
        const { data: result, error } = await client().from('travel_trips')
            .select('id,title,owner_id,created_at').order('created_at');
        if (error) throw new Error(`Could not load trips: ${error.message}`);
        if (!requestUser || requestUser !== window.TravelAccount.getUserId()) return;
        trips = result;
        const select = element('tripSelect');
        select.replaceChildren();
        if (!trips.length) {
            const option = document.createElement('option');
            option.textContent = window.TravelI18n ? window.TravelI18n.t('No trips yet') : 'No trips yet';
            option.value = '';
            select.appendChild(option);
            element('createTripForm').classList.remove('d-none');
            element('toggleCreateTripBtn').setAttribute('aria-expanded', 'true');
            await selectTrip(null);
            return;
        }
        trips.forEach(trip => {
            const option = document.createElement('option');
            option.value = trip.id;
            option.textContent = trip.title;
            select.appendChild(option);
        });
        const selected = trips.find(trip => trip.id === preferredId) || trips[0];
        select.value = selected.id;
        await selectTrip(selected);
    }

    async function commit(changes) {
        if (!currentTrip) throw new Error('Sign in and select a trip before saving.');
        if (busy) throw new Error('Another cloud operation is in progress. Try again.');
        const next = { ...data };
        Object.entries(changes).forEach(([key, value]) => {
            if (!keys.has(key)) throw new Error('Unsupported trip data.');
            if (value === null) delete next[key];
            else next[key] = value;
        });
        checkData(next);
        const tripId = currentTrip.id;
        const requestGeneration = generation;
        busy = true;
        controls();
        status('Saving to the cloud...');
        try {
            const { data: nextRevision, error } = await client().rpc('save_travel_trip_state', {
                target_trip: tripId, expected_revision: revision, next_data: next
            });
            if (error) {
                if (error.code === '40001' || error.message.includes('TRIP_CONFLICT')) {
                    throw new Error('Another member changed this trip. Your edit was not saved; refresh the trip, then try again.');
                }
                throw new Error(`Could not save to the cloud: ${error.message}`);
            }
            if (requestGeneration !== generation) throw new Error('Account or trip changed while saving. Refresh to check the result.');
            if (!Number.isSafeInteger(nextRevision)) throw new Error('Server returned an invalid trip revision. Refresh to check the result.');
            data = next;
            revision = nextRevision;
            status('Saved to the cloud.');
        } catch (error) {
            status(error.message);
            throw error;
        } finally {
            busy = false;
            controls();
        }
    }

    async function refresh() {
        if (!currentTrip || busy) return;
        const tripId = currentTrip.id;
        const requestGeneration = generation;
        const snapshot = await readSnapshot(tripId);
        if (requestGeneration !== generation || busy) return;
        if (snapshot.revision !== revision) {
            data = snapshot.data;
            revision = snapshot.revision;
            notify(false);
            status('Latest changes loaded from the cloud.');
        } else {
            status('Trip is up to date.');
        }
    }

    document.addEventListener('DOMContentLoaded', function () {
        controls();
        if (pendingInvite) status('Sign in to join the shared trip. After email confirmation, open the invitation link again.');
        window.addEventListener('travel-auth-change', async function () {
            if (!window.TravelAccount.isSignedIn()) {
                trips = [];
                clearTrip();
                status(pendingInvite ? 'Sign in to join the shared trip.' : 'Sign in to access cloud trips.');
                return;
            }
            controls();
            try {
                let joined = null;
                let joinError = '';
                if (pendingInvite) {
                    const { data: tripId, error } = await client().rpc('join_travel_trip', { invite_token: pendingInvite });
                    if (error) {
                        joinError = `Could not join trip: ${error.message}`;
                    } else {
                        joined = tripId;
                        pendingInvite = null;
                        history.replaceState(null, '', location.pathname + location.search);
                    }
                }
                await listTrips(joined);
                if (joinError) status(joinError);
            } catch (error) {
                status(error.message);
            }
        });
        element('tripSelect').addEventListener('change', async function () {
            try { await selectTrip(trips.find(trip => trip.id === this.value)); }
            catch (error) { status(error.message); }
        });
        element('toggleCreateTripBtn').addEventListener('click', function () {
            const hidden = element('createTripForm').classList.toggle('d-none');
            this.setAttribute('aria-expanded', String(!hidden));
            if (!hidden) element('newTripName').focus();
        });
        element('createTripBtn').addEventListener('click', async function () {
            const title = element('newTripName').value.trim();
            if (!title) { status('Enter a trip name.'); return; }
            if (busy) return;
            busy = true;
            controls();
            try {
                const { data: tripId, error } = await client().rpc('create_travel_trip', { trip_title: title });
                if (error) throw new Error(`Could not create trip: ${error.message}`);
                element('newTripName').value = '';
                await listTrips(tripId);
                element('createTripForm').classList.add('d-none');
                element('toggleCreateTripBtn').setAttribute('aria-expanded', 'false');
            } catch (error) { status(error.message); }
            finally { busy = false; controls(); }
        });
        element('refreshTripBtn').addEventListener('click', async function () {
            try { await refresh(); } catch (error) { status(error.message); }
        });
        element('inviteTripBtn').addEventListener('click', async function () {
            if (!currentTrip || busy) return;
            const requestGeneration = generation;
            busy = true;
            controls();
            try {
                const { data: token, error } = await client().rpc('create_travel_invite', { target_trip: currentTrip.id });
                if (error) throw new Error(`Could not create invitation: ${error.message}`);
                if (requestGeneration !== generation) return;
                const url = new URL(location.href);
                url.search = '';
                url.hash = new URLSearchParams({ invite: token }).toString();
                element('inviteUrl').value = url.href;
                element('inviteBox').classList.remove('d-none');
                status('Invitation expires in 7 days. Creating another link invalidates this one.');
            } catch (error) { status(error.message); }
            finally { busy = false; controls(); }
        });
        element('copyInviteBtn').addEventListener('click', async function () {
            try {
                await navigator.clipboard.writeText(element('inviteUrl').value);
                status('Invitation copied. Share it only with people you trust.');
            } catch (error) {
                element('inviteUrl').select();
                status('Could not copy automatically. Select and copy the invitation link.');
            }
        });
        setInterval(async () => {
            if (!currentTrip || busy || document.hidden || !element('date-selection').classList.contains('d-none') ||
                document.querySelector('.modal.show') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
            try { await refresh(); } catch (error) { status(error.message); }
        }, 20000);
    });

    window.TripStore = {
        getItem: key => Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null,
        commit,
        hasTrip: () => Boolean(currentTrip),
        getTripId: () => currentTrip ? currentTrip.id : null
    };
}());
