// navbar scroll
window.addEventListener('scroll',function(){
    let navbar = document.querySelector('.navbar');
    if(this.window.scrollY > 20){
        navbar.classList.add('scrolled')
    }else{
        navbar.classList.remove('scrolled')
    }
})

// navbar toggle

const menuBtn = document.getElementById('menu_btn')
const navLinks = document.getElementById('nav_links')
const menuIcon = menuBtn.querySelector('i')
const btn = document.querySelector('.nav_btns')

menuBtn.addEventListener('click',(e)=>{
    navLinks.classList.toggle('open')
    btn.classList.toggle('open')
    
    // Prevent body scroll when menu is open
    if (navLinks.classList.contains('open')) {
        document.body.classList.add('menu-open')
    } else {
        document.body.classList.remove('menu-open')
    }

    const isOpen = navLinks.classList.contains('open')
    menuIcon.setAttribute('class', isOpen ? 'ri-close-line' : 'ri-menu-line')
})

// Close mobile menu when clicking on a nav link
document.querySelectorAll('.nav_items a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('open')
        btn.classList.remove('open')
        document.body.classList.remove('menu-open')
        menuIcon.setAttribute('class', 'ri-menu-line')
    })
})

// Animation - Check if ScrollReveal is available
if (typeof ScrollReveal !== 'undefined') {
    const scrollRevealOption={
        distance:'50px',
        origin:'bottom',
        duration:1000
    }

    ScrollReveal().reveal('.left h1',{
        ...scrollRevealOption,
        delay:500,
    });
    ScrollReveal().reveal('.left p',{
        ...scrollRevealOption,
        delay:1000,
    });
    ScrollReveal().reveal('.right img',{
        ...scrollRevealOption,
        origin:'right',
    });
    ScrollReveal().reveal('.main_btn .btn',{
        ...scrollRevealOption,
        delay:1500,
    })
    ScrollReveal().reveal('.sub_heading',{
        ...scrollRevealOption,
        delay:500,
    });
    ScrollReveal().reveal('.heading',{
        ...scrollRevealOption,
        delay:500,
    });
    ScrollReveal().reveal('.para',{
        ...scrollRevealOption,
        delay:500,
    });
    ScrollReveal().reveal('.box',{
        ...scrollRevealOption,
        delay:1000,
    });
    ScrollReveal().reveal('.left_box li',{
        ...scrollRevealOption,
        delay:500,
    });
    ScrollReveal().reveal('.right_box li',{
        ...scrollRevealOption,
        delay:500,
    });    ScrollReveal().reveal('.service-item',{
        ...scrollRevealOption,
        delay:1000,
    });
    ScrollReveal().reveal('.box_2',{
        ...scrollRevealOption,
        delay:1000,
    });
    ScrollReveal().reveal('.footer_col',{
        ...scrollRevealOption,
        delay:500,
    });
    ScrollReveal().reveal('.footer_bar',{
        ...scrollRevealOption,
        delay:500,
    });
} else {
    console.log('ScrollReveal library not loaded - animations disabled');
}

// Contact form handling with EmailJS
document.addEventListener('DOMContentLoaded', function() {
    // Initialize EmailJS with your public key
    // Replace 'YOUR_PUBLIC_KEY' with your actual EmailJS public key from https://www.emailjs.com/
    emailjs.init('Ae-1MRBjXHq1OtEYL'); // Get this from EmailJS Dashboard > Account > General
    
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Show loading state
            const submitBtn = contactForm.querySelector('.btn-submit');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="ri-loader-4-line" style="animation: spin 1s linear infinite;"></i> Sending...';
            submitBtn.disabled = true;
            
            // Get form data
            const formData = new FormData(contactForm);
            const firstName = formData.get('firstName');
            const lastName = formData.get('lastName');
            const email = formData.get('email');
            const phone = formData.get('phone');
            const service = formData.get('service');
            const message = formData.get('message');            // Prepare email template parameters
            const templateParams = {
                firstName: firstName,
                lastName: lastName,
                email: email,
                phone: phone || 'Not provided',
                service: service,
                message: message,                to_email: 'globalexpresslogistics044@gmail.com',
                reply_to: email,
                subject: `New Contact Form Inquiry - ${service}`,
                company_name: 'Global xpress Logistics'
            };
              // Send email using EmailJS
            // Replace 'YOUR_SERVICE_ID' and 'YOUR_TEMPLATE_ID' with your actual IDs from EmailJS Dashboard
            emailjs.send('service_yozrylr', 'template_jt57rxh', templateParams)
                .then(function(response) {
                    console.log('Email sent successfully!', response.status, response.text);
                    showContactSuccess(firstName, service);
                    contactForm.reset();
                }, function(error) {
                    console.error('Failed to send email:', error);
                    showContactError();
                })
                .finally(function() {
                    // Restore button state
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                });
        });
    }
});

function showContactSuccess(name, service) {
    // Create success message
    const successMessage = document.createElement('div');
    successMessage.innerHTML = `
        <div style="
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(45deg, #22c55e, #16a34a);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: 0 10px 25px rgba(34, 197, 94, 0.3);            z-index: 9999;
            animation: slideIn 0.5s ease;
            max-width: 350px;
        ">
            <div style="display: flex; align-items: center; gap: 10px;">
                <i class="ri-checkbox-circle-line" style="font-size: 1.5rem;"></i>
                <div>
                    <strong>Message Sent Successfully!</strong><br>
                    <small>Thank you ${name}! Your inquiry about ${service} has been sent to our team. We'll respond within 24 hours.</small>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(successMessage);
    
    // Remove message after 6 seconds
    setTimeout(() => {
        successMessage.remove();
    }, 6000);
}

function showContactError() {
    // Create error message
    const errorMessage = document.createElement('div');
    errorMessage.innerHTML = `
        <div style="
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(45deg, #ef4444, #dc2626);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: 0 10px 25px rgba(239, 68, 68, 0.3);
            z-index: 9999;
            animation: slideIn 0.5s ease;
            max-width: 350px;
        ">
            <div style="display: flex; align-items: center; gap: 10px;">
                <i class="ri-error-warning-line" style="font-size: 1.5rem;"></i>
                <div>                    <strong>Message Failed to Send</strong><br>
                    <small>Sorry, there was an error sending your message. Please try again or contact us directly at globalexpresslogistics044@gmail.com</small>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(errorMessage);
    
    // Remove message after 8 seconds
    setTimeout(() => {
        errorMessage.remove();
    }, 8000);
}

// Add CSS for the success message animation
const contactStyle = document.createElement('style');
contactStyle.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(contactStyle);

// Mobile optimization
document.addEventListener('DOMContentLoaded', function() {
    // Optimize images for mobile
    if (window.innerWidth <= 768) {
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            img.loading = 'lazy';
        });
    }
    
    // Add touch feedback for buttons
    const buttons = document.querySelectorAll('.btn, .contact-card, .box, .sample-number');
    buttons.forEach(button => {
        button.addEventListener('touchstart', function() {
            this.style.transform = 'scale(0.98)';
        });
        
        button.addEventListener('touchend', function() {
            this.style.transform = '';
        });
    });
    
    // Smooth scroll behavior for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Add viewport height fix for mobile browsers
    function setVH() {
        let vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }
    setVH();
    window.addEventListener('resize', setVH);
});


