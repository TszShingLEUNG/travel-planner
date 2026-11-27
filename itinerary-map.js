(function () {
    let map;
    let layer;
    let renderVersion = 0;
    let lookupVersion = 0;
    let currentSpots = [];
    let markers = new Map();
    let locationMarker;
    let locationAccuracy;
    const routeCache = new Map();
    const element = id => document.getElementById(id);
    const t = text => window.TravelI18n ? window.TravelI18n.t(text) : text;
    let mapMessages = [];
    function setMapStatus(messages) {
        mapMessages = Array.isArray(messages) ? messages : [messages];
        element('mapStatus').textContent = mapMessages.map(message => typeof message === 'string'
            ? t(message) : t(message.key).replace('{count}', message.count)).join(' ');
    }
    function translateZoomControls() {
        if (!map || !map.zoomControl) return;
        for (const [button, key] of [[map.zoomControl._zoomInButton, 'Zoom in'], [map.zoomControl._zoomOutButton, 'Zoom out']]) {
            if (!button) continue;
            button.title = t(key);
            button.setAttribute('aria-label', t(key));
        }
    }

    function updateLocationStatus(message) {
        const lat = element('modalSpotLatitude').value;
        const lon = element('modalSpotLongitude').value;
        const text = message || (lat && lon
            ? `Location selected: ${lat}, ${lon}.`
            : 'Find the address to place this spot on the map.');
        if (window.TravelI18n) window.TravelI18n.setText(element('spotLocationStatus'), text);
        else element('spotLocationStatus').textContent = text;
    }

    async function locateSpot() {
        const address = element('modalSpotAddress').value.trim();
        if (!address) {
            updateLocationStatus('Enter an address first.');
            return;
        }
        if (!window.TravelAccount.isSignedIn()) {
            updateLocationStatus('Sign in to use address search.');
            return;
        }
        const version = ++lookupVersion;
        const button = element('locateSpotBtn');
        button.disabled = true;
        updateLocationStatus('Searching for address...');
        try {
            const result = await window.TravelAccount.invokeMap({ action: 'geocode', address });
            if (version !== lookupVersion) return;
            const feature = result.features && result.features[0];
            if (!feature || !feature.geometry || !Array.isArray(feature.geometry.coordinates)) {
                throw new Error('No matching address found. Try a more specific address.');
            }
            const [lon, lat] = feature.geometry.coordinates;
            if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error('The address service returned invalid coordinates.');
            element('modalSpotLatitude').value = lat;
            element('modalSpotLongitude').value = lon;
            updateLocationStatus(`Found: ${feature.properties.label || address}. Check this is the correct location.`);
        } catch (error) {
            if (version === lookupVersion) updateLocationStatus(error.message);
        } finally {
            button.disabled = false;
        }
    }

    function hasCoordinates(spot) {
        return typeof spot.latitude === 'number' && Number.isFinite(spot.latitude) &&
            typeof spot.longitude === 'number' && Number.isFinite(spot.longitude) &&
            Math.abs(spot.latitude) <= 90 && Math.abs(spot.longitude) <= 180;
    }

    function sortSpots(spots) {
        return [...spots].sort((a, b) => {
            if (!a.startTime && !b.startTime) return 0;
            if (!a.startTime) return 1;
            if (!b.startTime) return -1;
            return a.startTime.localeCompare(b.startTime);
        });
    }

    function routeMidpoint(segments) {
        const edges = [];
        let total = 0;
        segments.forEach(segment => {
            for (let i = 1; i < segment.length; i++) {
                const from = L.latLng(segment[i - 1]);
                const to = L.latLng(segment[i]);
                const length = from.distanceTo(to);
                if (!Number.isFinite(length)) throw new Error('The route has invalid coordinates.');
                edges.push({ from, to, length });
                total += length;
            }
        });
        if (!edges.length) throw new Error('The route has no usable line.');
        let remaining = total / 2;
        for (const edge of edges) {
            if (remaining <= edge.length) {
                const fraction = edge.length ? remaining / edge.length : 0;
                let deltaLng = edge.to.lng - edge.from.lng;
                if (deltaLng > 180) deltaLng -= 360;
                if (deltaLng < -180) deltaLng += 360;
                return [edge.from.lat + (edge.to.lat - edge.from.lat) * fraction,
                    edge.from.lng + deltaLng * fraction];
            }
            remaining -= edge.length;
        }
        return [edges[edges.length - 1].to.lat, edges[edges.length - 1].to.lng];
    }

    function addRouteNumber(segments, number) {
        const point = routeMidpoint(segments);
        const icon = L.divIcon({ className: 'route-order-marker', html: String(number), iconSize: [28, 28] });
        L.marker(point, { icon, interactive: false, keyboard: false }).addTo(layer);
    }

    function routeSegments(route) {
        const segments = [];
        route.features.forEach(feature => {
            const geometry = feature.geometry;
            if (!geometry || !Array.isArray(geometry.coordinates)) throw new Error('The route has invalid geometry.');
            const lines = geometry.type === 'LineString' ? [geometry.coordinates]
                : geometry.type === 'MultiLineString' ? geometry.coordinates : null;
            if (!lines) throw new Error('The route has unsupported geometry.');
            lines.forEach(line => {
                if (!Array.isArray(line)) throw new Error('The route has invalid geometry.');
                segments.push(line.map(coordinate => {
                    if (!Array.isArray(coordinate) || !Number.isFinite(coordinate[0]) || !Number.isFinite(coordinate[1])) {
                        throw new Error('The route has invalid coordinates.');
                    }
                    return [coordinate[1], coordinate[0]];
                }));
            });
        });
        return segments;
    }

    async function routeBetween(from, to, mode) {
        const profile = mode === 'driving' ? 'driving-car' : 'foot-walking';
        const coordinates = [[from.longitude, from.latitude], [to.longitude, to.latitude]];
        const cacheKey = JSON.stringify([profile, coordinates]);
        if (routeCache.has(cacheKey)) return routeCache.get(cacheKey);
        const result = await window.TravelAccount.invokeMap({ action: 'route', profile, coordinates });
        if (!result.features || !result.features.length) throw new Error('No route found.');
        routeCache.set(cacheKey, result);
        return result;
    }

    async function render(spots) {
        currentSpots = spots;
        const version = ++renderVersion;
        if (typeof L === 'undefined') {
            setMapStatus('Map could not load. Check your connection and reload.');
            return;
        }
        if (!map) {
            map = L.map('itineraryMap').setView([22.3193, 114.1694], 3);
            map.attributionControl.setPrefix(false);
            map.attributionControl.setPosition('topright');
            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(map);
            layer = L.layerGroup().addTo(map);
            translateZoomControls();
        }
        map.closePopup();
        layer.clearLayers();
        markers = new Map();
        const ordered = sortSpots(spots);
        const points = [];
        ordered.forEach((spot, index) => {
            if (!hasCoordinates(spot)) return;
            const point = [spot.latitude, spot.longitude];
            const label = document.createElement('span');
            label.textContent = `${index + 1}. ${spot.name}`;
            markers.set(String(spot.id), L.marker(point).bindPopup(label).addTo(layer));
            points.push(point);
        });
        if (points.length === 1) map.setView(points[0], 13);
        if (points.length > 1) map.fitBounds(points, { padding: [30, 30], maxZoom: 14 });
        const messages = [];
        const missing = ordered.length - points.length;
        if (missing) messages.push({ key: '{count} spot(s) need an address lookup before they can appear on the map.', count: missing });
        if (!ordered.length) messages.push('Add locations to see them on the map.');
        if (ordered.some(spot => spot.transport === 'transit')) {
            messages.push('Dashed public transport lines are illustrative, not actual transit routes.');
        }
        setMapStatus(messages.length ? messages : ['Loading routes...']);
        for (let i = 0; i < ordered.length - 1; i++) {
            const from = ordered[i];
            const to = ordered[i + 1];
            if (!hasCoordinates(from) || !hasCoordinates(to)) continue;
            const mode = from.transport || 'walking';
            if (mode === 'transit') {
                const line = [[from.latitude, from.longitude], [to.latitude, to.longitude]];
                L.polyline(line, { color: '#b98335', dashArray: '8 8' }).addTo(layer);
                addRouteNumber([line], i + 1);
            } else if (!window.TravelAccount.isSignedIn()) {
                if (!messages.includes('Sign in to display walking and driving routes.')) {
                    messages.push('Sign in to display walking and driving routes.');
                }
            } else {
                try {
                    const route = await routeBetween(from, to, mode);
                    if (version !== renderVersion) return;
                    const segments = routeSegments(route);
                    addRouteNumber(segments, i + 1);
                    L.geoJSON(route, { style: { color: mode === 'driving' ? '#3d77a4' : '#66976a', weight: 5 } }).addTo(layer);
                } catch (error) {
                    if (version !== renderVersion) return;
                    messages.push(`${from.name} to ${to.name}: ${error.message}`);
                }
            }
        }
        if (version === renderVersion) {
            setMapStatus(messages.length ? messages : ['Routes follow the day’s start-time order.']);
        }
    }

    function focusSpot(id) {
        const marker = markers.get(String(id));
        if (!map || !marker) {
            setMapStatus('This spot has no map location. Edit it and use Find on map first.');
            alert(t('This spot has no map location. Edit it and use Find on map first.'));
            return;
        }
        element('mapWrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
        map.invalidateSize();
        map.setView(marker.getLatLng(), Math.max(map.getZoom(), 15));
        marker.openPopup();
    }

    function showCurrentLocation() {
        if (!map) {
            setMapStatus('Map could not load. Check your connection and reload.');
            return;
        }
        if (!navigator.geolocation) {
            setMapStatus('Location is not supported by this browser.');
            return;
        }
        const button = element('mapLocationBtn');
        button.disabled = true;
        setMapStatus('Finding your location...');
        navigator.geolocation.getCurrentPosition(position => {
            const point = [position.coords.latitude, position.coords.longitude];
            if (locationMarker) map.removeLayer(locationMarker);
            if (locationAccuracy) map.removeLayer(locationAccuracy);
            locationAccuracy = L.circle(point, { radius: position.coords.accuracy, color: '#3576b8', weight: 1, fillOpacity: .12 }).addTo(map);
            locationMarker = L.circleMarker(point, { radius: 7, color: '#fff', weight: 2, fillColor: '#3576b8', fillOpacity: 1 }).addTo(map);
            map.setView(point, 15);
            button.disabled = false;
            setMapStatus('Your location is shown on the map and is not saved.');
        }, error => {
            button.disabled = false;
            const reason = error.code === 1 ? 'Location permission was denied.'
                : error.code === 2 ? 'Your location is unavailable.'
                : error.code === 3 ? 'Location request timed out.' : 'Could not determine your location.';
            setMapStatus([reason, 'Check your browser settings and try again.']);
        }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
    }

    document.addEventListener('DOMContentLoaded', function () {
        element('locateSpotBtn').addEventListener('click', locateSpot);
        element('modalSpotAddress').addEventListener('input', function () {
            lookupVersion++;
            element('modalSpotLatitude').value = '';
            element('modalSpotLongitude').value = '';
            updateLocationStatus();
        });
        element('spotModal').addEventListener('hidden.bs.modal', function () { lookupVersion++; });
        window.addEventListener('travel-auth-change', function () {
            lookupVersion++;
            routeCache.clear();
            render(currentSpots);
        });
        element('mapToggle').addEventListener('click', function () {
            const collapsed = element('mapWrap').classList.toggle('is-collapsed');
            this.setAttribute('aria-pressed', String(collapsed));
            const label = t(collapsed ? 'Expand map' : 'Shrink map');
            this.setAttribute('aria-label', label);
            this.title = label;
            this.firstElementChild.className = `fa-solid ${collapsed ? 'fa-expand' : 'fa-compress'}`;
            element('mapLocationBtn').hidden = collapsed;
            if (map) map.invalidateSize();
        });
        element('mapLocationBtn').addEventListener('click', showCurrentLocation);
        window.addEventListener('travel-language-change', function () {
            setMapStatus(mapMessages);
            const button = element('mapToggle');
            const label = t(button.getAttribute('aria-pressed') === 'true' ? 'Expand map' : 'Shrink map');
            button.setAttribute('aria-label', label);
            button.title = label;
            translateZoomControls();
        });
        render([]);
    });

    window.itineraryMap = {
        render,
        sortSpots,
        focusSpot,
        updateLocationStatus,
        refreshSize: () => { if (map) setTimeout(() => map.invalidateSize(), 0); }
    };
}());
