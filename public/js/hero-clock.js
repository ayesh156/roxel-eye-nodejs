(function () {
  const skyBackdrop = document.getElementById('hero-sky-backdrop');
  const starsCanvas = document.getElementById('stars-canvas');
  const celestialMoon = document.getElementById('celestial-moon');
  const celestialSun = document.getElementById('celestial-sun');
  const celestialSunGlow = document.getElementById('celestial-sun-glow');

  const plateDay = document.getElementById('plate-day');
  const plateDawn = document.getElementById('plate-dawn');
  const plateDusk = document.getElementById('plate-dusk');
  const plateNight = document.getElementById('plate-night');

  const lightBeamFx = document.getElementById('light-beam-fx');
  const mistFx = document.getElementById('mist-fx');
  const firefliesCanvas = document.getElementById('fireflies-canvas');

  const clockEl = document.getElementById('hero-clock-display');
  const phaseBadge = document.getElementById('hero-phase-badge');
  const liveDot = document.getElementById('hero-live-dot');
  const slider = document.getElementById('hero-time-slider');
  const presetBtns = document.querySelectorAll('.hero-preset-btn');

  if (!plateDay || !slider) return;

  let mode = 'live';
  let currentMinutes = 660;
  let activeTween = null;
  let suppressTimeDispatch = false;
  const tweenState = { minutes: 660 };

  const cosineEase = (t) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, t)));
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpRgb = (c1, c2, t) =>
    `rgb(${Math.round(lerp(c1[0], c2[0], t))}, ${Math.round(lerp(c1[1], c2[1], t))}, ${Math.round(lerp(c1[2], c2[2], t))})`;

  const SKY_KEYS = [
    { min: 0,    top: [5, 12, 24],    mid: [14, 32, 57],   bot: [20, 44, 72] },
    { min: 285,  top: [5, 12, 24],    mid: [14, 32, 57],   bot: [20, 44, 72] },
    { min: 365,  top: [58, 86, 134],  mid: [188, 132, 132],bot: [242, 186, 146] },
    { min: 540,  top: [64, 146, 212], mid: [132, 192, 232],bot: [194, 224, 242] },
    { min: 930,  top: [64, 146, 212], mid: [132, 192, 232],bot: [194, 224, 242] },
    { min: 1035, top: [64, 92, 128],  mid: [196, 134, 96], bot: [242, 172, 108] },
    { min: 1170, top: [5, 12, 24],    mid: [14, 32, 57],   bot: [20, 44, 72] },
    { min: 1440, top: [5, 12, 24],    mid: [14, 32, 57],   bot: [20, 44, 72] },
  ];

  // Anchor live time to Sri Lanka's Colombo desk (UTC+05:30) regardless of visitor browser timezone.
  function getColomboMinutes() {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Colombo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const h = Number(parts.find((p) => p.type === 'hour')?.value || 12);
    const m = Number(parts.find((p) => p.type === 'minute')?.value || 0);
    return h * 60 + m;
  }

  function formatHHMM(totalMinutes) {
    const mins = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
    const h = String(Math.floor(mins / 60)).padStart(2, '0');
    const m = String(mins % 60).padStart(2, '0');
    return `${h}:${m}`;
  }

  function getPhaseLabel(minutes) {
    if (minutes >= 285 && minutes < 435) return 'DAWN';
    if (minutes >= 435 && minutes < 975) return 'DAYLIGHT';
    if (minutes >= 975 && minutes < 1125) return 'DUSK';
    return 'NIGHT';
  }

  function computePlateWeights(m) {
    let night = 0, dawn = 0, day = 0, dusk = 0;
    if (m < 285) {
      night = 1;
    } else if (m < 390) {
      const t = cosineEase((m - 285) / 105);
      night = 1 - t;
      dawn = t;
    } else if (m < 540) {
      const t = cosineEase((m - 390) / 150);
      dawn = 1 - t;
      day = t;
    } else if (m < 930) {
      day = 1;
    } else if (m < 1050) {
      const t = cosineEase((m - 930) / 120);
      day = 1 - t;
      dusk = t;
    } else if (m < 1170) {
      const t = cosineEase((m - 1050) / 120);
      dusk = 1 - t;
      night = t;
    } else {
      night = 1;
    }
    return { night, dawn, day, dusk };
  }

  function renderTime(minutes) {
    currentMinutes = ((minutes % 1440) + 1440) % 1440;
    tweenState.minutes = currentMinutes;

    const { night, dawn, day, dusk } = computePlateWeights(currentMinutes);

    // Layer 3: Pixel-locked plates
    plateNight.style.opacity = night.toFixed(3);
    plateDawn.style.opacity = dawn.toFixed(3);
    plateDay.style.opacity = day.toFixed(3);
    plateDusk.style.opacity = dusk.toFixed(3);

    // Layer 1: Dynamic 24-Hour Sky Gradient
    if (skyBackdrop) {
      let k0 = SKY_KEYS[0], k1 = SKY_KEYS[1];
      for (let i = 0; i < SKY_KEYS.length - 1; i++) {
        if (currentMinutes >= SKY_KEYS[i].min && currentMinutes <= SKY_KEYS[i + 1].min) {
          k0 = SKY_KEYS[i];
          k1 = SKY_KEYS[i + 1];
          break;
        }
      }
      const st = (currentMinutes - k0.min) / Math.max(1, k1.min - k0.min);
      skyBackdrop.style.background = `linear-gradient(180deg, ${lerpRgb(k0.top, k1.top, st)} 0%, ${lerpRgb(k0.mid, k1.mid, st)} 56%, ${lerpRgb(k0.bot, k1.bot, st)} 100%)`;
    }

    // Layer 1 & 2: Stars, Moon, Sun
    const starVis = night * 0.95;
    if (starsCanvas) starsCanvas.style.opacity = starVis.toFixed(3);
    if (celestialMoon) celestialMoon.style.opacity = night.toFixed(3);

    const sunVis = Math.max(dawn, day * 0.55, dusk);
    if (celestialSun) celestialSun.style.opacity = sunVis.toFixed(3);
    if (celestialSunGlow) {
      const topPct = day > 0.5 ? 10 : dawn > 0.3 || dusk > 0.3 ? 22 : 16;
      celestialSunGlow.style.top = `${topPct}%`;
      celestialSunGlow.style.background =
        dusk > 0.35
          ? 'radial-gradient(circle, rgba(255, 168, 92, 0.62) 0%, rgba(235, 108, 64, 0.24) 46%, transparent 75%)'
          : dawn > 0.35
          ? 'radial-gradient(circle, rgba(255, 206, 152, 0.56) 0%, rgba(242, 154, 134, 0.22) 46%, transparent 75%)'
          : 'radial-gradient(circle, rgba(255, 236, 186, 0.45) 0%, rgba(255, 210, 140, 0.14) 46%, transparent 75%)';
    }

    // Layer 4: Directional Beam, Mist, Fireflies
    if (lightBeamFx) {
      const beamOp = night * 0.85 + dawn * 0.65 + dusk * 0.75 + day * 0.25;
      lightBeamFx.style.opacity = Math.min(1, beamOp).toFixed(3);
      lightBeamFx.style.background =
        night > 0.45
          ? 'radial-gradient(ellipse at 74% 26%, rgba(162, 206, 255, 0.26) 0%, transparent 56%)'
          : 'radial-gradient(ellipse at 76% 28%, rgba(255, 202, 128, 0.26) 0%, transparent 58%)';
    }
    if (mistFx) mistFx.style.opacity = Math.max(dawn, dusk * 0.65).toFixed(3);
    if (firefliesCanvas) firefliesCanvas.style.opacity = night.toFixed(3);

    if (clockEl) clockEl.textContent = formatHHMM(currentMinutes);
    if (phaseBadge) phaseBadge.textContent = getPhaseLabel(currentMinutes);
    slider.value = String(Math.round(currentMinutes));

    if (!suppressTimeDispatch) {
      window.dispatchEvent(new CustomEvent('serendia:time-change', { detail: { minutes: currentMinutes } }));
    }
  }

  function animateToMinute(targetMinutes, suppressSync = false) {
    if (activeTween) {
      if (typeof activeTween.kill === 'function') activeTween.kill();
      else cancelAnimationFrame(activeTween);
      activeTween = null;
    }

    const startVal = currentMinutes;
    let delta = targetMinutes - startVal;
    if (delta > 720) delta -= 1440;
    if (delta < -720) delta += 1440;
    const endVal = startVal + delta;

    if (typeof window.gsap !== 'undefined') {
      tweenState.minutes = startVal;
      activeTween = window.gsap.to(tweenState, {
        minutes: endVal,
        duration: 1.1,
        ease: 'power2.inOut',
        onUpdate: () => {
          suppressTimeDispatch = suppressSync;
          renderTime(tweenState.minutes);
          suppressTimeDispatch = false;
        },
        onComplete: () => {
          activeTween = null;
        },
      });
    } else {
      const startTime = performance.now();
      const duration = 1100;
      function step(now) {
        const p = Math.min(1, (now - startTime) / duration);
        const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        suppressTimeDispatch = suppressSync;
        renderTime(startVal + delta * eased);
        suppressTimeDispatch = false;
        if (p < 1) activeTween = requestAnimationFrame(step);
      }
      activeTween = requestAnimationFrame(step);
    }
  }

  function setActivePreset(name) {
    presetBtns.forEach((btn) => {
      const active = btn.getAttribute('data-preset') === name;
      btn.classList.toggle('is-active', active);
      btn.classList.toggle('bg-[#f5f1e8]', active);
      btn.classList.toggle('text-[#0b1d1c]', active);
      btn.classList.toggle('border-[#f5f1e8]', active);
      btn.classList.toggle('shadow-md', active);
      btn.classList.toggle('text-[#f5f1e8]/80', !active);
      btn.classList.toggle('border-white/15', !active);
    });
    if (liveDot) {
      liveDot.classList.toggle('animate-pulse', name === 'live');
      liveDot.style.opacity = name === 'live' ? '1' : '0.45';
    }
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-preset');
      setActivePreset(preset);
      if (preset === 'live') {
        mode = 'live';
        try {
          localStorage.removeItem('serendia-hero-sync');
        } catch (e) {}
        animateToMinute(getColomboMinutes());
        return;
      }
      mode = 'manual';
      const map = { dawn: 370, day: 660, dusk: 1017, night: 1275 };
      animateToMinute(map[preset] ?? 660);
    });
  });

  slider.addEventListener('input', () => {
    if (activeTween && typeof activeTween.kill === 'function') activeTween.kill();
    mode = 'manual';
    setActivePreset('manual');
    renderTime(Number(slider.value));
  });

  // Two-way sync: Navbar Sun/Moon Toggle -> Hero Scene & Scrubber
  window.addEventListener('serendia:theme-change', (e) => {
    const theme = e.detail?.theme;
    mode = 'manual';
    if (theme === 'dark') {
      setActivePreset('night');
      animateToMinute(1275, true); // 21:15 NIGHT
    } else if (theme === 'light') {
      setActivePreset('day');
      animateToMinute(660, true); // 11:00 DAY
    }
  });

  // Upper-Sky Twinkling Stars Canvas (z-1, behind Sigiriya rock)
  const sCtx = starsCanvas?.getContext('2d');
  const fCtx = firefliesCanvas?.getContext('2d');
  let sw = 0, sh = 0, fw = 0, fh = 0;

  const stars = Array.from({ length: 68 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.44,
    r: Math.random() * 1.3 + 0.4,
    phase: Math.random() * Math.PI * 2,
  }));

  const fireflies = Array.from({ length: 30 }, () => ({
    x: Math.random(),
    y: 0.56 + Math.random() * 0.38,
    vx: (Math.random() - 0.5) * 0.00035,
    vy: (Math.random() - 0.5) * 0.00025,
    r: Math.random() * 2.1 + 1.2,
    phase: Math.random() * Math.PI * 2,
  }));

  function resizeCanvases() {
    if (starsCanvas) {
      sw = starsCanvas.width = starsCanvas.offsetWidth;
      sh = starsCanvas.height = starsCanvas.offsetHeight;
    }
    if (firefliesCanvas) {
      fw = firefliesCanvas.width = firefliesCanvas.offsetWidth;
      fh = firefliesCanvas.height = firefliesCanvas.offsetHeight;
    }
  }
  resizeCanvases();
  window.addEventListener('resize', resizeCanvases);

  function tickFx(t) {
    if (sCtx && Number(starsCanvas?.style.opacity || 0) > 0.03) {
      sCtx.clearRect(0, 0, sw, sh);
      stars.forEach((s) => {
        const alpha = 0.25 + 0.7 * (0.5 + 0.5 * Math.sin(t * 0.0022 + s.phase));
        sCtx.fillStyle = `rgba(235, 244, 255, ${alpha})`;
        sCtx.beginPath();
        sCtx.arc(s.x * sw, s.y * sh, s.r, 0, Math.PI * 2);
        sCtx.fill();
      });
    }

    if (fCtx && Number(firefliesCanvas?.style.opacity || 0) > 0.03) {
      fCtx.clearRect(0, 0, fw, fh);
      fireflies.forEach((f) => {
        f.x = (f.x + f.vx + 1) % 1;
        f.y = Math.max(0.54, Math.min(0.95, f.y + f.vy));
        const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.0042 + f.phase));
        const gx = f.x * fw;
        const gy = f.y * fh;

        const grad = fCtx.createRadialGradient(gx, gy, 0, gx, gy, f.r * 4.5);
        grad.addColorStop(0, `rgba(226, 214, 118, ${glow})`);
        grad.addColorStop(1, 'rgba(226, 214, 118, 0)');
        fCtx.fillStyle = grad;
        fCtx.beginPath();
        fCtx.arc(gx, gy, f.r * 4.5, 0, Math.PI * 2);
        fCtx.fill();

        fCtx.fillStyle = `rgba(248, 244, 190, ${glow})`;
        fCtx.beginPath();
        fCtx.arc(gx, gy, f.r * 0.75, 0, Math.PI * 2);
        fCtx.fill();
      });
    }

    requestAnimationFrame(tickFx);
  }
  requestAnimationFrame(tickFx);

  // Initial state: respect explicit theme choice from another page, otherwise LIVE Asia/Colombo
  let savedSync = null;
  try {
    savedSync = localStorage.getItem('serendia-hero-sync');
  } catch (e) {}

  if (savedSync === 'dark') {
    mode = 'manual';
    setActivePreset('night');
    renderTime(1275);
  } else if (savedSync === 'light') {
    mode = 'manual';
    setActivePreset('day');
    renderTime(660);
  } else {
    mode = 'live';
    setActivePreset('live');
    renderTime(getColomboMinutes());
  }

  setInterval(() => {
    if (mode === 'live') {
      renderTime(getColomboMinutes());
    }
  }, 15000);
})();
