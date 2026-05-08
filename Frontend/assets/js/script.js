// CleanEase - Main JavaScript File
// ==========================================

// Smooth scrolling for navigation links
document.addEventListener('DOMContentLoaded', function() {

    // Smooth scroll for all anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#' && document.querySelector(href)) {
                e.preventDefault();
                const target = document.querySelector(href);
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Mobile menu toggle (for future mobile implementation)
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            navLinks.classList.toggle('active');
        });
    }

    // Add active class to current page in navigation
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navItems = document.querySelectorAll('.nav-links a');

    navItems.forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });

    // Dropdown functionality enhancement
    const dropdowns = document.querySelectorAll('.dropdown');

    dropdowns.forEach(dropdown => {
        let timeoutId;

        dropdown.addEventListener('mouseenter', function() {
            clearTimeout(timeoutId);
            const content = this.querySelector('.dropdown-content');
            if (content) {
                content.style.display = 'block';
            }
        });

        dropdown.addEventListener('mouseleave', function() {
            const content = this.querySelector('.dropdown-content');
            if (content) {
                timeoutId = setTimeout(() => {
                    content.style.display = 'none';
                }, 200);
            }
        });
    });

    // Form validation enhancement
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
            let isValid = true;

            inputs.forEach(input => {
                if (!input.value.trim()) {
                    isValid = false;
                    input.style.borderColor = '#e74c3c';
                } else {
                    input.style.borderColor = '#e0e0e0';
                }
            });

            if (!isValid) {
                e.preventDefault();
                alert('Please fill in all required fields.');
            }
        });

        // Reset border color on input
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('focus', function() {
                this.style.borderColor = '#d4a574';
            });

            input.addEventListener('blur', function() {
                if (this.value.trim()) {
                    this.style.borderColor = '#e0e0e0';
                }
            });
        });
    });

    // Cleaners Review Filter Functionality
    const filterButtons = document.querySelectorAll('.filter-btn');
    const cleanerCards = document.querySelectorAll('.cleaner-review-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filterValue = this.getAttribute('data-filter');

            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            // Filter cards with animation
            cleanerCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');

                if (filterValue === 'all' || cardCategory === filterValue) {
                    card.style.display = 'block';
                    card.classList.remove('hidden');
                    // Trigger reflow to restart animation
                    setTimeout(() => {
                        card.style.animation = 'none';
                        setTimeout(() => {
                            card.style.animation = 'fadeInUp 0.6s ease';
                        }, 10);
                    }, 10);
                } else {
                    card.classList.add('hidden');
                    card.style.display = 'none';
                }
            });
        });
    });

    // Scroll animations for elements
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe cards and sections for animation
    const animatedElements = document.querySelectorAll('.service-card, .feature-card, .testimonial-card, .cleaner-review-card, .team-member, .gallery-item');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });

    // Sticky header on scroll
    let lastScroll = 0;
    const header = document.querySelector('header');

    if (header) {
        window.addEventListener('scroll', function() {
            const currentScroll = window.pageYOffset;

            if (currentScroll > 100) {
                header.style.boxShadow = '0 4px 30px rgba(26, 58, 82, 0.15)';
            } else {
                header.style.boxShadow = '0 2px 20px rgba(26, 58, 82, 0.1)';
            }

            lastScroll = currentScroll;
        });
    }

    // Gallery image modal (if needed in future)
    const galleryItems = document.querySelectorAll('.gallery-item');
    galleryItems.forEach(item => {
        item.addEventListener('click', function() {
            // Future: Add lightbox functionality
        });
    });

    // Auto-update copyright year
    const copyrightYear = document.querySelector('.footer-bottom p');
    if (copyrightYear) {
        const currentYear = new Date().getFullYear();
        copyrightYear.innerHTML = copyrightYear.innerHTML.replace('2024', currentYear);
    }
});

// Pricing Calculator Function
function calculatePrice() {
    const serviceType = document.getElementById('serviceType');
    const homeSize = document.getElementById('homeSize');
    const bedrooms = document.getElementById('bedrooms');
    const bathrooms = document.getElementById('bathrooms');
    const frequency = document.getElementById('frequency');
    const totalPriceElement = document.getElementById('totalPrice');
    const resultElement = document.getElementById('calculatorResult');

    if (!serviceType || !homeSize || !frequency || !totalPriceElement || !resultElement) {
        return;
    }

    const basePrice = parseFloat(serviceType.value);
    const sizeMultiplier = parseFloat(homeSize.value);
    const bedroomsAdd = bedrooms ? parseFloat(bedrooms.value) : 0;
    const bathroomsAdd = bathrooms ? parseFloat(bathrooms.value) : 0;
    const frequencyDiscount = parseFloat(frequency.value);

    const total = ((basePrice * sizeMultiplier) + bedroomsAdd + bathroomsAdd) * frequencyDiscount;

    totalPriceElement.textContent = '$' + Math.round(total);
    resultElement.style.display = 'block';

    // Smooth scroll to result
    resultElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // Add animation
    totalPriceElement.style.animation = 'none';
    setTimeout(() => {
        totalPriceElement.style.animation = 'priceReveal 0.5s ease';
    }, 10);
}

// Booking Form Handler
function handleBooking(event) {
    event.preventDefault();

    const form = document.getElementById('bookingForm');
    const successMessage = document.getElementById('successMessage');

    if (!form || !successMessage) {
        return false;
    }

    // Validate form
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            isValid = false;
            field.style.borderColor = '#e74c3c';
        }
    });

    if (!isValid) {
        alert('Please fill in all required fields.');
        return false;
    }

    // Show success message
    successMessage.style.display = 'block';
    successMessage.style.animation = 'slideDown 0.5s ease';

    // Reset form
    form.reset();

    // Scroll to success message
    successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Hide success message after 5 seconds
    setTimeout(() => {
        successMessage.style.opacity = '0';
        setTimeout(() => {
            successMessage.style.display = 'none';
            successMessage.style.opacity = '1';
        }, 500);
    }, 5000);

    return false;
}

// Contact Form Handler
function handleContact(event) {
    event.preventDefault();

    const form = event.target;

    // Validate form
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            isValid = false;
            field.style.borderColor = '#e74c3c';
        }
    });

    if (!isValid) {
        alert('Please fill in all required fields.');
        return false;
    }

    // Show success message
    alert('Thank you for your message! We will get back to you within 24 hours.');

    // Reset form
    form.reset();

    return false;
}

// Set minimum date for booking to today
function setMinimumDate() {
    const dateInput = document.getElementById('preferredDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }
}

// Initialize date picker on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setMinimumDate);
} else {
    setMinimumDate();
}

// Add to cart / service selection (for future enhancement)
const serviceButtons = document.querySelectorAll('.book-button, .cta-button');
serviceButtons.forEach(button => {
    button.addEventListener('click', function(e) {
        // Add click animation
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = '';
        }, 150);
    });
});

// Newsletter subscription (if added in future)
function subscribeNewsletter(email) {
    if (!email || !email.includes('@')) {
        alert('Please enter a valid email address.');
        return false;
    }

    alert('Thank you for subscribing to our newsletter!');
    return true;
}

// Checkbox toggle for additional services
const checkboxLabels = document.querySelectorAll('.checkbox-label');
checkboxLabels.forEach(label => {
    const checkbox = label.querySelector('input[type="checkbox"]');
    if (checkbox) {
        checkbox.addEventListener('change', function() {
            if (this.checked) {
                label.style.borderColor = '#d4a574';
                label.style.backgroundColor = '#fafaf8';
            } else {
                label.style.borderColor = '#e0e0e0';
                label.style.backgroundColor = 'transparent';
            }
        });
    }
});

// Add CSS animation keyframes dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes priceReveal {
        0% { 
            transform: scale(0.8);
            opacity: 0;
        }
        50% {
            transform: scale(1.1);
        }
        100% { 
            transform: scale(1);
            opacity: 1;
        }
    }
    
    @keyframes slideDown {
        from {
            transform: translateY(-20px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

// Console welcome message
console.log('%c🏠 Welcome to CleanEase! ', 'background: #1a3a52; color: #d4a574; font-size: 20px; padding: 10px;');
console.log('%cProfessional cleaning services you can trust.', 'color: #666; font-size: 14px;');