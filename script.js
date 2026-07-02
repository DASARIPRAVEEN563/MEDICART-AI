// Splash Screen
const splashScreen = document.getElementById('splashScreen');
const splashHeart = document.getElementById('splashHeart');
const container = document.getElementById('container');

function showLoginPage() {
	splashScreen.classList.add('hidden');
	container.style.display = 'block';
	setTimeout(() => {
		splashScreen.style.display = 'none';
	}, 600);
}

if (splashScreen) {
	splashHeart.addEventListener('click', showLoginPage);
	splashScreen.addEventListener('click', (e) => {
		if (e.target === splashScreen || e.target.closest('.splash-content')) {
			showLoginPage();
		}
	});
}

const signUpButton = document.getElementById('signUp');
const signInButton = document.getElementById('signIn');

// Social Modal Elements
const socialModal = document.getElementById('socialModal');
const closeModal = document.querySelector('#socialModal .close');
const socialLoginForm = document.getElementById('socialLoginForm');
const modalTitle = document.getElementById('modalTitle');
let currentSocialProvider = '';

// Forget Password Modal Elements
const forgetPasswordModal = document.getElementById('forgetPasswordModal');
const closeForgetModal = document.getElementById('closeForgetModal');
const forgotPasswordLink = document.getElementById('forgotPasswordLink');
const verifyEmailForm = document.getElementById('verifyEmailForm');
const verifyAnswerForm = document.getElementById('verifyAnswerForm');
const resetPasswordForm = document.getElementById('resetPasswordForm');

let resetTargetUser = null;

signUpButton.addEventListener('click', () => {
	container.classList.add("right-panel-active");
});

signInButton.addEventListener('click', () => {
	container.classList.remove("right-panel-active");
});

// Handle social media button clicks
document.querySelectorAll('.social-container a').forEach(link => {
	link.addEventListener('click', (e) => {
		e.preventDefault();
		const icon = link.querySelector('i');
		
		if (icon.classList.contains('fa-facebook-f')) {
			currentSocialProvider = 'facebook';
			modalTitle.textContent = 'Continue with Facebook';
		} else if (icon.classList.contains('fa-google-plus-g')) {
			currentSocialProvider = 'google';
			modalTitle.textContent = 'Continue with Google';
		} else if (icon.classList.contains('fa-linkedin-in')) {
			currentSocialProvider = 'linkedin';
			modalTitle.textContent = 'Continue with LinkedIn';
		}
		
		socialModal.style.display = 'block';
	});
});

// Close social modal
closeModal.addEventListener('click', () => {
	socialModal.style.display = 'none';
	socialLoginForm.reset();
});

// Close social modal when clicking outside
window.addEventListener('click', (e) => {
	if (e.target === socialModal) {
		socialModal.style.display = 'none';
		socialLoginForm.reset();
	}
});

// Handle social login form submission
socialLoginForm.addEventListener('submit', (e) => {
	e.preventDefault();
	
	const name = document.getElementById('socialName').value.trim();
	const email = document.getElementById('socialEmail').value.trim();
	
	// Get existing users from localStorage
	const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
	
	// Check if email already exists
	const existingUser = existingUsers.find(user => user.email === email);
	
	if (existingUser) {
		// User already exists, sign them in
		localStorage.setItem('currentUser', JSON.stringify(existingUser));
		alert(`Welcome back, ${existingUser.name}!`);
		socialModal.style.display = 'none';
		socialLoginForm.reset();
		sessionStorage.setItem('navigating', 'true');
		
		// Check if user already registered as donor
		const existingDonors = JSON.parse(localStorage.getItem('bloodDonors') || '[]');
		const alreadyDonor = existingDonors.find(d => d.email === existingUser.email);
		if (alreadyDonor) {
			window.location.href = 'dashboard.html';
		} else {
			window.location.href = 'blood-donor.html';
		}
	} else {
		// Create new user with social login
		const newUser = {
			name: name,
			email: email,
			password: '', // No password for social login
			provider: currentSocialProvider,
			createdAt: new Date().toISOString()
		};
		
		existingUsers.push(newUser);
		localStorage.setItem('users', JSON.stringify(existingUsers));
		localStorage.setItem('currentUser', JSON.stringify(newUser));
		
		alert(`Account created successfully with ${currentSocialProvider.charAt(0).toUpperCase() + currentSocialProvider.slice(1)}!`);
		socialModal.style.display = 'none';
		socialLoginForm.reset();
		sessionStorage.setItem('navigating', 'true');
		window.location.href = 'blood-donor.html';
	}
});

// Handle sign-up form submission
const signUpForm = document.querySelector('.sign-up-container form');
signUpForm.addEventListener('submit', (e) => {
	e.preventDefault();
	
	const name = document.getElementById('signupName').value.trim();
	const email = document.getElementById('signupEmail').value.trim();
	const password = document.getElementById('signupPassword').value;
	const securityQuestion = document.getElementById('securityQuestion').value;
	const securityAnswer = document.getElementById('securityAnswer').value.trim().toLowerCase();
	
	// Validate security question
	if (!securityQuestion) {
		alert('Please select a security question.');
		return;
	}
	
	if (!securityAnswer) {
		alert('Please provide an answer to your security question.');
		return;
	}
	
	// Get existing users from localStorage
	const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
	
	// Check if email already exists
	const emailExists = existingUsers.some(user => user.email === email);
	
	if (emailExists) {
		alert('This email is already registered. Please sign in instead.');
		return;
	}
	
	// Store new user with security question
	const newUser = {
		name: name,
		email: email,
		password: password,
		provider: 'email',
		securityQuestion: securityQuestion,
		securityAnswer: securityAnswer,
		createdAt: new Date().toISOString()
	};
	
	existingUsers.push(newUser);
	localStorage.setItem('users', JSON.stringify(existingUsers));
	
	// Reset form
	signUpForm.reset();
	
	alert('Account created successfully! Please sign in with your credentials.');
	
	// Switch to sign-in view
	container.classList.remove("right-panel-active");
});

// Handle sign-in form submission
const signInForm = document.querySelector('.sign-in-container form');
signInForm.addEventListener('submit', (e) => {
	e.preventDefault();
	
	const email = document.getElementById('signinEmail').value.trim();
	const password = document.getElementById('signinPassword').value;
	
	// Get existing users from localStorage
	const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
	
	// Find user with matching email and password
	const user = existingUsers.find(u => u.email === email && u.password === password);
	
	if (user) {
		// Store current user session
		localStorage.setItem('currentUser', JSON.stringify(user));
		
		// Check if user already registered as donor
		const existingDonors = JSON.parse(localStorage.getItem('bloodDonors') || '[]');
		const alreadyDonor = existingDonors.find(d => d.email === user.email);
		
		// Redirect to blood donor page after successful sign-in
		sessionStorage.setItem('navigating', 'true');
		if (alreadyDonor) {
			window.location.href = 'dashboard.html';
		} else {
			window.location.href = 'blood-donor.html';
		}
	} else {
		alert('Invalid email or password. Please check your credentials or sign up for a new account.');
	}
});

// ==========================
// FORGET PASSWORD LOGIC
// ==========================

// Open forget password modal
forgotPasswordLink.addEventListener('click', (e) => {
	e.preventDefault();
	forgetPasswordModal.style.display = 'block';
	resetForgetPasswordModal();
});

// Close forget password modal
closeForgetModal.addEventListener('click', () => {
	forgetPasswordModal.style.display = 'none';
	resetForgetPasswordModal();
});

// Close forget password modal when clicking outside
window.addEventListener('click', (e) => {
	if (e.target === forgetPasswordModal) {
		forgetPasswordModal.style.display = 'none';
		resetForgetPasswordModal();
	}
});

// Reset modal to initial state
function resetForgetPasswordModal() {
	document.getElementById('step1').style.display = 'block';
	document.getElementById('step2').style.display = 'none';
	document.getElementById('step3').style.display = 'none';
	document.getElementById('resetSubtitle').textContent = 'Enter your email to verify your account';
	verifyEmailForm.reset();
	verifyAnswerForm.reset();
	resetPasswordForm.reset();
	resetTargetUser = null;
}

// Step 1: Verify email exists
verifyEmailForm.addEventListener('submit', (e) => {
	e.preventDefault();
	
	const email = document.getElementById('resetEmail').value.trim();
	
	// Get existing users from localStorage
	const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
	
	// Find user by email (handles both old and new users)
	const user = existingUsers.find(u => u.email === email && (!u.provider || u.provider === 'email'));
	
	if (!user) {
		alert('Email not found!\n\nThis email is not registered in our system. Please check your email address or sign up for a new account.');
		return;
	}
	
	if (!user.securityQuestion) {
		alert('This account does not have a security question set. Please contact support.');
		return;
	}
	
	resetTargetUser = user;
	
	// Get question text from the select options
	const questionSelect = document.getElementById('securityQuestion');
	const questionText = questionSelect.querySelector(`option[value="${user.securityQuestion}"]`).textContent;
	
	// Show security question
	document.getElementById('displayQuestion').textContent = questionText;
	
	// Switch to step 2
	document.getElementById('step1').style.display = 'none';
	document.getElementById('step2').style.display = 'block';
	document.getElementById('resetSubtitle').textContent = 'Answer your security question to verify your identity';
});

// Step 2: Verify security answer
verifyAnswerForm.addEventListener('submit', (e) => {
	e.preventDefault();
	
	const answer = document.getElementById('resetAnswer').value.trim().toLowerCase();
	
	if (!resetTargetUser) {
		alert('Session expired. Please start again.');
		resetForgetPasswordModal();
		return;
	}
	
	// Validate security answer
	if (answer === resetTargetUser.securityAnswer) {
		// Correct answer - proceed to reset password
		document.getElementById('step2').style.display = 'none';
		document.getElementById('step3').style.display = 'block';
		document.getElementById('resetSubtitle').textContent = 'Create a new password for your account';
	} else {
		alert('Incorrect answer. Please try again.');
		document.getElementById('resetAnswer').value = '';
	}
});

// Step 3: Reset password
resetPasswordForm.addEventListener('submit', (e) => {
	e.preventDefault();
	
	const newPassword = document.getElementById('newPassword').value;
	const confirmNewPassword = document.getElementById('confirmNewPassword').value;
	
	if (newPassword !== confirmNewPassword) {
		alert('Passwords do not match. Please try again.');
		return;
	}
	
	if (newPassword.length < 4) {
		alert('Password must be at least 4 characters long.');
		return;
	}
	
	// Get existing users
	const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
	
	// Find user index
	const userIndex = existingUsers.findIndex(u => u.email === resetTargetUser.email);
	
	if (userIndex === -1) {
		alert('User not found. Please try again.');
		return;
	}
	
	// Delete old password and store new password
	existingUsers[userIndex].password = newPassword;
	
	// Update localStorage
	localStorage.setItem('users', JSON.stringify(existingUsers));
	
	alert('Password reset successful! You can now sign in with your new password.');
	
	// Close modal
	forgetPasswordModal.style.display = 'none';
	resetForgetPasswordModal();
});