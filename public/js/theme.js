(function () {
  const html = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle-btn');
  const knob = document.getElementById('theme-knob');
  const sunIcon = document.getElementById('theme-icon-sun');
  const moonIcon = document.getElementById('theme-icon-moon');
  const trackStars = document.getElementById('theme-track-stars');

  // Guard flag prevents feedback loops when hero-clock.js and theme.js sync across custom events.
  let syncingFromTime = false;

  function applyThemeVisuals(theme) {
    html.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('serendia-theme', theme);
    } catch (e) {}

    if (theme === 'light') {
      sunIcon?.classList.remove('hidden');
      moonIcon?.classList.add('hidden');
      if (knob) knob.style.transform = 'translateX(0px)';
      if (toggleBtn) {
        toggleBtn.style.background = 'linear-gradient(135deg, #f3e1ab 0%, #d4b26a 100%)';
      }
      if (trackStars) trackStars.style.opacity = '0';
    } else {
      sunIcon?.classList.add('hidden');
      moonIcon?.classList.remove('hidden');
      if (knob) knob.style.transform = 'translateX(26px)';
      if (toggleBtn) {
        toggleBtn.style.background = 'linear-gradient(135deg, #0b192c 0%, #162f49 100%)';
      }
      if (trackStars) trackStars.style.opacity = '1';
    }
  }

  const initial = html.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  applyThemeVisuals(initial);

  // User clicks Navbar Theme Toggle -> update theme AND notify Hero Clock
  toggleBtn?.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyThemeVisuals(next);
    try {
      localStorage.setItem('serendia-hero-sync', next);
    } catch (e) {}
    window.dispatchEvent(new CustomEvent('serendia:theme-change', { detail: { theme: next, source: 'navbar' } }));
  });

  // Hero Time Scrubber / LIVE clock notifies Theme
  window.addEventListener('serendia:time-change', (e) => {
    if (syncingFromTime) return;
    const minutes = e.detail?.minutes;
    if (typeof minutes !== 'number') return;

    // Day/Dawn: 05:30 (330) to 18:29 (1109) -> Light Mode
    // Night/Dusk: 18:30 (1110) to 05:29 (329) -> Dark Mode
    const desiredTheme = minutes >= 330 && minutes < 1110 ? 'light' : 'dark';
    const currentTheme = html.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    if (desiredTheme !== currentTheme) {
      syncingFromTime = true;
      applyThemeVisuals(desiredTheme);
      syncingFromTime = false;
    }
  });

  // Navbar scroll glass state
  const navbar = document.getElementById('site-navbar');
  if (navbar) {
    const isHero = navbar.getAttribute('data-hero-page') === 'true';
    const updateNav = () => {
      if (!isHero || window.scrollY > 48) {
        navbar.classList.add('is-scrolled');
      } else {
        navbar.classList.remove('is-scrolled');
      }
    };
    updateNav();
    window.addEventListener('scroll', updateNav, { passive: true });
  }

  // Mobile drawer
  const drawer = document.getElementById('mobile-drawer');
  const openBtn = document.getElementById('mobile-menu-open');
  const closeBtn = document.getElementById('mobile-menu-close');
  const backdrop = document.getElementById('mobile-drawer-backdrop');

  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('hidden', !open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
  }

  openBtn?.addEventListener('click', () => setDrawer(true));
  closeBtn?.addEventListener('click', () => setDrawer(false));
  backdrop?.addEventListener('click', () => setDrawer(false));
})();
