// Mock shipment data with more detailed information
const shipments = {
    "ABC123": {
        status: "In Transit",
        location: "Chicago Distribution Center",
        expectedDelivery: "July 18, 2025",
        details: "Your package is on its way to the destination facility and will arrive within 2-3 business days.",
        icon: "ri-truck-line"
    },    "XYZ789": {
        status: "Delivered",
        location: "Customer's Address",
        expectedDelivery: "July 12, 2025",
        details: "Package delivered successfully and signed by recipient. Thank you for choosing Global xpress.",
        icon: "ri-checkbox-circle-line"
    },
    "LMN456": {
        status: "Processing",
        location: "Origin Facility - New York",
        expectedDelivery: "July 20, 2025",
        details: "Shipping label created and package is being prepared for pickup. Expected departure within 24 hours.",
        icon: "ri-time-line"
    },
    "DEF321": {
        status: "Out for Delivery",
        location: "Local Delivery Vehicle",
        expectedDelivery: "Today by 6:00 PM",
        details: "Package is out for delivery with our local courier and will arrive today during business hours.",
        icon: "ri-truck-line"
    },
    "GHI654": {
        status: "Customs Clearance",
        location: "International Customs Office",
        expectedDelivery: "July 22, 2025",
        details: "Package is undergoing customs inspection. Additional documentation may be required for clearance.",
        icon: "ri-error-warning-line"
    }
};

function trackShipment() {
    const trackingNumber = document.getElementById("trackingNumber").value.trim().toUpperCase();
    const resultContainer = document.getElementById("result");
    
    // Clear previous results
    resultContainer.innerHTML = "";
    resultContainer.className = "result-container";
    
    if (!trackingNumber) {
        showError("Please enter a tracking number.");
        return;
    }
    
    // Show loading state
    showLoading();
    
    // Check user-created shipments from localStorage
    const allShipments = JSON.parse(localStorage.getItem('allShipments') || '[]');
    const userShipment = allShipments.find(s => s.trackingNumber === trackingNumber);
    
    // Simulate API delay
    setTimeout(() => {
        if (userShipment) {
            // Convert user shipment to display format
            const shipmentDisplay = {
                status: userShipment.status,
                location: userShipment.location,
                expectedDelivery: userShipment.expectedDelivery,
                details: `Package from ${userShipment.senderName} to ${userShipment.recipientName}. ${getStatusMessage(userShipment.status)}`,
                icon: getStatusIcon(userShipment.status),
                recipient: userShipment.recipientName,
                service: getServiceDisplayName(userShipment.serviceType),
                weight: userShipment.weight,
                cost: userShipment.cost
            };
            showSuccess(shipmentDisplay, true);
        } else if (shipments[trackingNumber]) {
            showSuccess(shipments[trackingNumber], false);
        } else {
            showError("Tracking number not found. Please check your tracking number and try again.");
        }
    }, 1000);
}

function getStatusMessage(status) {
    const messages = {
        'Processing': 'Your shipment is being prepared for pickup.',
        'In Transit': 'Your package is on its way to the destination.',
        'Out for Delivery': 'Your package is out for delivery and will arrive soon.',
        'Delivered': 'Your package has been delivered successfully.',
        'Customs Clearance': 'Your package is undergoing customs inspection.'
    };
    return messages[status] || 'Your package is being processed.';
}

function getStatusIcon(status) {
    const icons = {
        'Processing': 'ri-time-line',
        'In Transit': 'ri-truck-line',
        'Out for Delivery': 'ri-truck-line',
        'Delivered': 'ri-checkbox-circle-line',
        'Customs Clearance': 'ri-error-warning-line'
    };
    return icons[status] || 'ri-package-line';
}

function getServiceDisplayName(serviceType) {
    const names = {
        'overnight': 'Overnight Delivery',
        'express': 'Express Delivery',
        'standard': 'Standard Delivery',
        'international': 'International Shipping'
    };
    return names[serviceType] || serviceType;
}

function showLoading() {
    const resultContainer = document.getElementById("result");
    resultContainer.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="ri-loader-4-line" style="animation: spin 1s linear infinite;"></i>
            <span>Searching for your package...</span>
        </div>
    `;
    resultContainer.className = "result-container";
}

function showSuccess(shipment, isUserShipment = false) {
    const resultContainer = document.getElementById("result");
    const statusColor = getStatusColor(shipment.status);
    
    let additionalInfo = '';
    if (isUserShipment) {
        additionalInfo = `
            <div class="additional-info" style="margin-top: 20px; padding: 15px; background: #f8fafc; border-radius: 8px;">
                <div class="info-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; text-align: left;">
                    <div>
                        <strong>Recipient:</strong><br>
                        <span style="color: #64748b;">${shipment.recipient}</span>
                    </div>
                    <div>
                        <strong>Service:</strong><br>
                        <span style="color: #64748b;">${shipment.service}</span>
                    </div>
                    ${shipment.weight ? `
                        <div>
                            <strong>Weight:</strong><br>
                            <span style="color: #64748b;">${shipment.weight} kg</span>
                        </div>
                    ` : ''}
                    ${shipment.cost ? `
                        <div>
                            <strong>Shipping Cost:</strong><br>
                            <span style="color: #64748b;">$${shipment.cost}</span>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }
    
    resultContainer.innerHTML = `
        <div class="tracking-result-card">
            <div class="status-header">
                <i class="${shipment.icon}" style="font-size: 2rem; color: ${statusColor}; margin-bottom: 10px;"></i>
                <h3 style="color: ${statusColor}; margin-bottom: 5px;">${shipment.status}</h3>
                <p style="font-size: 0.9rem; opacity: 0.8;">${shipment.details}</p>
            </div>
            <div class="tracking-details" style="margin-top: 20px; text-align: left;">
                <div class="detail-item">
                    <strong>Current Location:</strong> ${shipment.location}
                </div>
                <div class="detail-item">
                    <strong>Expected Delivery:</strong> ${shipment.expectedDelivery}
                </div>
            </div>
            ${additionalInfo}
            ${isUserShipment ? `
                <div style="margin-top: 20px; text-align: center;">
                    <a href="../dashboard.html" style="
                        display: inline-flex;
                        align-items: center;
                        gap: 0.5rem;
                        background: linear-gradient(135deg, #3b82f6, #1d4ed8);
                        color: white;
                        text-decoration: none;
                        padding: 0.75rem 1.5rem;
                        border-radius: 8px;
                        font-weight: 600;
                        transition: transform 0.3s ease;
                    " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                        <i class="ri-dashboard-line"></i>
                        View in Dashboard
                    </a>
                </div>
            ` : ''}
        </div>
    `;
    resultContainer.className = "result-container success";
}

function showError(message) {
    const resultContainer = document.getElementById("result");
    resultContainer.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="ri-error-warning-line" style="font-size: 1.5rem;"></i>
            <span>${message} Please verify your tracking number or contact customer service for assistance.</span>
        </div>
    `;
    resultContainer.className = "result-container error";
}

function getStatusColor(status) {
    const colors = {
        "Delivered": "#22c55e",
        "In Transit": "#3b82f6",
        "Out for Delivery": "#f59e0b",
        "Processing": "#6b7280",
        "Customs Clearance": "#8b5cf6",
        "Exception": "#ef4444"
    };
    return colors[status] || "#6b7280";
}

// Add CSS for spinning animation
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    
    .tracking-result-card {
        padding: 20px;
        text-align: center;
    }
    
    .detail-item {
        padding: 8px 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    }
    
    .detail-item:last-child {
        border-bottom: none;
    }
`;
document.head.appendChild(style);

// Allow Enter key to trigger tracking
document.getElementById("trackingNumber").addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        trackShipment();
    }
});

// Auto-clear results when user starts typing a new tracking number
document.getElementById("trackingNumber").addEventListener("input", function() {
    const resultContainer = document.getElementById("result");
    if (resultContainer.innerHTML) {
        resultContainer.innerHTML = "";
        resultContainer.className = "result-container";
    }
});