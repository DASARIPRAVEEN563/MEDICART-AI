// Allow access only if navigated here by JavaScript redirect
if (!sessionStorage.getItem('navigating')) {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}
sessionStorage.removeItem('navigating');

const donorForm = document.getElementById('donorForm');
const ageInput = document.getElementById('age');
const donateInterestCheckbox = document.getElementById('donateInterest');
const ageError = document.getElementById('ageError');
const donateError = document.getElementById('donateError');

// Check if user is logged in
const currentUser = JSON.parse(localStorage.getItem('currentUser'));

if (currentUser) {
	// Pre-fill user name and email from signup
	document.getElementById('fullName').value = currentUser.name;
	document.getElementById('donorEmail').value = currentUser.email;

	// Skip donor form if this user already registered as donor
	const existingDonors = JSON.parse(localStorage.getItem('bloodDonors') || '[]');
	const alreadyDonor = existingDonors.find(d => d.email === currentUser.email);
	if (alreadyDonor) {
		sessionStorage.setItem('navigating', 'true');
		window.location.href = 'dashboard.html';
	}
} else {
	// Redirect to login if not authenticated
	window.location.href = 'index.html';
}

// Disable donation checkbox initially
donateInterestCheckbox.disabled = true;

// Age validation and checkbox enable/disable
ageInput.addEventListener('input', function() {
    const age = parseInt(this.value);
    
    if (age >= 18) {
        donateInterestCheckbox.disabled = false;
        ageError.textContent = '';
    } else if (this.value && age < 18) {
        donateInterestCheckbox.disabled = true;
        donateInterestCheckbox.checked = false;
        ageError.textContent = 'You must be 18 or older to donate blood';
    } else {
        donateInterestCheckbox.disabled = true;
        donateInterestCheckbox.checked = false;
        ageError.textContent = '';
    }
});

// Form submission
donorForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Get form values
    const fullName = document.getElementById('fullName').value.trim();
    const age = parseInt(ageInput.value);
    const gender = document.getElementById('gender').value;
    const phone = document.getElementById('phone').value.trim();
    const location = document.getElementById('location').value.trim();
    const address = document.getElementById('address').value.trim();
    const bloodGroup = document.getElementById('bloodGroup').value;
    const donateInterest = donateInterestCheckbox.checked;
    const email = document.getElementById('donorEmail').value.trim() || (currentUser ? currentUser.email : '');
    
    // Validation
    let isValid = true;
    
    // Reset error messages
    ageError.textContent = '';
    donateError.textContent = '';
    
    // Validate age
    if (age < 18) {
        ageError.textContent = 'You must be 18 or older to donate blood';
        isValid = false;
    }
    
    // Validate phone number (10 digits)
    if (phone.length !== 10 || !/^\d+$/.test(phone)) {
        alert('Please enter a valid 10-digit phone number');
        isValid = false;
    }
    
    // Validate donation interest
    if (donateInterest && age < 18) {
        donateError.textContent = 'You must be 18 or older to donate blood';
        donateInterestCheckbox.checked = false;
        isValid = false;
    }
    
    if (isValid) {
        // Create donor object
        const donorData = {
            fullName: fullName,
            age: age,
            gender: gender,
            phone: phone,
            email: email,
            location: location,
            address: address,
            bloodGroup: bloodGroup,
            donateInterest: donateInterest,
            registrationDate: new Date().toISOString()
        };
        
        // Store in localStorage (for demo purposes)
        const existingDonors = JSON.parse(localStorage.getItem('bloodDonors') || '[]');
        existingDonors.push(donorData);
        localStorage.setItem('bloodDonors', JSON.stringify(existingDonors));
        
        // Show success message
        let message = `Registration Successful!\n\n`;
        message += `Name: ${fullName}\n`;
        message += `Age: ${age}\n`;
        message += `Gender: ${gender}\n`;
        message += `Phone: ${phone}\n`;
        message += `Email: ${email}\n`;
        message += `Location: ${location}\n`;
        message += `Blood Group: ${bloodGroup}\n`;
        message += `Interested in Donation: ${donateInterest ? 'Yes' : 'No'}\n`;
        
        if (donateInterest && age >= 18) {
            message += `\nThank you for your interest in donating blood!`;
        }
        
        alert(message);
        
        // Set navigation flag before redirect
        sessionStorage.setItem('navigating', 'true');
        
        // Redirect to dashboard
        window.location.href = 'dashboard.html';
    }
});

// Phone number formatting
document.getElementById('phone').addEventListener('input', function(e) {
    this.value = this.value.replace(/\D/g, '').slice(0, 10);
});

// Navigate back to login page
function goBack() {
    window.location.href = 'index.html';
}
