// Authentication JavaScript
class AuthSystem {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('users') || '[]');
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        this.init();
    }

    init() {
        // Check if user is already logged in and redirect appropriately
        if (this.currentUser && window.location.pathname.includes('login.html')) {
            window.location.href = 'dashboard.html';
        }
        
        this.setupEventListeners();
        this.populateFormFields();
    }

    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Register form
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // Profile form
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => this.handleProfileUpdate(e));
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        const form = e.target;
        const formData = new FormData(form);
        
        const email = formData.get('email').toLowerCase().trim();
        const password = formData.get('password');
        
        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="ri-loader-4-line" style="animation: spin 1s linear infinite;"></i> Signing In...';
        submitBtn.disabled = true;
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Find user
        const user = this.users.find(u => u.email === email && u.password === password);
        
        if (user) {
            // Login successful
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            
            this.showMessage('Login successful! Redirecting to dashboard...', 'success');
            
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            // Login failed
            this.showMessage('Invalid email or password. Please try again.', 'error');
            
            // Restore button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        const form = e.target;
        const formData = new FormData(form);
        
        const firstName = formData.get('firstName').trim();
        const lastName = formData.get('lastName').trim();
        const email = formData.get('email').toLowerCase().trim();
        const phone = formData.get('phone').trim();
        const company = formData.get('company').trim();
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');
        
        // Validation
        if (password !== confirmPassword) {
            this.showMessage('Passwords do not match.', 'error');
            return;
        }
        
        if (password.length < 6) {
            this.showMessage('Password must be at least 6 characters long.', 'error');
            return;
        }
        
        // Check if user already exists
        if (this.users.find(u => u.email === email)) {
            this.showMessage('An account with this email already exists.', 'error');
            return;
        }
        
        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="ri-loader-4-line" style="animation: spin 1s linear infinite;"></i> Creating Account...';
        submitBtn.disabled = true;
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Create new user
        const newUser = {
            id: Date.now().toString(),
            firstName,
            lastName,
            email,
            phone,
            company,
            password,
            createdAt: new Date().toISOString(),
            shipments: []
        };
        
        this.users.push(newUser);
        localStorage.setItem('users', JSON.stringify(this.users));
        
        // Auto login
        this.currentUser = newUser;
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        
        this.showMessage('Account created successfully! Redirecting to dashboard...', 'success');
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 2000);
    }

    handleProfileUpdate(e) {
        e.preventDefault();
        const form = e.target;
        const formData = new FormData(form);
        
        if (!this.currentUser) {
            this.showMessage('Please log in to update your profile.', 'error');
            return;
        }
        
        // Update user data
        this.currentUser.firstName = formData.get('firstName').trim();
        this.currentUser.lastName = formData.get('lastName').trim();
        this.currentUser.email = formData.get('email').toLowerCase().trim();
        this.currentUser.phone = formData.get('phone').trim();
        this.currentUser.company = formData.get('company').trim();
        
        // Update in users array
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex !== -1) {
            this.users[userIndex] = this.currentUser;
            localStorage.setItem('users', JSON.stringify(this.users));
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            
            this.showMessage('Profile updated successfully!', 'success');
        } else {
            this.showMessage('Error updating profile. Please try again.', 'error');
        }
    }

    populateFormFields() {
        // Populate profile form if user is logged in
        if (this.currentUser && window.location.pathname.includes('dashboard.html')) {
            const profileForm = document.getElementById('profileForm');
            if (profileForm) {
                document.getElementById('profileFirstName').value = this.currentUser.firstName || '';
                document.getElementById('profileLastName').value = this.currentUser.lastName || '';
                document.getElementById('profileEmail').value = this.currentUser.email || '';
                document.getElementById('profilePhone').value = this.currentUser.phone || '';
                document.getElementById('profileCompany').value = this.currentUser.company || '';
            }
            
            // Update user name in header
            const userNameElement = document.getElementById('userName');
            if (userNameElement) {
                userNameElement.textContent = `${this.currentUser.firstName} ${this.currentUser.lastName}`;
            }
        }
    }

    showMessage(text, type) {
        // Remove existing messages
        const existingMessages = document.querySelectorAll('.message');
        existingMessages.forEach(msg => msg.remove());
        
        // Create new message
        const message = document.createElement('div');
        message.className = `message ${type}`;
        message.innerHTML = `
            <i class="ri-${type === 'success' ? 'checkbox-circle-line' : 'error-warning-line'}"></i>
            ${text}
        `;
        
        // Insert message at top of form
        const form = document.querySelector('.auth-form, .profile-form');
        if (form) {
            form.insertBefore(message, form.firstChild);
            
            // Auto remove after 5 seconds
            setTimeout(() => {
                message.remove();
            }, 5000);
        }
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }

    getCurrentUser() {
        return this.currentUser;
    }

    isLoggedIn() {
        return !!this.currentUser;
    }
}

// Password toggle functionality
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const button = input.parentElement.querySelector('.toggle-password i');
    
    if (input.type === 'password') {
        input.type = 'text';
        button.className = 'ri-eye-off-line';
    } else {
        input.type = 'password';
        button.className = 'ri-eye-line';
    }
}

// Initialize auth system
let authSystem;
document.addEventListener('DOMContentLoaded', () => {
    authSystem = new AuthSystem();
});

// Make logout function globally accessible
function logout() {
    if (authSystem) {
        authSystem.logout();
    }
}
