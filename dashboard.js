// Dashboard JavaScript
class DashboardSystem {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        this.users = JSON.parse(localStorage.getItem('users') || '[]');
        this.shipments = JSON.parse(localStorage.getItem('allShipments') || '[]');
        this.init();
    }

    init() {
        // Check if user is logged in
        if (!this.currentUser) {
            window.location.href = 'login.html';
            return;
        }

        this.setupEventListeners();
        this.loadDashboardData();
        this.updateUserInterface();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.showSection(section);
                this.updateActiveNav(link);
            });
        });

        // Mobile menu
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const sidebar = document.querySelector('.sidebar');
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', () => {
                sidebar.classList.toggle('mobile-open');
            });
        }

        // Shipment form
        const shipmentForm = document.getElementById('shipmentForm');
        if (shipmentForm) {
            shipmentForm.addEventListener('submit', (e) => this.handleCreateShipment(e));
        }

        // Profile form (handled by auth system)
        // Tracking form
        document.addEventListener('click', (e) => {
            if (e.target.matches('[onclick*="trackPackageFromDashboard"]')) {
                e.preventDefault();
                this.trackPackageFromDashboard();
            }
        });
    }

    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });

        // Show selected section
        const section = document.getElementById(`${sectionName}-section`);
        if (section) {
            section.classList.add('active');
        }

        // Update page title
        const titles = {
            'dashboard': 'Dashboard',
            'create-shipment': 'Create Shipment',
            'my-shipments': 'My Shipments',
            'track-package': 'Track Package',
            'profile': 'Profile Settings'
        };
        document.getElementById('pageTitle').textContent = titles[sectionName] || 'Dashboard';
    }

    updateActiveNav(activeLink) {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        activeLink.classList.add('active');
    }

    async handleCreateShipment(e) {
        e.preventDefault();
        const form = e.target;
        const formData = new FormData(form);

        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="ri-loader-4-line" style="animation: spin 1s linear infinite;"></i> Creating Shipment...';
        submitBtn.disabled = true;

        // Generate tracking number
        const trackingNumber = this.generateTrackingNumber();

        // Calculate estimated delivery
        const serviceType = formData.get('serviceType');
        const estimatedDelivery = this.calculateDeliveryDate(serviceType);

        // Create shipment object
        const shipment = {
            trackingNumber,
            userId: this.currentUser.id,
            senderName: formData.get('senderName'),
            senderPhone: formData.get('senderPhone'),
            senderAddress: formData.get('senderAddress'),
            recipientName: formData.get('recipientName'),
            recipientPhone: formData.get('recipientPhone'),
            recipientAddress: formData.get('recipientAddress'),
            packageType: formData.get('packageType'),
            serviceType: formData.get('serviceType'),
            weight: parseFloat(formData.get('weight')),
            dimensions: formData.get('dimensions'),
            description: formData.get('description'),
            status: 'Processing',
            location: 'Origin Facility',
            expectedDelivery: estimatedDelivery,
            createdAt: new Date().toISOString(),
            cost: this.calculateShippingCost(formData.get('serviceType'), parseFloat(formData.get('weight')))
        };

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Save shipment
        this.shipments.push(shipment);
        localStorage.setItem('allShipments', JSON.stringify(this.shipments));

        // Update user's shipments
        this.currentUser.shipments = this.currentUser.shipments || [];
        this.currentUser.shipments.push(trackingNumber);
        
        // Update user in users array
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex !== -1) {
            this.users[userIndex] = this.currentUser;
            localStorage.setItem('users', JSON.stringify(this.users));
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        }

        // Show success message
        this.showSuccessModal(trackingNumber, shipment);

        // Reset form
        form.reset();
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;

        // Refresh dashboard data
        this.loadDashboardData();
    }

    generateTrackingNumber() {
        const prefix = ['GEL', 'EXP', 'LOG', 'SHP'][Math.floor(Math.random() * 4)];
        const number = Math.floor(Math.random() * 999999).toString().padStart(6, '0');
        return `${prefix}${number}`;
    }

    calculateDeliveryDate(serviceType) {
        const now = new Date();
        let daysToAdd;

        switch (serviceType) {
            case 'overnight':
                daysToAdd = 1;
                break;
            case 'express':
                daysToAdd = 2;
                break;
            case 'standard':
                daysToAdd = 5;
                break;
            case 'international':
                daysToAdd = 10;
                break;
            default:
                daysToAdd = 5;
        }

        const deliveryDate = new Date(now.getTime() + (daysToAdd * 24 * 60 * 60 * 1000));
        return deliveryDate.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    }

    calculateShippingCost(serviceType, weight) {
        const baseCosts = {
            'overnight': 45,
            'express': 25,
            'standard': 15,
            'international': 60
        };

        const baseCost = baseCosts[serviceType] || 15;
        const weightCost = Math.max(0, weight - 1) * 3; // $3 per kg after first kg
        
        return (baseCost + weightCost).toFixed(2);
    }

    showSuccessModal(trackingNumber, shipment) {
        // Create modal
        const modal = document.createElement('div');
        modal.innerHTML = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
            ">
                <div style="
                    background: white;
                    padding: 2rem;
                    border-radius: 12px;
                    max-width: 500px;
                    width: 90%;
                    text-align: center;
                    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
                ">
                    <div style="
                        width: 80px;
                        height: 80px;
                        background: linear-gradient(135deg, #10b981, #059669);
                        border-radius: 50%;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin: 0 auto 1.5rem;
                    ">
                        <i class="ri-checkbox-circle-line" style="color: white; font-size: 2.5rem;"></i>
                    </div>
                    <h2 style="color: #1e293b; margin-bottom: 1rem;">Shipment Created Successfully!</h2>
                    <p style="color: #64748b; margin-bottom: 1.5rem;">
                        Your shipment has been created and is now being processed. Here are your shipment details:
                    </p>
                    <div style="
                        background: #f8fafc;
                        padding: 1.5rem;
                        border-radius: 8px;
                        margin-bottom: 1.5rem;
                        text-align: left;
                    ">
                        <div style="margin-bottom: 0.75rem;">
                            <strong>Tracking Number:</strong> 
                            <span style="font-family: monospace; background: #e2e8f0; padding: 0.25rem 0.5rem; border-radius: 4px; margin-left: 0.5rem;">
                                ${trackingNumber}
                            </span>
                        </div>
                        <div style="margin-bottom: 0.75rem;">
                            <strong>Recipient:</strong> ${shipment.recipientName}
                        </div>
                        <div style="margin-bottom: 0.75rem;">
                            <strong>Service:</strong> ${this.getServiceDisplayName(shipment.serviceType)}
                        </div>
                        <div style="margin-bottom: 0.75rem;">
                            <strong>Expected Delivery:</strong> ${shipment.expectedDelivery}
                        </div>
                        <div>
                            <strong>Shipping Cost:</strong> $${shipment.cost}
                        </div>
                    </div>
                    <div style="display: flex; gap: 1rem; justify-content: center;">
                        <button onclick="this.closest('div').style.display='none'" style="
                            background: linear-gradient(135deg, #3b82f6, #1d4ed8);
                            color: white;
                            border: none;
                            padding: 0.75rem 1.5rem;
                            border-radius: 8px;
                            font-weight: 600;
                            cursor: pointer;
                        ">
                            <i class="ri-check-line"></i> Got it
                        </button>
                        <button onclick="document.getElementById('dashboardTrackingNumber').value='${trackingNumber}'; this.closest('div').style.display='none'; dashboardSystem.showSection('track-package'); dashboardSystem.updateActiveNav(document.querySelector('[data-section=\\'track-package\\']'));" style="
                            background: #f1f5f9;
                            color: #475569;
                            border: 1px solid #e2e8f0;
                            padding: 0.75rem 1.5rem;
                            border-radius: 8px;
                            font-weight: 600;
                            cursor: pointer;
                        ">
                            <i class="ri-search-line"></i> Track Now
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Auto close after 10 seconds
        setTimeout(() => {
            if (modal.parentNode) {
                modal.remove();
            }
        }, 10000);
    }

    getServiceDisplayName(serviceType) {
        const names = {
            'overnight': 'Overnight Delivery',
            'express': 'Express Delivery (1-2 days)',
            'standard': 'Standard Delivery (3-5 days)',
            'international': 'International Shipping'
        };
        return names[serviceType] || serviceType;
    }

    loadDashboardData() {
        // Get user's shipments
        const userShipments = this.getUserShipments();
        
        // Update stats
        this.updateStats(userShipments);
        
        // Update recent shipments
        this.updateRecentShipments(userShipments);
        
        // Update shipments table
        this.updateShipmentsTable(userShipments);
    }

    getUserShipments() {
        return this.shipments.filter(shipment => shipment.userId === this.currentUser.id);
    }

    updateStats(shipments) {
        const total = shipments.length;
        const inTransit = shipments.filter(s => ['Processing', 'In Transit', 'Out for Delivery'].includes(s.status)).length;
        const delivered = shipments.filter(s => s.status === 'Delivered').length;
        const totalSpent = shipments.reduce((sum, s) => sum + parseFloat(s.cost || 0), 0);

        document.getElementById('totalShipments').textContent = total;
        document.getElementById('pendingShipments').textContent = inTransit;
        document.getElementById('deliveredShipments').textContent = delivered;
        document.getElementById('totalSpent').textContent = `$${totalSpent.toFixed(2)}`;
    }

    updateRecentShipments(shipments) {
        const recentShipments = shipments
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);

        const container = document.getElementById('recentShipmentsList');
        
        if (recentShipments.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: #64748b;">
                    <i class="ri-inbox-line" style="font-size: 3rem; margin-bottom: 1rem; display: block;"></i>
                    No shipments yet. <a href="#" onclick="dashboardSystem.showSection('create-shipment'); dashboardSystem.updateActiveNav(document.querySelector('[data-section=\\'create-shipment\\']'));">Create your first shipment</a>
                </div>
            `;
            return;
        }

        container.innerHTML = recentShipments.map(shipment => `
            <div class="shipment-item">
                <div class="shipment-info">
                    <div class="shipment-icon">
                        <i class="ri-truck-line"></i>
                    </div>
                    <div class="shipment-details">
                        <h4>${shipment.trackingNumber}</h4>
                        <p>To: ${shipment.recipientName} • ${shipment.status}</p>
                    </div>
                </div>
                <div class="shipment-actions">
                    <span class="status-badge status-${shipment.status.toLowerCase().replace(' ', '')}">${shipment.status}</span>
                </div>
            </div>
        `).join('');
    }

    updateShipmentsTable(shipments) {
        const tbody = document.getElementById('shipmentsTableBody');
        
        if (shipments.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 2rem; color: #64748b;">
                        No shipments found. <a href="#" onclick="dashboardSystem.showSection('create-shipment'); dashboardSystem.updateActiveNav(document.querySelector('[data-section=\\'create-shipment\\']'));">Create your first shipment</a>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = shipments
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .map(shipment => `
                <tr>
                    <td>
                        <span style="font-family: monospace; font-weight: 600;">${shipment.trackingNumber}</span>
                    </td>
                    <td>${shipment.recipientName}</td>
                    <td>${this.getServiceDisplayName(shipment.serviceType)}</td>
                    <td>
                        <span class="status-badge status-${shipment.status.toLowerCase().replace(' ', '')}">${shipment.status}</span>
                    </td>
                    <td>${new Date(shipment.createdAt).toLocaleDateString()}</td>
                    <td>
                        <button onclick="dashboardSystem.trackSpecificPackage('${shipment.trackingNumber}')" style="
                            background: none;
                            border: 1px solid #e2e8f0;
                            color: #64748b;
                            padding: 0.25rem 0.75rem;
                            border-radius: 4px;
                            cursor: pointer;
                            font-size: 0.85rem;
                        ">
                            <i class="ri-search-line"></i> Track
                        </button>
                    </td>
                </tr>
            `).join('');
    }

    trackSpecificPackage(trackingNumber) {
        document.getElementById('dashboardTrackingNumber').value = trackingNumber;
        this.showSection('track-package');
        this.updateActiveNav(document.querySelector('[data-section="track-package"]'));
        this.trackPackageFromDashboard();
    }

    trackPackageFromDashboard() {
        const trackingNumber = document.getElementById('dashboardTrackingNumber').value.trim().toUpperCase();
        const resultContainer = document.getElementById('dashboardTrackingResult');
        
        if (!trackingNumber) {
            resultContainer.innerHTML = '<div class="message error">Please enter a tracking number.</div>';
            return;
        }

        // Show loading
        resultContainer.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px; padding: 1rem;">
                <i class="ri-loader-4-line" style="animation: spin 1s linear infinite;"></i>
                <span>Searching for your package...</span>
            </div>
        `;

        // Check user's shipments first
        const userShipment = this.shipments.find(s => s.trackingNumber === trackingNumber && s.userId === this.currentUser.id);
        
        // Also check the mock shipments from the tracker
        const mockShipments = {
            "ABC123": {
                status: "In Transit",
                location: "Chicago Distribution Center",
                expectedDelivery: "July 18, 2025",
                details: "Your package is on its way to the destination facility and will arrive within 2-3 business days."
            },
            "XYZ789": {
                status: "Delivered",
                location: "Customer's Address",
                expectedDelivery: "July 12, 2025",
                details: "Package delivered successfully and signed by recipient. Thank you for choosing Global xpress."
            },
            "LMN456": {
                status: "Processing",
                location: "Origin Facility - New York",
                expectedDelivery: "July 20, 2025",
                details: "Shipping label created and package is being prepared for pickup. Expected departure within 24 hours."
            }
        };

        setTimeout(() => {
            if (userShipment) {
                this.showTrackingResult(userShipment, true);
            } else if (mockShipments[trackingNumber]) {
                this.showTrackingResult(mockShipments[trackingNumber], false);
            } else {
                resultContainer.innerHTML = `
                    <div class="message error">
                        <i class="ri-error-warning-line"></i>
                        Tracking number not found. Please check your tracking number and try again.
                    </div>
                `;
            }
        }, 1000);
    }

    showTrackingResult(shipment, isUserShipment) {
        const resultContainer = document.getElementById('dashboardTrackingResult');
        const statusColor = this.getStatusColor(shipment.status);
        
        resultContainer.innerHTML = `
            <div style="
                background: white;
                padding: 2rem;
                border-radius: 12px;
                box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
            ">
                <div style="text-align: center; margin-bottom: 2rem;">
                    <i class="ri-truck-line" style="font-size: 3rem; color: ${statusColor}; margin-bottom: 1rem;"></i>
                    <h3 style="color: ${statusColor}; margin-bottom: 0.5rem;">${shipment.status}</h3>
                    <p style="color: #64748b;">
                        ${shipment.details || `Your package is currently ${shipment.status.toLowerCase()}.`}
                    </p>
                </div>
                <div style="
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 1rem;
                    margin-top: 1.5rem;
                ">
                    <div style="text-align: center; padding: 1rem; background: #f8fafc; border-radius: 8px;">
                        <strong style="display: block; color: #1e293b; margin-bottom: 0.5rem;">Current Location</strong>
                        <span style="color: #64748b;">${shipment.location}</span>
                    </div>
                    <div style="text-align: center; padding: 1rem; background: #f8fafc; border-radius: 8px;">
                        <strong style="display: block; color: #1e293b; margin-bottom: 0.5rem;">Expected Delivery</strong>
                        <span style="color: #64748b;">${shipment.expectedDelivery}</span>
                    </div>
                    ${isUserShipment ? `
                        <div style="text-align: center; padding: 1rem; background: #f8fafc; border-radius: 8px;">
                            <strong style="display: block; color: #1e293b; margin-bottom: 0.5rem;">Recipient</strong>
                            <span style="color: #64748b;">${shipment.recipientName}</span>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    getStatusColor(status) {
        const colors = {
            'Processing': '#f59e0b',
            'In Transit': '#3b82f6',
            'Out for Delivery': '#8b5cf6',
            'Delivered': '#10b981',
            'Customs Clearance': '#f59e0b',
            'Cancelled': '#ef4444'
        };
        return colors[status] || '#64748b';
    }

    updateUserInterface() {
        // Update user name
        const userNameElement = document.getElementById('userName');
        if (userNameElement && this.currentUser) {
            userNameElement.textContent = `${this.currentUser.firstName} ${this.currentUser.lastName}`;
        }

        // Pre-fill sender information in create shipment form
        if (this.currentUser) {
            const senderNameField = document.getElementById('senderName');
            const senderPhoneField = document.getElementById('senderPhone');
            
            if (senderNameField && !senderNameField.value) {
                senderNameField.value = `${this.currentUser.firstName} ${this.currentUser.lastName}`;
            }
            if (senderPhoneField && !senderPhoneField.value) {
                senderPhoneField.value = this.currentUser.phone || '';
            }
        }
    }
}

// Initialize dashboard system
let dashboardSystem;
document.addEventListener('DOMContentLoaded', () => {
    dashboardSystem = new DashboardSystem();
});

// Make functions globally accessible
function logout() {
    if (dashboardSystem) {
        dashboardSystem.currentUser = null;
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}

function trackPackageFromDashboard() {
    if (dashboardSystem) {
        dashboardSystem.trackPackageFromDashboard();
    }
}
