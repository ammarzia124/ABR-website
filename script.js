document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. Mobile Hamburger Menu Toggle
    // ==========================================
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.querySelector('.main-nav');
    const menuIcon = document.querySelector('.menu-toggle i');

    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => {
            mainNav.classList.toggle('nav-open');
            
            // Toggle Phosphor Icon between list (hamburger) and x (close)
            if (mainNav.classList.contains('nav-open')) {
                menuIcon.classList.remove('ph-list');
                menuIcon.classList.add('ph-x');
            } else {
                menuIcon.classList.remove('ph-x');
                menuIcon.classList.add('ph-list');
            }
        });

        // Close menu when a link is clicked
        const navLinks = document.querySelectorAll('.nav-link, .cta-btn');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mainNav.classList.remove('nav-open');
                menuIcon.classList.remove('ph-x');
                menuIcon.classList.add('ph-list');
            });
        });
    }

    // ==========================================
    // 1.5 Theme Toggle (Dark/Light Mode)
    // ==========================================
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = themeToggleBtn ? themeToggleBtn.querySelector('i') : null;
    
    // Check for saved theme preference or use OS preference
    const savedTheme = localStorage.getItem('abr-theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.documentElement.setAttribute('data-theme', 'dark');
        if(themeIcon) {
            themeIcon.classList.remove('ph-moon');
            themeIcon.classList.add('ph-sun');
        }
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            let currentTheme = document.documentElement.getAttribute('data-theme');
            let targetTheme = "light";

            if (currentTheme === "light" || !currentTheme) {
                targetTheme = "dark";
                themeIcon.classList.remove('ph-moon');
                themeIcon.classList.add('ph-sun');
            } else {
                targetTheme = "light";
                themeIcon.classList.remove('ph-sun');
                themeIcon.classList.add('ph-moon');
            }

            document.documentElement.setAttribute('data-theme', targetTheme);
            localStorage.setItem('abr-theme', targetTheme);
        });
    }

    // ==========================================
    // 1.8 Full Page Volunteer Modal
    // ==========================================
    const openModalBtn = document.getElementById('open-volunteer-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const modalOverlay = document.getElementById('volunteer-modal');

    const toggleModal = (show) => {
        if (!modalOverlay) return;
        if (show) {
            modalOverlay.classList.add('active');
            document.body.style.overflow = 'hidden'; // Prevent background scrolling
        } else {
            modalOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    };

    if(openModalBtn) openModalBtn.addEventListener('click', () => toggleModal(true));
    if(closeModalBtn) closeModalBtn.addEventListener('click', () => toggleModal(false));
    
    // Close modal if clicking outside the modal content
    if(modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                toggleModal(false);
            }
        });
    }

    // ==========================================
    // 2. Sticky Header / Active Link Mapping
    // ==========================================
    const header = document.querySelector('.site-header');
    const sections = document.querySelectorAll('section, footer');
    const navItems = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';

        // Added transparent-to-solid transition for the header
        if (window.scrollY > 20) {
            header.classList.add('header-scrolled');
        } else {
            header.classList.remove('header-scrolled');
        }

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            // Check if scroll position is within the section (with offset for sticky header)
            if (scrollY >= (sectionTop - 150)) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(link => {
            link.classList.remove('active');
            // Check if link href matches current section id (#about, #projects etc)
            if (link.getAttribute('href').includes(current)) {
                link.classList.add('active');
            }
        });
    });

    // ==========================================
    // 3. Number Counter Animation (Intersection Observer)
    // ==========================================
    const counters = document.querySelectorAll('.stat-number');
    const speed = 50; // Decreased speed value makes the division smaller = faster increments

    const animateCounters = (element) => {
        const updateCount = () => {
            const target = +element.getAttribute('data-target');
            const count = +element.innerText;

            // Calculate the increment step, ensure it is at least 1
            const inc = target / speed;
            const step = Math.max(1, Math.ceil(inc));

            // If current count is less than target, increment
            if (count < target) {
                // Ensure we don't overshoot the target
                element.innerText = count + step > target ? target : count + step;
                setTimeout(updateCount, 20); // Loop with slight delay
            } else {
                element.innerText = target.toLocaleString(); 
            }
        };
        updateCount();
    };

    // Use Intersection Observer to trigger counter only when visible on screen
    const options = {
        root: null,
        threshold: 0.5, // trigger when 50% visible
        rootMargin: "0px"
    };

    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounters(entry.target);
                // Stop observing once animated
                observer.unobserve(entry.target); 
            }
        });
    }, options);

    counters.forEach(counter => {
        counterObserver.observe(counter);
    });
    
    // ==========================================
    // 4. EmailJS Volunteer Form Handling
    // ==========================================
    const volunteerForm = document.getElementById('volunteer-form-full');
    const formStatus = document.getElementById('full-form-status');
    const submitBtn = document.getElementById('submit-full-btn');

    if (volunteerForm) {
        volunteerForm.addEventListener('submit', function(event) {
            event.preventDefault();
            
            // Visual feedback during submission
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.innerHTML = 'Sending... <i class="ph ph-spinner ph-spin"></i>';
            submitBtn.disabled = true;
            formStatus.innerText = '';
            formStatus.className = 'form-status';

            // Send via EmailJS to ammarzia12487@gmail.com
            // Make sure to set up a template in EmailJS that uses:
            // {{user_name}}, {{user_email}}, {{user_phone}}, {{interest_area}}, {{user_message}}
            emailjs.sendForm(
                'YOUR_SERVICE_ID',      // Replace with your EmailJS Service ID
                'YOUR_TEMPLATE_ID',     // Replace with your EmailJS Template ID
                volunteerForm
            ).then(function() {
                // Success
                formStatus.innerText = '✅ Application Submitted! We will contact you soon.';
                formStatus.classList.add('success');
                volunteerForm.reset();
                submitBtn.innerHTML = originalBtnText;
                submitBtn.disabled = false;
                
                setTimeout(() => {
                    formStatus.innerText = '';
                    formStatus.className = 'form-status';
                    if (typeof toggleModal === 'function') toggleModal(false);
                }, 3500);
            }, function(error) {
                // Error
                console.error('EmailJS Error:', error);
                formStatus.innerText = '❌ Something went wrong. Please try again or email us directly.';
                formStatus.classList.add('error');
                submitBtn.innerHTML = originalBtnText;
                submitBtn.disabled = false;
            });
        });
    }

    // ==========================================
    // 5. Contact Form Handling
    // ==========================================
    const contactForm = document.getElementById('general-contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(event) {
            event.preventDefault();
            const btn = this.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;
            
            // Loading state
            btn.innerHTML = 'Sending... <i class="ph ph-spinner ph-spin"></i>';
            btn.disabled = true;
            
            // Mock success
            setTimeout(() => {
                btn.innerHTML = 'Message Sent! <i class="ph ph-check-circle"></i>';
                btn.style.backgroundColor = 'var(--clr-emerald)';
                btn.style.borderColor = 'var(--clr-emerald)';
                contactForm.reset();
                
                // Revert
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.disabled = false;
                    btn.style.backgroundColor = '';
                    btn.style.borderColor = '';
                }, 4000);
            }, 1200);
        });
    }

    // ==========================================
    // 6. Premium UI Libraries (Typed.js & VanillaTilt.js)
    // ==========================================

    // Typed.js — Cycling hero text
    if (document.getElementById('typed-output') && typeof Typed !== 'undefined') {
        new Typed('#typed-output', {
            strings: ['Sustainable Growth.', 'Global Tech Innovation.', 'Climate Action.', 'Equal Education.'],
            typeSpeed: 55,
            backSpeed: 30,
            backDelay: 2500,
            loop: true,
            showCursor: true,
            cursorChar: '|',
        });
    }

    // VanillaTilt.js — 3D hover on cards
    const tiltCards = document.querySelectorAll('.tilt-card');
    if (tiltCards.length > 0 && typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(tiltCards, {
            max: 5,
            speed: 400,
            glare: true,
            'max-glare': 0.12,
            scale: 1.02,
        });
    }

    // ==========================================
    // 7. Live Frankfurter Currency API (Donation Calculator)
    // ==========================================
    const baseInput   = document.getElementById('base-usd');
    const targetSelect = document.getElementById('target-currency');
    const resultText  = document.querySelector('.calc-result');

    if (baseInput && targetSelect && resultText) {
        let debounceTimer;

        const fetchRate = async () => {
            const amount = parseFloat(baseInput.value) || 0;
            const target = targetSelect.value;

            if (amount <= 0) {
                resultText.innerHTML = 'Please enter a valid amount greater than 0.';
                return;
            }

            resultText.innerHTML = 'Calculating live impact&hellip; <i class="ph ph-spinner ph-spin"></i>';

            try {
                const res = await fetch(`https://api.frankfurter.app/latest?amount=${amount}&from=USD&to=${target}`);
                if (!res.ok) throw new Error('API Error');
                const data = await res.json();
                const converted = data.rates[target];
                resultText.innerHTML = `<strong>$${amount} USD</strong> &rarr; <strong>${converted.toFixed(2)} ${target}</strong> of local community impact &nbsp;<i class="ph-fill ph-check-circle" style="color:var(--clr-emerald)"></i>`;
            } catch (err) {
                resultText.innerHTML = `Live rates temporarily unavailable. Estimated: ~${(amount * 0.9).toFixed(2)} ${target}`;
            }
        };

        baseInput.addEventListener('input', () => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(fetchRate, 500);
        });
        targetSelect.addEventListener('change', fetchRate);

        // Fetch on page load (after a short delay to let network settle)
        setTimeout(fetchRate, 1200);
    }

});
