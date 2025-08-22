// Theme toggle + animated badge swap + chip drop-up with moving highlight and centered arrow
(() => {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const hero      = document.querySelector('.hero');
    const themeBtn  = document.getElementById('theme-toggle');

    const mode      = document.getElementById('mode');
    const modeBtn   = document.getElementById('mode-btn');
    const modeMenu  = document.getElementById('mode-menu');
    const modeLabel = document.getElementById('mode-label');
    const sendBtn   = document.querySelector('.send');

    const badgeEl   = document.getElementById('badge');

    // Full-height fix
    const setHeroHeight = () => { if (hero) hero.style.minHeight = `${window.innerHeight}px`; };
    setHeroHeight();
    window.addEventListener('resize', setHeroHeight);
    window.addEventListener('orientationchange', setHeroHeight);

    // Prevent dummy anchors from navigating
    document.querySelectorAll('a[href="#"], a:not([href])').forEach(a => {
      a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });
    });

    // ----- THEME handling with animated badge -----
    const getStoredTheme = () => localStorage.getItem('theme');
    const prefersDark = () => window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

    let badgeSwapToken = 0;
    function updateBadge(theme) {
      if (!badgeEl) return;
      const darkSrc  = badgeEl.dataset.dark  || badgeEl.getAttribute('src');
      const lightSrc = badgeEl.dataset.light || darkSrc;
      const target   = theme === 'light' ? lightSrc : darkSrc;
      if (badgeEl.getAttribute('src') === target) return;

      const token = ++badgeSwapToken;
      const tmp = new Image();
      tmp.src = target;
      // fade out quickly, swap, fade in with tiny pop
      badgeEl.style.opacity = '0';
      tmp.onload = () => {
        if (token !== badgeSwapToken) return; // newer swap happened
        badgeEl.setAttribute('src', target);
        requestAnimationFrame(() => {
          badgeEl.style.transform = 'scale(1.06)';
          badgeEl.style.opacity   = '1';
          setTimeout(() => { badgeEl.style.transform = 'scale(1)'; }, 240);
        });
      };
    }

    function applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('theme', theme);
      updateBadge(theme);        // swap badge with fade
      // Recenter arrow if menu is open
      positionChipArrow();
    }

    function initTheme() {
      const stored = getStoredTheme();
      const theme  = stored || (prefersDark() ? 'dark' : 'light');
      applyTheme(theme);
    }

    themeBtn?.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });

    initTheme();

    // ----- Send stub (no visual change) -----
    let onSendHandler = null;
    if (sendBtn) {
      sendBtn.setAttribute('tabindex','0');
      sendBtn.addEventListener('click', e => { e.preventDefault(); if (typeof onSendHandler === 'function') onSendHandler(); });
      sendBtn.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (typeof onSendHandler === 'function') onSendHandler(); }
      });
    }

    // ----- Chip menu helpers -----
    function positionChipArrow() {
      if (!modeMenu || !modeBtn) return;
      const menuRect = modeMenu.getBoundingClientRect();
      const chipRect = modeBtn.getBoundingClientRect();
      const x = chipRect.left + chipRect.width / 2 - menuRect.left; // px from left of menu
      modeMenu.style.setProperty('--arrow-x', `${x}px`);
    }

    function updateMenuHighlight(value) {
      if (!modeMenu) return;
      const items = Array.from(modeMenu.querySelectorAll('li[role="menuitem"]'));
      const target = items.find(li => (li.dataset.value || li.textContent).trim() === value);
      if (!target) return;
      items.forEach(li => li.classList.toggle('is-active', li === target));
      const top    = target.offsetTop;
      const height = target.offsetHeight;
      modeMenu.style.setProperty('--hl-top', `${top}px`);
      modeMenu.style.setProperty('--hl-h',   `${height}px`);
    }

    function openMenu() {
      if (!mode || !modeBtn || !modeMenu) return;
      mode.classList.add('open');
      modeBtn.setAttribute('aria-expanded','true');
      modeMenu.setAttribute('aria-hidden','false');

      const current = (modeLabel?.textContent || 'Prism').trim();
      requestAnimationFrame(() => {
        updateMenuHighlight(current);
        positionChipArrow();
      });
    }

    function closeMenu() {
      if (!mode) return;
      mode.classList.remove('open');
      modeBtn?.setAttribute('aria-expanded','false');
      modeMenu?.setAttribute('aria-hidden','true');
    }

    function toggleMenu() {
      mode?.classList.contains('open') ? closeMenu() : openMenu();
    }

    modeBtn?.addEventListener('click', e => { e.stopPropagation(); toggleMenu(); });
    modeBtn?.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleMenu(); }
      if (e.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', e => { if (mode && !mode.contains(e.target)) closeMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

    modeMenu?.addEventListener('click', e => {
      const li = e.target.closest('li[role="menuitem"]');
      if (!li) return;
      const value = (li.dataset.value || li.textContent).trim();
      if (modeLabel) modeLabel.textContent = value;
      updateMenuHighlight(value);
      positionChipArrow();
      closeMenu();
    });

    window.addEventListener('resize', positionChipArrow);
    window.addEventListener('orientationchange', positionChipArrow);

    // optional API
    window.polyUI = {
      onSend(cb){ if (typeof cb === 'function') onSendHandler = cb; },
      setMode(value){
        if (modeLabel) modeLabel.textContent = value;
        updateMenuHighlight(value);
        positionChipArrow();
      },
      setTheme(value){ applyTheme(value === 'light' ? 'light' : 'dark'); }
    };

    // Init highlight to current chip label
    const initial = (modeLabel?.textContent || 'Prism').trim();
    updateMenuHighlight(initial);
  });
})();