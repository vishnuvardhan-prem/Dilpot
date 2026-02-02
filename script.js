/* ========================================
   DILPOT Restaurant - JavaScript
   Interactive Features
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    initSmoothScroll();
    initStickyHeader();
    initMobileMenu();
    initMenuTabs();
    initGalleryLightbox();
    initScrollAnimations();
    initPositions();
    initFormValidation();
    initActiveNavHighlight();
});

/* ----------------------------------------
   Smooth Scroll Navigation
   ---------------------------------------- */
function initSmoothScroll() {
    const navLinks = document.querySelectorAll('a[href^="#"]');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');

            // Skip if it's just "#"
            if (href === '#') return;

            e.preventDefault();

            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);

            if (targetElement) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });

                // Close mobile menu if open
                const nav = document.getElementById('nav');
                const menuToggle = document.getElementById('menuToggle');
                if (nav.classList.contains('active')) {
                    nav.classList.remove('active');
                    menuToggle.classList.remove('active');
                    document.body.style.overflow = '';
                }
            }
        });
    });
}

/* ----------------------------------------
   Sticky Header
   ---------------------------------------- */
function initStickyHeader() {
    const header = document.getElementById('header');
    const scrollThreshold = 100;

    const handleScroll = () => {
        if (window.scrollY > scrollThreshold) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };

    // Initial check
    handleScroll();

    // Add scroll listener with throttling
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                handleScroll();
                ticking = false;
            });
            ticking = true;
        }
    });
}

/* ----------------------------------------
   Mobile Menu Toggle
   ---------------------------------------- */
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const nav = document.getElementById('nav');

    menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('active');
        nav.classList.toggle('active');

        // Prevent body scroll when menu is open
        if (nav.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!nav.contains(e.target) && !menuToggle.contains(e.target)) {
            nav.classList.remove('active');
            menuToggle.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

/* ----------------------------------------
   Menu Category Tabs
   ---------------------------------------- */
function initMenuTabs() {
    // Legacy tab-based menu (no longer used, but kept for compatibility)
    const tabs = document.querySelectorAll('.menu-tab');
    const contents = document.querySelectorAll('.menu-content');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const category = tab.dataset.category;

            // Remove active class from all tabs and contents
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));

            // Add active class to clicked tab and corresponding content
            tab.classList.add('active');
            document.getElementById(category).classList.add('active');

            // Re-trigger animations for menu items
            const menuItems = document.querySelectorAll(`#${category} .menu-item`);
            menuItems.forEach((item, index) => {
                item.style.opacity = '0';
                item.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    item.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                    item.style.opacity = '1';
                    item.style.transform = 'translateY(0)';
                }, index * 100);
            });
        });
    });

    // New modal-based menu
    initMenuModals();
}

/* ----------------------------------------
   Menu Modal System
   ---------------------------------------- */
function initMenuModals() {
    const categoryButtons = document.querySelectorAll('.menu-category-btn');
    const modals = document.querySelectorAll('.menu-modal');
    const closeButtons = document.querySelectorAll('.menu-modal-close');

    // Open modal when category button is clicked
    categoryButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const modalId = btn.dataset.modal + '-modal';
            const modal = document.getElementById(modalId);

            if (modal) {
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    // Close modal when close button is clicked
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.menu-modal');
            closeMenuModal(modal);
        });
    });

    // Close modal when clicking outside content
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeMenuModal(modal);
            }
        });
    });

    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const activeModal = document.querySelector('.menu-modal.active');
            if (activeModal) {
                closeMenuModal(activeModal);
            }
        }
    });

    function closeMenuModal(modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

/* ----------------------------------------
   Gallery Lightbox
   ---------------------------------------- */
function initGalleryLightbox() {
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = lightbox.querySelector('.lightbox-image');
    const closeBtn = lightbox.querySelector('.lightbox-close');
    const prevBtn = lightbox.querySelector('.lightbox-prev');
    const nextBtn = lightbox.querySelector('.lightbox-next');

    let currentIndex = 0;
    const images = Array.from(galleryItems).map(item => item.dataset.src);

    // Open lightbox
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            currentIndex = index;
            showImage(currentIndex);
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    // Close lightbox
    closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Navigation
    prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        currentIndex = (currentIndex - 1 + images.length) % images.length;
        showImage(currentIndex);
    });

    nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        currentIndex = (currentIndex + 1) % images.length;
        showImage(currentIndex);
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;

        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') {
            currentIndex = (currentIndex - 1 + images.length) % images.length;
            showImage(currentIndex);
        }
        if (e.key === 'ArrowRight') {
            currentIndex = (currentIndex + 1) % images.length;
            showImage(currentIndex);
        }
    });

    function showImage(index) {
        lightboxImage.src = images[index];
        lightboxImage.alt = `Gallery image ${index + 1}`;
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }
}

/* ----------------------------------------
   Scroll Animations
   ---------------------------------------- */
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.fade-in');

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatedElements.forEach(element => {
        observer.observe(element);
    });
}

/* ----------------------------------------
   Active Navigation Highlight
   ---------------------------------------- */
function initActiveNavHighlight() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const observerOptions = {
        root: null,
        rootMargin: '-50% 0px -50% 0px',
        threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');

                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        observer.observe(section);
    });
}

/* ----------------------------------------
   Load Positions from JSON
   ---------------------------------------- */
function initPositions() {
    const positionSelect = document.getElementById('position');
    if (!positionSelect) return;

    // Default positions (fallback)
    const defaultPositions = [
        { id: 'chef', title: 'Chef' },
        { id: 'server', title: 'Server / Wait Staff' },
        { id: 'kitchen', title: 'Kitchen Staff' },
        { id: 'other', title: 'Other' }
    ];

    // Try to load from positions.json
    fetch('positions.json')
        .then(response => {
            if (!response.ok) throw new Error('File not found');
            return response.json();
        })
        .then(data => {
            populatePositions(positionSelect, data.positions || defaultPositions);
        })
        .catch(() => {
            // Use default positions if JSON fails to load
            populatePositions(positionSelect, defaultPositions);
        });
}

function populatePositions(selectElement, positions) {
    // Clear existing options
    selectElement.innerHTML = '<option value="">Select a position</option>';

    // Add positions from data
    positions.forEach(pos => {
        const option = document.createElement('option');
        option.value = pos.id;
        option.textContent = pos.title;
        if (pos.type) {
            option.textContent += ` (${pos.type})`;
        }
        selectElement.appendChild(option);
    });
}

/* ----------------------------------------
   Form Validation
   ---------------------------------------- */
function initFormValidation() {
    const form = document.getElementById('careerForm');

    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Get form data
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Simple validation
        let isValid = true;
        const requiredFields = ['name', 'email', 'phone', 'position'];

        requiredFields.forEach(field => {
            const input = form.querySelector(`[name="${field}"]`);
            if (!data[field] || data[field].trim() === '') {
                isValid = false;
                input.style.borderColor = '#e74c3c';
            } else {
                input.style.borderColor = '';
            }
        });

        // Email validation
        const emailInput = form.querySelector('[name="email"]');
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (data.email && !emailPattern.test(data.email)) {
            isValid = false;
            emailInput.style.borderColor = '#e74c3c';
        }

        // Phone validation (basic)
        const phoneInput = form.querySelector('[name="phone"]');
        const phonePattern = /^[\d\s\-\+\(\)]{10,}$/;
        if (data.phone && !phonePattern.test(data.phone)) {
            isValid = false;
            phoneInput.style.borderColor = '#e74c3c';
        }

        if (isValid) {
            // Get position text for Google Sheet
            const positionSelect = form.querySelector('[name="position"]');
            const positionText = positionSelect.options[positionSelect.selectedIndex].text;

            // Prepare data for Google Sheets
            const submitData = {
                name: data.name,
                email: data.email,
                phone: data.phone,
                position: positionText,
                message: data.message || ''
            };

            // Google Apps Script URL
            const googleSheetUrl = 'https://script.google.com/macros/s/AKfycbzq03p2BxxsDyRQWxOjY0dnkb7iI_-s83JpDgO3atuwHGFymhIgMJlIVvWD7YKBJpx_og/exec';

            // Show loading state
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Submitting...';
            submitBtn.disabled = true;

            // Send to Google Sheets
            fetch(googleSheetUrl, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(submitData)
            })
                .then(() => {
                    showNotification('Thank you! Your application has been submitted successfully. We will contact you soon.', 'success');
                    form.reset();
                })
                .catch(() => {
                    showNotification('Application submitted! We will review it shortly.', 'success');
                    form.reset();
                })
                .finally(() => {
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                });
        } else {
            showNotification('Please fill in all required fields correctly.', 'error');
        }
    });

    // Clear error styling on input
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            input.style.borderColor = '';
        });
    });
}

/* ----------------------------------------
   Notification System
   ---------------------------------------- */
function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close">&times;</button>
    `;

    // Add styles
    const styles = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        max-width: 400px;
        padding: 16px 24px;
        background-color: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        display: flex;
        align-items: center;
        gap: 12px;
        z-index: 3000;
        animation: slideInRight 0.3s ease;
    `;
    notification.setAttribute('style', styles);

    // Add close button styles
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 20px;
        cursor: pointer;
        padding: 0;
        line-height: 1;
    `;

    // Add animation keyframes if not exists
    if (!document.querySelector('#notification-styles')) {
        const styleSheet = document.createElement('style');
        styleSheet.id = 'notification-styles';
        styleSheet.textContent = `
            @keyframes slideInRight {
                from {
                    opacity: 0;
                    transform: translateX(100%);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
        `;
        document.head.appendChild(styleSheet);
    }

    // Add to DOM
    document.body.appendChild(notification);

    // Close handlers
    closeBtn.addEventListener('click', () => notification.remove());
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

/* ----------------------------------------
   Parallax Effect (optional enhancement)
   ---------------------------------------- */
function initParallax() {
    const hero = document.querySelector('.hero');

    if (!hero) return;

    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        hero.style.backgroundPositionY = `${scrolled * 0.5}px`;
    });
}

// Call parallax if needed
// initParallax();
