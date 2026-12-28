import { createCustomDatePicker } from './custom-select.js';

(function () {
  // 1. Lightbox Modal with smooth fade/scale transition
  const galleryEl = document.getElementById('tour-gallery-data');
  const lightbox = document.getElementById('tour-lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCaption = document.getElementById('lb-caption');
  const lbLocation = document.getElementById('lb-location');
  const lbCounter = document.getElementById('lb-counter');

  if (galleryEl && lightbox) {
    const photos = JSON.parse(galleryEl.textContent || '[]');
    let current = 0;

    function showPhoto(index) {
      if (!photos.length) return;
      current = (index + photos.length) % photos.length;
      const p = photos[current];
      if (lbImg) {
        lbImg.style.opacity = '0.25';
        lbImg.style.transform = 'scale(0.97)';
        setTimeout(() => {
          lbImg.setAttribute('src', p.src);
          lbImg.setAttribute('alt', p.caption);
          lbImg.style.transition = 'opacity 0.28s ease, transform 0.32s ease';
          lbImg.style.opacity = '1';
          lbImg.style.transform = 'scale(1)';
        }, 120);
      }
      if (lbCaption) lbCaption.textContent = p.caption;
      if (lbLocation) lbLocation.textContent = p.location;
      if (lbCounter) lbCounter.textContent = `${current + 1} / ${photos.length}`;
    }

    function openLightbox(idx) {
      showPhoto(idx);
      lightbox.classList.remove('hidden');
      lightbox.setAttribute('aria-hidden', 'false');
    }

    function closeLightbox() {
      lightbox.classList.add('hidden');
      lightbox.setAttribute('aria-hidden', 'true');
    }

    document.getElementById('open-lightbox-btn')?.addEventListener('click', () => openLightbox(0));
    document.querySelectorAll('.lightbox-trigger').forEach((el) => {
      el.addEventListener('click', () => {
        openLightbox(Number(el.getAttribute('data-photo-index') || 0));
      });
    });

    document.getElementById('lb-close')?.addEventListener('click', closeLightbox);
    document.getElementById('lb-prev')?.addEventListener('click', () => showPhoto(current - 1));
    document.getElementById('lb-next')?.addEventListener('click', () => showPhoto(current + 1));

    document.addEventListener('keydown', (e) => {
      if (lightbox.classList.contains('hidden')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPhoto(current - 1);
      if (e.key === 'ArrowRight') showPhoto(current + 1);
    });
  }

  // 2. Smooth Grid-Template-Rows Day-by-Day Accordions + Chevron Rotation
  const toggles = document.querySelectorAll('.itinerary-toggle');
  toggles.forEach((btn) => {
    btn.addEventListener('click', () => {
      const body = btn.nextElementSibling;
      const chevron = btn.querySelector('.itinerary-chevron');
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      body?.classList.toggle('is-open', !expanded);
      chevron?.classList.toggle('rotate-180', !expanded);
    });
  });

  const expandAllBtn = document.getElementById('expand-all-days');
  let allExpanded = false;
  expandAllBtn?.addEventListener('click', () => {
    allExpanded = !allExpanded;
    toggles.forEach((btn) => {
      btn.setAttribute('aria-expanded', allExpanded ? 'true' : 'false');
      btn.nextElementSibling?.classList.toggle('is-open', allExpanded);
      btn.querySelector('.itinerary-chevron')?.classList.toggle('rotate-180', allExpanded);
    });
    expandAllBtn.textContent = allExpanded ? 'COLLAPSE ALL' : 'EXPAND ALL';
  });

  // 3. Tour Inquiry Form with Custom Date Picker -> POST /api/v1/bookings/inquiry
  const form = document.getElementById('tour-inquiry-form');
  const datePicker = createCustomDatePicker(document.getElementById('inq-date-picker'), {
    defaultOffsetDays: 45,
  });

  let adults = 2;
  let children = 0;

  document.querySelectorAll('.inq-stepper').forEach((btn) => {
    btn.addEventListener('click', () => {
      const field = btn.getAttribute('data-inq-step');
      const delta = Number(btn.getAttribute('data-delta'));
      if (field === 'adults') {
        adults = Math.max(1, Math.min(16, adults + delta));
        document.getElementById('inq-adults').textContent = String(adults);
      } else {
        children = Math.max(0, Math.min(12, children + delta));
        document.getElementById('inq-children').textContent = String(children);
      }
    });
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const okBox = document.getElementById('inq-success');
    const errBox = document.getElementById('inq-error');
    okBox?.classList.add('hidden');
    errBox?.classList.add('hidden');

    try {
      const res = await fetch('/api/v1/bookings/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tourSlug: form.getAttribute('data-tour-slug'),
          preferredDate: datePicker?.getValue() || new Date().toISOString().slice(0, 10),
          adults,
          children,
          guestName: document.getElementById('inq-name')?.value,
          guestEmail: document.getElementById('inq-email')?.value,
          notes: document.getElementById('inq-notes')?.value,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        if (errBox) {
          errBox.textContent = json.error || 'Could not submit inquiry.';
          errBox.classList.remove('hidden');
        }
        return;
      }
      if (okBox) {
        okBox.innerHTML = `
          <p class="font-semibold text-[#d4b26a]">Inquiry Received</p>
          <p class="mt-1">Reference: <strong class="font-mono-clock">${json.data.inquiryCode}</strong></p>
          <p class="mt-1 text-muted-theme">Request ID: ${json.meta.requestId}</p>
        `;
        okBox.classList.remove('hidden');
      }
    } catch {
      if (errBox) {
        errBox.textContent = 'Network error contacting API Gateway.';
        errBox.classList.remove('hidden');
      }
    }
  });
})();
