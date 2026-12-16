(() => {
    const toggle = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    toggle.addEventListener('click', () => {
        const open = menu.classList.toggle('hidden') === false;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
})();
