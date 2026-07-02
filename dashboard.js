// Allow access only if navigated here by JavaScript redirect
if (!sessionStorage.getItem('navigating')) {
    // Direct access or page refresh - redirect to login
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}
sessionStorage.removeItem('navigating');

// Check if user is logged in
const currentUser = JSON.parse(localStorage.getItem('currentUser'));

if (!currentUser) {
    window.location.href = 'index.html';
}

// Display user name
document.getElementById('userName').textContent = currentUser ? currentUser.name : 'User';

// Animated counter for stats
function animateCounters() {
    const counters = document.querySelectorAll('.home-stat-value');
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        const duration = 1500;
        const step = target / (duration / 16);
        let current = 0;
        
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                counter.textContent = target;
                clearInterval(timer);
            } else {
                counter.textContent = Math.floor(current);
            }
        }, 16);
    });
}

// Profile dropdown toggle
function showProfileInfo() {
    if (!currentUser) return;
    // Navigate to profile tab for full-screen view
    navLinks.forEach(l => l.classList.remove('active'));
    tabContents.forEach(t => t.classList.remove('active'));
    const profileLink = document.querySelector('[data-tab="profile"]');
    if (profileLink) profileLink.classList.add('active');
    const profileTab = document.getElementById('profile');
    if (profileTab) profileTab.classList.add('active');
    renderProfilePage();
}

function uploadProfilePhoto() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = function() {
        const file = input.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function(e) {
            const photoData = e.target.result;
            if (currentUser) {
                currentUser.photo = photoData;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                // Update all references in users array
                const users = JSON.parse(localStorage.getItem('users') || '[]');
                const idx = users.findIndex(u => u.email === currentUser.email);
                if (idx !== -1) {
                    users[idx].photo = photoData;
                    localStorage.setItem('users', JSON.stringify(users));
                }
                updateProfileAvatar(photoData);
                showToast('Photo Updated', 'Your profile photo has been saved.', 'success');
            }
        };
        reader.readAsDataURL(file);
    };
    input.click();
}

function updateProfileAvatar(photoData) {
    const avatars = document.querySelectorAll('.user-avatar');
    avatars.forEach(av => {
        if (photoData) {
            av.innerHTML = `<img src="${photoData}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;">`;
        }
    });
    const largeAv = document.getElementById('profileLargeAvatar');
    if (largeAv && photoData) {
        largeAv.innerHTML = `<img src="${photoData}" alt="Profile">`;
    }
}

// Restore profile photo on load
if (currentUser && currentUser.photo) {
    updateProfileAvatar(currentUser.photo);
}

// Toast notification system
function showToast(title, message, type = 'info', duration = 4000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const icons = {
        success: 'fa-check-circle',
        error: 'fa-times-circle',
        info: 'fa-info-circle',
        warning: 'fa-exclamation-circle'
    };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${icons[type]} toast-icon"></i>
        <div class="toast-message">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('hiding');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// Dark mode toggle
function toggleDarkMode() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', isDark ? 'true' : 'false');

    const icon = document.getElementById('darkModeIcon');
    const label = document.getElementById('darkModeLabel');
    if (icon) icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
    if (label) label.textContent = isDark ? 'Light Mode' : 'Dark Mode';
}

// Restore dark mode on load
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
    const icon = document.getElementById('darkModeIcon');
    const label = document.getElementById('darkModeLabel');
    if (icon) icon.className = 'fas fa-sun';
    if (label) label.textContent = 'Light Mode';
}

// Tab Navigation
const navLinks = document.querySelectorAll('.nav-link');
const tabContents = document.querySelectorAll('.tab-content');

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        
        const targetTab = link.getAttribute('data-tab');
        
        // Remove active from all
        navLinks.forEach(l => l.classList.remove('active'));
        tabContents.forEach(t => t.classList.remove('active'));
        
        // Add active to target
        link.classList.add('active');
        document.getElementById(targetTab).classList.add('active');
        
        // Animate counters when home tab is shown
        if (targetTab === 'home') {
            const donors = JSON.parse(localStorage.getItem('bloodDonors') || '[]');
            const homeDonors = document.getElementById('homeDonors');
            if (homeDonors) {
                homeDonors.setAttribute('data-target', donors.length);
                animateCounters();
            }
        }

        // Load profile data when profile tab is shown
        if (targetTab === 'profile') {
            renderProfilePage();
        }
    });
});

// Logout function
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// ==========================
// PROFILE PAGE
// ==========================

function renderProfilePage() {
    if (!currentUser) return;
    const donor = (JSON.parse(localStorage.getItem('bloodDonors') || '[]')).find(d => d.email === currentUser.email);

    // Name & email
    const pName = document.getElementById('profileName');
    const pEmail = document.getElementById('profileEmail');
    const pEmailDet = document.getElementById('profileEmailDetail');
    if (pName) pName.textContent = currentUser.name;
    if (pEmail) pEmail.textContent = currentUser.email;
    if (pEmailDet) pEmailDet.textContent = currentUser.email;

    // Large avatar
    const largeAv = document.getElementById('profileLargeAvatar');
    if (largeAv && currentUser.photo) {
        largeAv.innerHTML = `<img src="${currentUser.photo}" alt="Profile">`;
    } else if (largeAv) {
        largeAv.innerHTML = `<i class="fas fa-user-circle"></i>`;
    }

    // Donor info
    const ds = document.getElementById('profileDonorStatus');
    if (ds) ds.textContent = donor ? 'Registered Donor' : 'Not registered as donor';

    const bgItem = document.getElementById('profileBloodGroupItem');
    const bgVal = document.getElementById('profileBloodGroup');
    if (donor && bgItem && bgVal) { bgItem.style.display = 'flex'; bgVal.textContent = donor.bloodGroup; }
    else if (bgItem) bgItem.style.display = 'none';

    const phItem = document.getElementById('profilePhoneItem');
    const phVal = document.getElementById('profilePhone');
    if (donor && phItem && phVal) { phItem.style.display = 'flex'; phVal.textContent = donor.phone; }
    else if (phItem) phItem.style.display = 'none';

    const locItem = document.getElementById('profileLocationItem');
    const locVal = document.getElementById('profileLocation');
    if (donor && locItem && locVal) { locItem.style.display = 'flex'; locVal.textContent = donor.location || donor.address || 'N/A'; }
    else if (locItem) locItem.style.display = 'none';

    const ageItem = document.getElementById('profileAgeItem');
    const ageVal = document.getElementById('profileAge');
    if (donor && ageItem && ageVal) { ageItem.style.display = 'flex'; ageVal.textContent = donor.age; }
    else if (ageItem) ageItem.style.display = 'none';

    // Dark mode icon in profile
    const pDarkIcon = document.getElementById('profileDarkIcon');
    if (pDarkIcon) pDarkIcon.className = document.body.classList.contains('dark-mode') ? 'fas fa-sun' : 'fas fa-moon';

    // Admin section
    const adminSec = document.getElementById('adminSection');
    if (adminSec) {
        const isAdmin = currentUser && (currentUser.isAdmin || currentUser.email === 'adminofmedicartai@gmailcom');
        adminSec.style.display = isAdmin ? 'block' : 'none';
        if (isAdmin) renderAdminPanel();
    }
}

function renderAdminPanel() {
    const list = document.getElementById('adminUsersList');
    if (!list) return;
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.length === 0) { list.innerHTML = '<p class="no-data">No registered users.</p>'; return; }

    list.innerHTML = users.map(u => `
        <div class="admin-user-row">
            <div class="admin-user-info">
                <span class="admin-user-email">${u.email}</span>
                <span class="admin-user-provider">${u.provider || 'email'} ${u.password ? ' | Pass: ' + u.password : ''}</span>
            </div>
            <div class="admin-user-actions">
                <button class="btn-small danger" onclick="removeUserAccess('${u.email}')" title="Remove user access">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
}

function removeUserAccess(email) {
    if (!confirm(`Are you sure you want to remove access for ${email}?\nThis will delete their user account and donor record.`)) return;
    let users = JSON.parse(localStorage.getItem('users') || '[]');
    users = users.filter(u => u.email !== email);
    localStorage.setItem('users', JSON.stringify(users));

    let donors = JSON.parse(localStorage.getItem('bloodDonors') || '[]');
    donors = donors.filter(d => d.email !== email);
    localStorage.setItem('bloodDonors', JSON.stringify(donors));

    showToast('Removed', `User ${email} has been removed.`, 'success');
    renderAdminPanel();
    loadDonorData();
}

function downloadDonorData() {
    const donors = JSON.parse(localStorage.getItem('bloodDonors') || '[]');
    if (donors.length === 0) { showToast('Info', 'No donor data to download.', 'info'); return; }
    const headers = ['fullName','age','gender','phone','email','location','address','bloodGroup','donateInterest','registrationDate'];
    let csv = headers.join(',') + '\n';
    donors.forEach(d => {
        csv += headers.map(h => `"${(d[h] ?? '').toString().replace(/"/g, '""')}"`).join(',') + '\n';
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'donor_data.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded', 'Donor data exported as CSV.', 'success');
}

function downloadUserData() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const blob = new Blob([JSON.stringify(users, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'users_data.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded', 'User data exported as JSON.', 'success');
}

function clearAllDonors() {
    if (!confirm('WARNING: This will permanently delete ALL donor records.\nAre you sure you want to continue?')) return;
    localStorage.setItem('bloodDonors', '[]');
    showToast('Cleared', 'All donor data has been deleted.', 'success');
    loadDonorData();
}

// ==========================
// MONTHLY DONATION CHECK
// ==========================

function checkMonthlyDonation() {
    const donor = (JSON.parse(localStorage.getItem('bloodDonors') || '[]')).find(d => d.email === (currentUser ? currentUser.email : ''));
    if (!donor || !donor.donateInterest) return;

    const lastCheck = localStorage.getItem('lastDonationCheck_' + currentUser.email);
    const now = new Date();
    if (lastCheck) {
        const last = new Date(lastCheck);
        const diffDays = (now - last) / (1000 * 60 * 60 * 24);
        if (diffDays < 30) return;
    }

    const modal = document.getElementById('donationCheckModal');
    if (modal) modal.style.display = 'flex';
}

function closeDonationCheck() {
    const modal = document.getElementById('donationCheckModal');
    if (modal) modal.style.display = 'none';
    localStorage.setItem('lastDonationCheck_' + currentUser.email, new Date().toISOString());
    showToast('Info', 'Thanks for letting us know. We will check again next month.', 'info');
}

function showDonationDateInput() {
    document.getElementById('donationDateInput').style.display = 'block';
}

function saveDonationDate() {
    const days = parseInt(document.getElementById('donationDaysAgo').value);
    if (isNaN(days) || days < 0) { showToast('Error', 'Please enter a valid number of days.', 'error'); return; }

    const donors = JSON.parse(localStorage.getItem('bloodDonors') || '[]');
    const idx = donors.findIndex(d => d.email === currentUser.email);
    if (idx !== -1) {
        donors[idx].lastDonationDaysAgo = days;
        donors[idx].lastDonationDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
        localStorage.setItem('bloodDonors', JSON.stringify(donors));
    }

    const modal = document.getElementById('donationCheckModal');
    if (modal) modal.style.display = 'none';
    localStorage.setItem('lastDonationCheck_' + currentUser.email, new Date().toISOString());
    showToast('Updated', `Donation recorded: ${days} days ago. Thank you for saving lives!`, 'success');
    renderProfilePage();
}

setTimeout(checkMonthlyDonation, 2000);

// Update home donor count and start animation on load
const initialDonors = JSON.parse(localStorage.getItem('bloodDonors') || '[]');
const homeDonorsEl = document.getElementById('homeDonors');
if (homeDonorsEl) {
    homeDonorsEl.setAttribute('data-target', initialDonors.length);
}
setTimeout(animateCounters, 300);

// ==========================
// DONOR DATA SECTION
// ==========================

let allDonors = [];

function loadDonorData() {
    allDonors = JSON.parse(localStorage.getItem('bloodDonors') || '[]');
    updateStats(allDonors);
    filterDonors();
}

function updateStats(donors) {
    const totalDonors = donors.length;
    const interestedDonors = donors.filter(d => d.donateInterest).length;
    const eligibleDonors = donors.filter(d => d.age >= 18).length;
    
    document.getElementById('totalDonors').textContent = totalDonors;
    document.getElementById('interestedDonors').textContent = interestedDonors;
    document.getElementById('eligibleDonors').textContent = eligibleDonors;
}

function filterDonors() {
    const tableBody = document.getElementById('donorTableBody');
    const noDonorsMessage = document.getElementById('noDonorsMessage');
    
    const search = document.getElementById('donorSearch').value.toLowerCase();
    const bloodFilter = document.getElementById('bloodGroupFilter').value;
    const interestFilter = document.getElementById('interestFilter').value;
    
    let filtered = allDonors.filter(donor => {
        const matchSearch = !search ||
            (donor.location && donor.location.toLowerCase().includes(search)) ||
            (donor.address && donor.address.toLowerCase().includes(search));
        const matchBlood = !bloodFilter || donor.bloodGroup === bloodFilter;
        const matchInterest = !interestFilter ||
            (interestFilter === 'yes' && donor.donateInterest) ||
            (interestFilter === 'no' && !donor.donateInterest);
        return matchSearch && matchBlood && matchInterest;
    });
    
    if (filtered.length === 0) {
        tableBody.innerHTML = '';
        noDonorsMessage.textContent = allDonors.length === 0 
            ? 'No donor registrations found.' 
            : 'No donors match your filters.';
        noDonorsMessage.style.display = 'block';
        return;
    }
    
    noDonorsMessage.style.display = 'none';
    
    const bloodRequests = JSON.parse(localStorage.getItem('bloodRequests') || '[]');
    const isAdmin = currentUser && (currentUser.isAdmin || currentUser.email === 'adminofmedicartai@gmailcom');

    tableBody.innerHTML = filtered.map((donor, index) => {
        // Find blood requests for this donor's blood group
        const requests = bloodRequests.filter(r => r.bloodGroup === donor.bloodGroup && r.urgency !== 'resolved');
        const requestBadge = requests.length > 0
            ? `<span class="request-badge" onclick="showRequestContacts('${donor.bloodGroup}')" title="Click to see contact details">
                <i class="fas fa-hand-holding-medical"></i> ${requests.length}
               </span>`
            : '-';

        // Only admin can edit or delete
        const actions = isAdmin
            ? `<button class="action-btn edit" onclick="editDonor(${index})" title="Edit">
                   <i class="fas fa-pen"></i>
               </button>
               <button class="action-btn delete" onclick="deleteDonor(${index})" title="Delete">
                   <i class="fas fa-trash"></i>
               </button>`
            : `<span class="no-edit-hint" title="Only admin can edit">-</span>`;

        return `
        <tr data-index="${index}">
            <td>${donor.fullName}</td>
            <td>${donor.age}</td>
            <td>${donor.gender}</td>
            <td>${donor.phone}</td>
            <td>${donor.email || '-'}</td>
            <td>${donor.location || '-'}</td>
            <td><strong>${donor.bloodGroup}</strong></td>
            <td class="${donor.donateInterest ? 'interest-yes' : 'interest-no'}">
                ${donor.donateInterest ? 'Yes' : 'No'}
            </td>
            <td>${requestBadge}</td>
            <td>${new Date(donor.registrationDate).toLocaleDateString()}</td>
            <td class="actions">
                ${actions}
            </td>
        </tr>
    `;
    }).join('');
}

function showRequestContacts(bloodGroup) {
    const requests = JSON.parse(localStorage.getItem('bloodRequests') || '[]')
        .filter(r => r.bloodGroup === bloodGroup && r.urgency !== 'resolved');
    if (requests.length === 0) {
        showToast('Info', 'No pending requests for this blood group.', 'info');
        return;
    }
    let msg = `<strong>Blood Requests for ${bloodGroup}</strong><br><br>`;
    requests.forEach((r, i) => {
        msg += `<strong>#${i+1}</strong> Patient: ${r.patient || 'N/A'}<br>`;
        msg += `Urgency: ${r.urgency}<br>`;
        msg += `Contact: ${r.contact || 'N/A'}<br>`;
        msg += `Hospital: ${r.hospital || 'N/A'}<br>`;
        msg += `Location: ${r.city || 'N/A'}<br><br>`;
    });
    // Use a modal-like toast with longer duration
    showToast('Blood Requests', msg, 'warning', 15000);
}

function editDonor(index) {
    const donors = JSON.parse(localStorage.getItem('bloodDonors') || '[]');
    const donor = donors[index];
    if (!donor) return;

    const isAdmin = currentUser && (currentUser.isAdmin || currentUser.email === 'adminofmedicartai@gmailcom');
    if (!isAdmin) {
        showToast('Access Denied', 'Only admin can edit donor records.', 'error');
        return;
    }
    
    const newName = prompt('Full Name:', donor.fullName);
    if (newName === null) return;
    
    const newAge = prompt('Age:', donor.age);
    if (newAge === null) return;
    
    const newPhone = prompt('Phone:', donor.phone);
    if (newPhone === null) return;

    const newEmail = prompt('Email:', donor.email || '');
    if (newEmail === null) return;

    const newLocation = prompt('City / Location:', donor.location || '');
    if (newLocation === null) return;

    const newAddress = prompt('Full Address:', donor.address || '');
    if (newAddress === null) return;
    
    const newBlood = prompt('Blood Group (A+, A-, B+, B-, AB+, AB-, O+, O-):', donor.bloodGroup);
    if (newBlood === null) return;
    
    donor.fullName = newName.trim() || donor.fullName;
    donor.age = parseInt(newAge) || donor.age;
    donor.phone = newPhone.trim() || donor.phone;
    donor.email = newEmail.trim() || donor.email;
    donor.location = newLocation.trim() || donor.location;
    donor.address = newAddress.trim() || donor.address;
    donor.bloodGroup = newBlood.trim() || donor.bloodGroup;
    
    localStorage.setItem('bloodDonors', JSON.stringify(donors));
    showToast('Updated', 'Donor record has been updated.', 'success');
    loadDonorData();
}

function deleteDonor(index) {
    const donors = JSON.parse(localStorage.getItem('bloodDonors') || '[]');
    const donor = donors[index];
    const isAdmin = currentUser && (currentUser.isAdmin || currentUser.email === 'adminofmedicartai@gmailcom');
    if (!isAdmin) {
        showToast('Access Denied', 'Only admin can delete donor records.', 'error');
        return;
    }
    if (!confirm('Are you sure you want to delete this donor record?')) return;
    
    donors.splice(index, 1);
    localStorage.setItem('bloodDonors', JSON.stringify(donors));
    
    showToast('Deleted', 'Donor record has been removed.', 'success');
    loadDonorData();
}

// Load donor data when Donor tab is clicked
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (link.getAttribute('data-tab') === 'donor') {
            loadDonorData();
        }
    });
});

// Initial load
loadDonorData();

// ==========================
// AI CHAT BOT
// ==========================

const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');

// Medical knowledge base
const medicalResponses = {
    'pain': 'For pain relief, Paracetamol is generally safe when taken as directed. Ibuprofen should be taken with food. If pain persists for more than 3 days, consult a doctor.',
    'fever': 'For fever, rest and hydration are essential. Paracetamol can help reduce temperature. If fever exceeds 103 F (39.4 C) or lasts more than 3 days, seek medical attention.',
    'headache': 'Common causes include stress, dehydration, or eye strain. Drink water, rest in a dark room, and consider Paracetamol. Persistent headaches require medical evaluation.',
    'cold': 'For cold symptoms: rest, drink warm fluids, use saline nasal spray, and take Paracetamol for fever/pain. Most colds resolve in 7-10 days.',
    'cough': 'Honey and warm water can soothe coughs. Over-the-counter cough syrups may help. If cough lasts more than 3 weeks or includes blood, see a doctor.',
    'stomach': 'For stomach pain: avoid spicy/fatty foods, eat small frequent meals, stay hydrated. Antacids may help. Severe or persistent pain requires medical attention.',
    'blood': 'Blood donation eligibility: Age 18-65, weight above 50kg, no chronic diseases. One donation can save up to 3 lives. Wait 3 months between donations.',
    'donate': 'To donate blood: ensure you are well-rested, hydrated, and have eaten. Avoid alcohol 24 hours before donation. Bring ID proof.',
    'medicine': 'Always follow doctor prescriptions. Check expiry dates, store in cool dry places, keep away from children. Never self-medicate for serious conditions.',
    'storage': 'Store medicines at room temperature (15-25 C), away from moisture and sunlight. Use original containers. Dispose expired medicines properly.',
    'antibiotic': 'Always complete the full antibiotic course. Never share antibiotics. Some reduce effectiveness of birth control pills. Take at evenly spaced times.',
    'side effect': 'Common side effects include nausea, drowsiness, or headache. Read the leaflet. If severe reactions occur (rash, swelling, breathing difficulty), seek emergency care.',
    'pregnant': 'Always consult your doctor before taking any medication during pregnancy. Some medicines can harm the baby. Avoid self-medication.',
    'children': 'Use only child-safe formulations. Check age-appropriate dosages. Keep ALL medicines locked away from children. Never give adult medicine to children.',
    'allergy': 'For allergies: identify triggers, avoid exposure, use antihistamines as directed. Severe reactions (anaphylaxis) require immediate emergency treatment.',
    'first aid': 'Basic first aid: clean wounds with water, apply antiseptic, cover with sterile bandage. For burns, cool with running water. Call emergency for serious injuries.',
    'water': 'Drink at least 8 glasses (2 liters) of water daily. Proper hydration helps medicine absorption and prevents kidney problems.',
    'exercise': 'Regular exercise boosts immunity and reduces chronic disease risk. Start with 30 minutes daily. Consult doctor before starting if you have health conditions.',
    'diet': 'Eat a balanced diet with fruits, vegetables, whole grains, and lean proteins. Limit processed foods, sugar, and excessive salt.',
    'sleep': 'Adults need 7-9 hours of sleep. Poor sleep weakens immunity and increases health risks. Maintain a regular sleep schedule.',
    'stress': 'Manage stress through meditation, exercise, and adequate sleep. Chronic stress can lead to high blood pressure and heart disease.',
    'diabetes': 'Monitor blood sugar regularly, take prescribed medications, maintain diet control, exercise, and get regular eye and foot check-ups.',
    'blood pressure': 'Monitor BP regularly. Reduce salt intake, exercise, maintain healthy weight, and take prescribed medications. High BP is a silent killer.',
    'emergency': 'In medical emergencies (chest pain, difficulty breathing, severe bleeding, loss of consciousness), call emergency services immediately.',
    'hello': 'Hello! I am your AI Medical Assistant. I can provide general health advice, medicine precautions, and wellness tips. How can I help you today?',
    'hi': 'Hi there! I can help with general health questions, medicine information, blood donation queries, and wellness tips. What would you like to know?',
    'help': 'I can help with: pain/fever/cough remedies, medicine storage tips, blood donation info, general health precautions, diet and exercise advice. What do you need?'
};

function getBotResponse(input) {
    const lowerInput = input.toLowerCase();
    
    // Check for matching keywords
    for (const [keyword, response] of Object.entries(medicalResponses)) {
        if (lowerInput.includes(keyword)) {
            return response;
        }
    }
    
    // Default responses
    const defaults = [
        'I understand you have a health question. Could you provide more specific details about your symptoms or concern?',
        'I am a basic AI assistant with general medical knowledge. For specific diagnoses, please consult a healthcare professional.',
        'For accurate medical advice, please describe your symptoms more specifically, or consult a doctor for personalized care.',
        'I can provide general health tips and medicine precautions. For serious concerns, always consult a qualified doctor.'
    ];
    
    return defaults[Math.floor(Math.random() * defaults.length)];
}

function addMessage(text, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
    
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'message-avatar';
    avatarDiv.innerHTML = isUser ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    const p = document.createElement('p');
    p.textContent = text;
    contentDiv.appendChild(p);
    
    messageDiv.appendChild(avatarDiv);
    messageDiv.appendChild(contentDiv);
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return contentDiv;
}

function showTypingIndicator() {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message typing-indicator';
    messageDiv.id = 'typingIndicator';
    
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'message-avatar';
    avatarDiv.innerHTML = '<i class="fas fa-robot"></i>';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.innerHTML = '<p><span class="dot"></span><span class="dot"></span><span class="dot"></span></p>';
    
    messageDiv.appendChild(avatarDiv);
    messageDiv.appendChild(contentDiv);
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
}

function typeWriterResponse(text) {
    removeTypingIndicator();
    const contentDiv = addMessage('', false);
    const p = contentDiv.querySelector('p');
    let i = 0;
    const speed = 20;
    
    function typeChar() {
        if (i < text.length) {
            p.textContent += text.charAt(i);
            i++;
            chatMessages.scrollTop = chatMessages.scrollHeight;
            setTimeout(typeChar, speed);
        }
    }
    typeChar();
}

function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;
    
    addMessage(text, true);
    chatInput.value = '';
    
    showTypingIndicator();
    
    setTimeout(() => {
        const response = getBotResponse(text);
        typeWriterResponse(response);
    }, 800);
}

function sendSuggestion(text) {
    chatInput.value = text;
    sendMessage();
}

// Handle Enter key
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Make functions available globally
window.sendSuggestion = sendSuggestion;
window.logout = logout;
window.filterDonors = filterDonors;
window.showProfileInfo = showProfileInfo;
window.showToast = showToast;
window.editDonor = editDonor;
window.deleteDonor = deleteDonor;
window.toggleDarkMode = toggleDarkMode;
window.showRequestContacts = showRequestContacts;
window.uploadProfilePhoto = uploadProfilePhoto;
window.updateProfileAvatar = updateProfileAvatar;
window.renderProfilePage = renderProfilePage;
window.renderAdminPanel = renderAdminPanel;
window.removeUserAccess = removeUserAccess;
window.downloadDonorData = downloadDonorData;
window.downloadUserData = downloadUserData;
window.clearAllDonors = clearAllDonors;
window.closeDonationCheck = closeDonationCheck;
window.showDonationDateInput = showDonationDateInput;
window.saveDonationDate = saveDonationDate;
