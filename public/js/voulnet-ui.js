/**
 * Voulnet UI - Pro Interactions
 * Handles global UI behaviors like scroll reveals, glass effects, and micro-interactions.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Scroll Reveal Observer
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                // Optional: Stop observing once revealed
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal-on-scroll').forEach((el) => {
        observer.observe(el);
    });

    // --- Premium Interaction Suite ---

    /**
     * Magnet Effect
     * Elements with .btn-magnetic will follow the cursor slightly
     */
    document.querySelectorAll('.btn-magnetic').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        });

        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
        });
    });

    /**
     * 3D Tilt Effect & Glow Tracking
     * Handles follow-the-cursor 3D rotation and spotlight glow
     */
    /**
     * Subtle Hover Effects (Disabled aggressive 3D tilt per user request)
     */
    document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            // Just a very subtle lift instead of tilt
            card.style.transform = `translateY(-6px)`;
            card.style.boxShadow = `0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0)';
            card.style.boxShadow = '';
        });
    });

    /**
     * Table Row Stagger (Waterfall)
     */
    const rowObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('is-visible');
                }, index * 50);
                rowObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.tr-cascade').forEach(row => rowObserver.observe(row));

    // Button Ripple Effect (Optional Polish)
    document.querySelectorAll('.btn-premium').forEach(btn => {
        btn.addEventListener('click', function (e) {
            // Add click scale effect via JS if needed, currently CSS handles active state
        });
    });

    // Navbar Scroll Effect
    const navbar = document.querySelector('nav');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 20) {
                navbar.classList.add('shadow-md');
                navbar.style.borderBottomColor = 'var(--color-border)';
            } else {
                navbar.classList.remove('shadow-md');
                navbar.style.borderBottomColor = 'transparent';
            }
        });
    }
    // Mobile Menu Toggle
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');

    if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', () => {
            const isHidden = mobileMenu.classList.contains('hidden');

            if (isHidden) {
                // Open
                mobileMenu.classList.remove('hidden');
                // Small delay to allow display:flex to apply before opacity transition
                setTimeout(() => {
                    mobileMenu.classList.remove('opacity-0', 'pointer-events-none');
                }, 10);
                mobileBtn.innerHTML = '<i data-lucide="x" class="w-6 h-6"></i>';
            } else {
                // Close
                mobileMenu.classList.add('opacity-0', 'pointer-events-none');
                setTimeout(() => {
                    mobileMenu.classList.add('hidden');
                }, 300); // Match transition duration
                mobileBtn.innerHTML = '<i data-lucide="menu" class="w-6 h-6"></i>';
            }
            lucide.createIcons();
        });
    }
});
