(() => {
    document.querySelectorAll('[data-home-hero-carousel]').forEach(initHeroCarousel);

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const images = [...document.querySelectorAll('[data-home-pan]')];
    let framePending = false;

    function updatePhotos() {
        framePending = false;
        if (motionPreference.matches) return;
        const viewport = window.innerHeight;
        for (const image of images) {
            const frame = image.parentElement.getBoundingClientRect();
            if (frame.bottom <= 0 || frame.top >= viewport || !frame.height) continue;
            const position = (viewport - frame.top) / (viewport + frame.height);
            image.style.setProperty('--home-pan', `${(position - .5) * 14}%`);
        }
    }

    function schedulePhotoUpdate() {
        if (motionPreference.matches || framePending) return;
        framePending = true;
        window.requestAnimationFrame(updatePhotos);
    }

    window.addEventListener('scroll', schedulePhotoUpdate, { passive: true });
    window.addEventListener('resize', schedulePhotoUpdate);
    motionPreference.addEventListener('change', schedulePhotoUpdate);
    document.querySelector('[data-sector-book]')?.addEventListener('toggle', schedulePhotoUpdate, true);
    schedulePhotoUpdate();

    const hero = document.querySelector('[data-product-hero]');
    const search = hero?.querySelector('input[type="search"]');
    if (search) {
        let selectedExample;
        search.addEventListener('input', () => {
            selectedExample?.removeAttribute('aria-current');
            selectedExample = undefined;
        });
        hero.addEventListener('click', event => {
            const example = event.target.closest('[data-product-example]');
            if (!example || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            selectedExample?.removeAttribute('aria-current');
            selectedExample = example;
            selectedExample.setAttribute('aria-current', 'true');
            search.value = example.dataset.productExample;
            search.focus();
        });
    }

    const menuToggle = document.getElementById('mobile-menu-btn');
    document.getElementById('site-header')?.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || menuToggle?.getAttribute('aria-expanded') !== 'true') return;
        menuToggle.click();
        menuToggle.focus();
    });

    function initHeroCarousel(carousel) {
        const track = carousel.querySelector('[data-hero-track]');
        const slides = [...carousel.querySelectorAll('[data-hero-slide]')];
        const prevBtn = carousel.querySelector('[data-hero-prev]');
        const nextBtn = carousel.querySelector('[data-hero-next]');
        const toggle = carousel.querySelector('[data-hero-toggle]');
        let activeIndex = 0;
        let timer = null;
        const count = carousel.querySelector('[data-hero-count]');
        const controls = carousel.querySelector('[data-hero-controls]');
        let touchStart = null;
        let visible = false;
        let hovering = false;
        let paused = false;
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

        function showSlide(index, restart = false) {
            activeIndex = (index + slides.length) % slides.length;
            track.style.transform = `translate3d(-${activeIndex * 100}%, 0, 0)`;
            slides.forEach((slide, slideIndex) => {
                slide.setAttribute('aria-hidden', slideIndex === activeIndex ? 'false' : 'true');
            });
            carousel.dataset.activeSlide = String(activeIndex);
            if (count) count.textContent = `${activeIndex + 1} / ${slides.length}`;
            if (restart) startRotation();
        }

        function stopRotation() {
            if (timer) window.clearInterval(timer);
            timer = null;
        }

        function startRotation() {
            stopRotation();
            const focused = carousel.contains(document.activeElement) && document.activeElement !== toggle;
            if (!visible || (hovering || paused) || focused || motion.matches || document.hidden || slides.length < 2) return;
            timer = window.setInterval(() => showSlide(activeIndex + 1), 4000);
        }

        prevBtn?.addEventListener('click', () => showSlide(activeIndex - 1, true));
        nextBtn?.addEventListener('click', () => showSlide(activeIndex + 1, true));
        carousel.addEventListener('touchstart', event => {
            touchStart = event.changedTouches[0] ?? null;
        }, { passive: true });
        carousel.addEventListener('touchend', event => {
            const touch = event.changedTouches[0];
            if (!touchStart || !touch) return;
            const dx = touch.clientX - touchStart.clientX;
            const dy = touch.clientY - touchStart.clientY;
            touchStart = null;
            if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
            showSlide(activeIndex + (dx < 0 ? 1 : -1), true);
        }, { passive: true });
        carousel.addEventListener('pointerenter', event => {
            if (event.pointerType !== 'mouse') return;
            hovering = true;
            stopRotation();
        });
        carousel.addEventListener('pointerleave', event => {
            if (event.pointerType !== 'mouse') return;
            hovering = false;
            startRotation();
        });
        carousel.addEventListener('focusin', stopRotation);
        carousel.addEventListener('focusout', () => window.setTimeout(startRotation, 0));
        document.addEventListener('visibilitychange', startRotation);
        function syncRotationControl() {
            if (toggle) {
                toggle.hidden = motion.matches;
                toggle.textContent = paused ? 'Play highlights' : 'Pause highlights';
            }
            startRotation();
        }
        toggle?.addEventListener('click', () => {
            paused = !paused;
            syncRotationControl();
        });
        motion.addEventListener('change', syncRotationControl);
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(([entry]) => {
                visible = entry.isIntersecting;
                startRotation();
            }).observe(carousel);
        }

        if (controls) controls.hidden = false;
        showSlide(0);
        syncRotationControl();
    }
})();
