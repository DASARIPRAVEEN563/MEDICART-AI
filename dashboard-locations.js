// ==========================
// LOCATIONS SECTION
// ==========================

function getLiveLocation() {
    return new Promise((resolve, reject) => {
        const liveText = document.getElementById('liveLocationText');
        if (!navigator.geolocation) {
            if (liveText) liveText.textContent = 'Geolocation not supported';
            reject('Geolocation not supported');
            return;
        }
        if (liveText) liveText.textContent = 'Getting exact location...';
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const lat = pos.coords.latitude.toFixed(4);
                const lng = pos.coords.longitude.toFixed(4);
                const gpsAddr = `Lat: ${lat}, Lng: ${lng}`;
                if (liveText) liveText.textContent = gpsAddr;
                showToast('GPS Location Found', 'Fetching exact address...', 'info', 5000);

                // Fetch real address from OpenStreetMap Nominatim (free, no key)
                let addressData = {};
                let nominatimResult = null;
                try {
                    const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en`);
                    if (resp.ok) {
                        nominatimResult = await resp.json();
                        addressData = nominatimResult.address || {};
                    }
                } catch (e) {
                    // fallback to coordinates only
                }

                const myLoc = JSON.parse(localStorage.getItem('myLocation') || '{}');
                myLoc.liveLat = lat; myLoc.liveLng = lng;
                myLoc.gpsAddress = gpsAddr;
                myLoc.name = myLoc.name || 'My Live Location';
                myLoc.area = addressData.suburb || addressData.neighbourhood || addressData.village || '';
                myLoc.district = addressData.county || addressData.district || addressData.city_district || '';
                myLoc.state = addressData.state || '';
                myLoc.city = addressData.city || addressData.town || addressData.village || myLoc.city || '';
                myLoc.fullAddress = nominatimResult && nominatimResult.display_name ? nominatimResult.display_name : gpsAddr;
                localStorage.setItem('myLocation', JSON.stringify(myLoc));

                updateMapFrame(lat, lng);
                loadMyLocation();
                showToast('Location Saved', `${myLoc.area || ''}${myLoc.district ? ', ' + myLoc.district : ''}${myLoc.state ? ', ' + myLoc.state : ''}`, 'success', 6000);
                resolve(myLoc);
            },
            () => {
                if (liveText) liveText.textContent = 'GPS unavailable - use manual input';
                showToast('GPS Error', 'Could not access GPS. Please enter your location manually using Edit button.', 'error');
                reject('GPS unavailable');
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    });
}

function updateMapFrame(lat, lng) {
    const frame = document.getElementById('locationMapFrame');
    const link = document.getElementById('openGoogleMapsLink');
    if (frame) {
        frame.src = `https://www.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
    }
    if (link) {
        link.href = `https://www.google.com/maps?q=${lat},${lng}&z=16`;
    }
}

function editMyLocation() {
    const cur = JSON.parse(localStorage.getItem('myLocation') || '{}');
    const name = prompt('Location Name (e.g. Home):', cur.name || 'Home');
    if (name === null) return;
    const area = prompt('Area / Locality / Colony:', cur.area || '');
    if (area === null) return;
    const district = prompt('District / City:', cur.district || cur.city || '');
    if (district === null) return;
    const state = prompt('State:', cur.state || '');
    if (state === null) return;
    const address = prompt('Full Address / Landmark:', cur.address || '');
    if (address === null) return;
    const loc = {
        name: name.trim() || 'Home',
        area: area.trim(),
        district: district.trim(),
        city: district.trim(),
        state: state.trim(),
        address: address.trim(),
        liveLat: cur.liveLat || '',
        liveLng: cur.liveLng || '',
        gpsAddress: cur.gpsAddress || '',
        fullAddress: cur.fullAddress || ''
    };
    localStorage.setItem('myLocation', JSON.stringify(loc));
    loadMyLocation(); populateLocationSelects();
    showToast('Saved', 'Your location has been updated.', 'success');
}

function loadMyLocation() {
    const loc = JSON.parse(localStorage.getItem('myLocation') || '{}');
    const elName = document.getElementById('myLocName');
    const elAddr = document.getElementById('myLocAddress');

    let displayName = loc.name || 'Not set';

    // Build full address display like Google Maps
    let parts = [];
    if (loc.fullAddress && loc.fullAddress !== loc.gpsAddress) {
        parts.push(loc.fullAddress);
    } else {
        if (loc.area) parts.push(loc.area);
        if (loc.district) parts.push(loc.district);
        if (loc.city) parts.push(loc.city);
        if (loc.state) parts.push(loc.state);
        if (loc.address && !parts.includes(loc.address)) parts.push(loc.address);
    }

    if (!parts.length && loc.city) parts.push(loc.city);
    if (!parts.length && loc.address) parts.push(loc.address);

    let displayAddress = parts.join(', ');
    if (!displayAddress) displayAddress = 'No location saved - click Edit to add manually or use GPS button';

    if (elName) elName.textContent = displayName;
    if (elAddr) elAddr.textContent = displayAddress;

    // Update map iframe to center on saved location
    if (loc.liveLat && loc.liveLng) {
        updateMapFrame(loc.liveLat, loc.liveLng);
    } else if (loc.city || loc.area || loc.address) {
        const q = loc.area || loc.city || loc.address || 'Hyderabad';
        const frame = document.getElementById('locationMapFrame');
        const link = document.getElementById('openGoogleMapsLink');
        if (frame) frame.src = `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=14&output=embed`;
        if (link) link.href = `https://www.google.com/maps?q=${encodeURIComponent(q)}`;
    }
}

function addNewLocation() {
    const name = prompt('Location Name (e.g. Parent Home):');
    if (!name) return;
    const relation = prompt('Relation (parent, friend, other):', 'other');
    if (relation === null) return;
    const area = prompt('Area / Locality:');
    if (area === null) return;
    const district = prompt('District / City:');
    if (district === null) return;
    const state = prompt('State:');
    if (state === null) return;
    const address = prompt('Full Address / Landmark:');
    if (address === null) return;
    const saved = JSON.parse(localStorage.getItem('savedLocations') || '[]');
    saved.push({ id: Date.now(), name: name.trim(), relation: relation.trim() || 'other', area: area.trim(), district: district.trim(), city: district.trim(), state: state.trim(), address: address.trim() });
    localStorage.setItem('savedLocations', JSON.stringify(saved));
    loadSavedLocations(); populateLocationSelects();
    showToast('Saved', 'New location added.', 'success');
}

function deleteSavedLocation(id) {
    let saved = JSON.parse(localStorage.getItem('savedLocations') || '[]');
    saved = saved.filter(l => l.id !== id);
    localStorage.setItem('savedLocations', JSON.stringify(saved));
    loadSavedLocations(); populateLocationSelects();
    showToast('Deleted', 'Location removed.', 'info');
}

function loadSavedLocations() {
    const container = document.getElementById('savedLocationsList');
    if (!container) return;
    const saved = JSON.parse(localStorage.getItem('savedLocations') || '[]');
    if (saved.length === 0) { container.innerHTML = '<p class="no-data">No saved locations. Click "Add Location" to save a new one.</p>'; return; }
    container.innerHTML = saved.map(loc => {
        let parts = [];
        if (loc.area) parts.push(loc.area);
        if (loc.district) parts.push(loc.district);
        if (loc.state) parts.push(loc.state);
        if (loc.address && !parts.includes(loc.address)) parts.push(loc.address);
        const fullAddr = parts.join(', ') || loc.city || 'Address not set';
        return `<div class="location-card">
            <div class="location-info">
                <i class="fas fa-map-pin location-icon ${loc.relation}"></i>
                <div class="location-details">
                    <span class="location-name">${loc.name} <span class="relation-tag">${loc.relation}</span></span>
                    <span class="location-address">${fullAddr}</span>
                </div>
            </div>
            <button class="action-btn delete" onclick="deleteSavedLocation(${loc.id})" title="Remove">
                <i class="fas fa-trash"></i>
            </button>
        </div>`;
    }).join('');
}

function populateLocationSelects() {
    const myLoc = JSON.parse(localStorage.getItem('myLocation') || '{}');
    const saved = JSON.parse(localStorage.getItem('savedLocations') || '[]');
    const storeSel = document.getElementById('storeLocationSelect');
    const orderSel = document.getElementById('orderLocationSelect');
    const storePrev = storeSel ? storeSel.value : '';
    const orderPrev = orderSel ? orderSel.value : '';
    let opts = '<option value="">Select a location...</option>';
    if (myLoc.name) opts += `<option value="my">My Location (${myLoc.name})</option>`;
    saved.forEach(l => opts += `<option value="${l.id}">${l.name} (${l.relation})</option>`);
    if (storeSel) { storeSel.innerHTML = opts; if (storePrev && [...storeSel.options].some(o => o.value === storePrev)) storeSel.value = storePrev; }
    if (orderSel) { orderSel.innerHTML = opts.replace('Select a location...', 'Select delivery location...'); if (orderPrev && [...orderSel.options].some(o => o.value === orderPrev)) orderSel.value = orderPrev; }
}

// ==========================
// MEDICAL STORES SECTION
// ==========================

let currentStoreCategory = 'stores';

function setStoreCategory(cat) {
    currentStoreCategory = cat;
    document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
    if (cat === 'stores') document.getElementById('btnStores').classList.add('active');
    if (cat === 'hospitals') document.getElementById('btnHospitals').classList.add('active');
    if (cat === 'all') document.getElementById('btnAll').classList.add('active');
    loadNearbyStores();
}

function getStoreSearchQuery(city) {
    if (currentStoreCategory === 'stores') return `medical+store+near+${encodeURIComponent(city)}`;
    if (currentStoreCategory === 'hospitals') return `hospital+near+${encodeURIComponent(city)}`;
    return `medical+store+or+hospital+near+${encodeURIComponent(city)}`;
}

function loadNearbyStores() {
    const sel = document.getElementById('storeLocationSelect');
    if (!sel) return;
    const val = sel.value;

    let city = '';
    if (val === 'my') {
        const myLoc = JSON.parse(localStorage.getItem('myLocation') || '{}');
        city = myLoc.area || myLoc.district || myLoc.city || '';
    } else if (val) {
        const saved = JSON.parse(localStorage.getItem('savedLocations') || '[]');
        const loc = saved.find(l => String(l.id) === val);
        if (loc) city = loc.area || loc.district || loc.city || '';
    }

    // If no location selected yet, default to "me" so map shows stores near the user's current region
    const query = getStoreSearchQuery(city || 'me');
    const storesMapFrame = document.getElementById('storesMapFrame');
    const storesMapLink = document.getElementById('storesMapLink');
    if (storesMapFrame) {
        storesMapFrame.src = `https://www.google.com/maps/search/${query}?output=embed`;
    }
    if (storesMapLink) {
        storesMapLink.href = `https://www.google.com/maps/search/${query}`;
    }
}

async function getLiveLocationForStores() {
    const sel = document.getElementById('storeLocationSelect');
    try {
        await getLiveLocation();
        populateLocationSelects();
        if (sel) sel.value = 'my';
        loadNearbyStores();
    } catch (e) {
        // GPS failed, still refresh selects in case manual location exists
        populateLocationSelects();
    }
}

function selectStoreForOrder(storeName) {
    showToast('Store Selected', `${storeName} selected for medicine order.`, 'info');
    // Switch to order tab and prefill store
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    const orderLink = document.querySelector('[data-tab="medicine-order"]');
    if (orderLink) orderLink.classList.add('active');
    const orderTab = document.getElementById('medicine-order');
    if (orderTab) orderTab.classList.add('active');

    // Prefill store in new order form
    const display = document.getElementById('orderStoreDisplay');
    const hidden = document.getElementById('selectedOrderStore');
    if (display) display.value = storeName;
    if (hidden) hidden.value = storeName;
}

// ==========================
// MEDICINE ORDER SECTION
// ==========================

function toggleCustomRecipient() {
    const sel = document.getElementById('orderForSelect');
    const grp = document.getElementById('customRecipientGroup');
    if (grp) grp.style.display = (sel && sel.value === 'other') ? 'block' : 'none';
}

function updateOrderMapAndStores() {
    const sel = document.getElementById('orderLocationSelect');
    const frame = document.getElementById('orderMapFrame');
    if (!sel || !frame) return;
    const val = sel.value;

    let q = 'Hyderabad';
    if (val === 'my') {
        const myLoc = JSON.parse(localStorage.getItem('myLocation') || '{}');
        if (myLoc.liveLat && myLoc.liveLng) {
            frame.src = `https://www.google.com/maps?q=${myLoc.liveLat},${myLoc.liveLng}&z=16&output=embed`;
            return;
        }
        q = myLoc.area || myLoc.district || myLoc.city || 'Hyderabad';
    } else if (val) {
        const saved = JSON.parse(localStorage.getItem('savedLocations') || '[]');
        const loc = saved.find(l => String(l.id) === val);
        if (loc) q = loc.area || loc.district || loc.city || 'Hyderabad';
    }
    frame.src = `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=14&output=embed`;
}

function updateOrderMapFromInput() {
    const input = document.getElementById('orderManualLocation');
    const frame = document.getElementById('orderMapFrame');
    if (!input || !frame) return;
    const val = input.value.trim();
    if (val) {
        frame.src = `https://www.google.com/maps?q=${encodeURIComponent(val)}&z=14&output=embed`;
    }
}

function findNearbyStoresForOrder() {
    const sel = document.getElementById('orderLocationSelect');
    const manual = document.getElementById('orderManualLocation');
    const picker = document.getElementById('orderStorePicker');
    const mapFrame = document.getElementById('orderStoresMapFrame');
    const mapLink = document.getElementById('orderStoresMapLink');

    let q = 'Hyderabad';
    if (sel && sel.value === 'my') {
        const myLoc = JSON.parse(localStorage.getItem('myLocation') || '{}');
        q = myLoc.area || myLoc.district || myLoc.city || 'Hyderabad';
    } else if (sel && sel.value) {
        const saved = JSON.parse(localStorage.getItem('savedLocations') || '[]');
        const loc = saved.find(l => String(l.id) === sel.value);
        if (loc) q = loc.area || loc.district || loc.city || 'Hyderabad';
    } else if (manual && manual.value.trim()) {
        q = manual.value.trim();
    }

    if (picker) picker.style.display = 'block';
    if (mapFrame) {
        mapFrame.src = `https://www.google.com/maps/search/medical+store+near+${encodeURIComponent(q)}?output=embed`;
    }
    if (mapLink) {
        mapLink.href = `https://www.google.com/maps/search/medical+store+near+${encodeURIComponent(q)}`;
    }
}

function selectOrderStore(storeName) {
    const input = document.getElementById('selectedOrderStore');
    const display = document.getElementById('orderStoreDisplay');
    if (input) input.value = storeName;
    if (display) display.value = storeName;
    showToast('Store Selected', `${storeName} selected for your order.`, 'success');
}

function placeMedicineOrder() {
    const med = document.getElementById('orderMedicineName').value.trim();
    const qty = parseInt(document.getElementById('orderQuantity').value);
    const forWhom = document.getElementById('orderForSelect').value;
    const recipient = document.getElementById('orderRecipientName')?.value.trim() || '';
    const locSel = document.getElementById('orderLocationSelect').value;
    const manualLoc = document.getElementById('orderManualLocation')?.value.trim() || '';
    const store = document.getElementById('selectedOrderStore').value.trim();
    const storePhone = document.getElementById('orderStorePhone').value.trim();
    const contactPhone = document.getElementById('orderContactPhone').value.trim();
    const notes = document.getElementById('orderNotes').value.trim();

    if (!med) { showToast('Error', 'Please enter medicine name.', 'error'); return; }
    if (!locSel && !manualLoc) { showToast('Error', 'Please select or type a delivery location.', 'error'); return; }
    if (!contactPhone) { showToast('Error', 'Please enter your contact phone number.', 'error'); return; }

    const locationLabel = locSel
        ? (locSel === 'my' ? 'My Location' : 'Saved Location')
        : manualLoc;

    const orders = JSON.parse(localStorage.getItem('medicineOrders') || '[]');
    orders.push({
        id: Date.now(), medicine: med, quantity: qty, forWhom, recipient,
        location: locationLabel, manualLocation: manualLoc,
        store: store || 'Any nearby store', storePhone,
        contactPhone, notes, status: 'Pending', date: new Date().toISOString()
    });
    localStorage.setItem('medicineOrders', JSON.stringify(orders));
    loadOrders();
    showToast('Order Placed', `Order for ${med} placed successfully!`, 'success');

    // Reset form
    document.getElementById('orderMedicineName').value = '';
    document.getElementById('orderQuantity').value = '1';
    document.getElementById('orderNotes').value = '';
    document.getElementById('selectedOrderStore').value = '';
    document.getElementById('orderStoreDisplay').value = '';
    document.getElementById('orderStorePhone').value = '';
    document.getElementById('orderContactPhone').value = '';
    document.getElementById('orderStorePicker').style.display = 'none';
}

function loadOrders() {
    const container = document.getElementById('ordersListContainer');
    if (!container) return;
    const orders = JSON.parse(localStorage.getItem('medicineOrders') || '[]');
    if (orders.length === 0) { container.innerHTML = '<p class="no-data">No orders placed yet.</p>'; return; }
    container.innerHTML = orders.reverse().map(o => `
        <div class="order-card">
            <div class="order-header">
                <span class="order-medicine">${o.medicine} <small>x${o.quantity}</small></span>
                <span class="order-status ${o.status.toLowerCase()}">${o.status}</span>
            </div>
            <p><i class="fas fa-user"></i> For: ${o.forWhom === 'self' ? 'Myself' : (o.forWhom === 'other' ? o.recipient : o.forWhom)}</p>
            <p><i class="fas fa-map-marker-alt"></i> Location: ${o.location}${o.manualLocation ? ' ('+o.manualLocation+')' : ''}</p>
            ${o.store ? `<p><i class="fas fa-hospital"></i> Store: ${o.store}</p>` : ''}
            ${o.storePhone ? `<p><i class="fas fa-phone"></i> Store Phone: ${o.storePhone}</p>` : ''}
            ${o.contactPhone ? `<p><i class="fas fa-mobile-alt"></i> Your Contact: ${o.contactPhone}</p>` : ''}
            ${o.notes ? `<p><i class="fas fa-sticky-note"></i> ${o.notes}</p>` : ''}
            <p class="order-date">${new Date(o.date).toLocaleString()}</p>
        </div>
    `).join('');
}

// ==========================
// BLOOD REQUEST SECTION
// ==========================

function submitBloodRequest() {
    const bg = document.getElementById('requestBloodGroup').value;
    const city = document.getElementById('requestLocation').value.trim();
    const patient = document.getElementById('requestPatientName').value.trim();
    const urgency = document.getElementById('requestUrgency').value;
    const hospital = document.getElementById('requestHospital').value.trim();
    const contact = document.getElementById('requestContact').value.trim();
    if (!bg) { showToast('Error', 'Please select blood group.', 'error'); return; }

    const reqs = JSON.parse(localStorage.getItem('bloodRequests') || '[]');
    reqs.push({ id: Date.now(), bloodGroup: bg, city, patient, urgency, hospital, contact, date: new Date().toISOString() });
    localStorage.setItem('bloodRequests', JSON.stringify(reqs));
    showToast('Request Submitted', 'Searching for matching donors...', 'success');
    loadMyRequests();
    findMatchingDonors(bg, city);
}

function findMatchingDonors(bloodGroup, city) {
    const donors = JSON.parse(localStorage.getItem('bloodDonors') || '[]');
    const matching = donors.filter(d => d.bloodGroup === bloodGroup && d.donateInterest && d.age >= 18);
    const sec = document.getElementById('matchingDonorsSection');
    const grid = document.getElementById('matchingDonorsGrid');
    if (!sec || !grid) return;
    sec.style.display = 'block';
    if (matching.length === 0) {
        grid.innerHTML = '<p class="no-data">No matching donors found. Please try again later or contact blood banks directly.</p>';
        return;
    }
    grid.innerHTML = matching.map((d, i) => `
        <div class="donor-match-card">
            <div class="match-blood-group">${d.bloodGroup}</div>
            <h4>${d.fullName}</h4>
            <p><i class="fas fa-map-marker-alt"></i> ${d.location || 'Unknown'}</p>
            <p><i class="fas fa-phone"></i> ${d.phone}</p>
            <p><i class="fas fa-user"></i> Age: ${d.age}, ${d.gender}</p>
            <button class="btn-small primary" onclick="contactDonor('${d.phone}', '${d.fullName}')">
                <i class="fas fa-phone"></i> Contact
            </button>
        </div>
    `).join('');
}

function contactDonor(phone, name) {
    showToast('Contact', `Please call ${name} at ${phone}`, 'info', 6000);
}

function loadMyRequests() {
    const container = document.getElementById('myRequestsList');
    if (!container) return;
    const reqs = JSON.parse(localStorage.getItem('bloodRequests') || '[]');
    if (reqs.length === 0) { container.innerHTML = '<p class="no-data">No blood requests made yet.</p>'; return; }
    container.innerHTML = reqs.reverse().map(r => `
        <div class="request-card">
            <div class="request-header">
                <span class="request-blood">${r.bloodGroup}</span>
                <span class="request-urgency ${r.urgency}">${r.urgency}</span>
            </div>
            <p><i class="fas fa-user"></i> Patient: ${r.patient || 'Not specified'}</p>
            <p><i class="fas fa-map-marker-alt"></i> ${r.city || 'Not specified'}</p>
            <p><i class="fas fa-hospital"></i> ${r.hospital || 'Not specified'}</p>
            <p><i class="fas fa-phone"></i> ${r.contact || 'Not specified'}</p>
            <p class="request-date">${new Date(r.date).toLocaleString()}</p>
        </div>
    `).join('');
}

// ==========================
// TAB INIT
// ==========================

function initLocationTabs() {
    const links = document.querySelectorAll('.nav-link');
    links.forEach(link => {
        link.addEventListener('click', () => {
            const tab = link.getAttribute('data-tab');
            if (tab === 'locations') { loadMyLocation(); loadSavedLocations(); populateLocationSelects(); }
            if (tab === 'medical-stores') { populateLocationSelects(); loadNearbyStores(); }
            if (tab === 'medicine-order') { populateLocationSelects(); loadOrders(); }
            if (tab === 'blood-request') { loadMyRequests(); }
        });
    });
}

initLocationTabs();
loadMyLocation();

// Expose globals
window.getLiveLocation = getLiveLocation;
window.getLiveLocationForStores = getLiveLocationForStores;
window.editMyLocation = editMyLocation;
window.addNewLocation = addNewLocation;
window.deleteSavedLocation = deleteSavedLocation;
window.loadNearbyStores = loadNearbyStores;
window.setStoreCategory = setStoreCategory;
window.selectStoreForOrder = selectStoreForOrder;
window.toggleCustomRecipient = toggleCustomRecipient;
window.placeMedicineOrder = placeMedicineOrder;
window.submitBloodRequest = submitBloodRequest;
window.contactDonor = contactDonor;
window.updateMapFrame = updateMapFrame;
window.updateOrderMapAndStores = updateOrderMapAndStores;
window.updateOrderMapFromInput = updateOrderMapFromInput;
window.findNearbyStoresForOrder = findNearbyStoresForOrder;
window.selectOrderStore = selectOrderStore;
