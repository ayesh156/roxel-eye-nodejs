const DESTINATION_REGIONS = {
  Anuradhapura: 'Ancient Capital',
  Colombo: 'Coastal Capital',
  Dambulla: 'Cultural Triangle',
  Ella: 'Uva Highlands',
  Galle: 'Southern Fort',
  Kandy: 'Royal Capital',
  Mirissa: 'Indian Ocean',
  'Nuwara Eliya': 'Tea Country',
  Polonnaruwa: 'Medieval Kingdom',
  Sigiriya: 'Cultural Triangle',
  Udawalawe: 'Elephant Plains',
  Yala: 'Deep South Safari',
};

let activePopoverCloser = null;

function closeActivePopover() {
  if (activePopoverCloser) {
    activePopoverCloser.close();
  }
}

document.addEventListener('click', (e) => {
  if (
    activePopoverCloser &&
    !activePopoverCloser.trigger.contains(e.target) &&
    !activePopoverCloser.popover.contains(e.target)
  ) {
    closeActivePopover();
  }
});

window.addEventListener('resize', closeActivePopover);

function positionPortalPopover(triggerEl, popoverEl, minWidthPx) {
  const rect = triggerEl.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const margin = 12;

  const targetWidth = Math.min(Math.max(rect.width, minWidthPx), 360, vw - margin * 2);
  popoverEl.style.width = `${targetWidth}px`;

  // Measure height
  const popHeight = Math.min(popoverEl.scrollHeight || 280, 320);
  const spaceBelow = vh - rect.bottom - margin;
  const spaceAbove = rect.top - margin;

  let top = rect.bottom + 6;
  if (spaceBelow < popHeight && spaceAbove > spaceBelow) {
    top = Math.max(margin, rect.top - popHeight - 6);
  }

  let left = rect.left;
  if (left + targetWidth > vw - margin) {
    left = Math.max(margin, vw - margin - targetWidth);
  }
  if (left < margin) left = margin;

  popoverEl.style.position = 'fixed';
  popoverEl.style.top = `${top}px`;
  popoverEl.style.left = `${left}px`;
}

export function createCustomSelect(container, config) {
  if (!container) return null;
  const {
    options = [],
    value = '',
    searchable = false,
    placeholder = 'Select...',
    variant = 'simple',
    onChange = () => {},
  } = config;

  let currentValue = value;
  let searchQuery = '';
  let focusedIndex = -1;

  container.innerHTML = '';
  container.classList.add('relative', 'min-w-0');

  const hiddenInput = document.createElement('input');
  hiddenInput.type = 'hidden';
  hiddenInput.value = currentValue;
  container.appendChild(hiddenInput);

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className =
    'cs-trigger w-full min-w-0 flex items-center justify-between gap-2 rounded-xl border border-theme bg-[var(--bg-card)]/95 px-3.5 py-2.5 text-left text-xs backdrop-blur-md transition hover:border-[#d4b26a]/60 focus:border-[#d4b26a] focus:outline-none';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');

  const triggerLabel = document.createElement('div');
  triggerLabel.className = 'min-w-0 flex-1 flex items-center justify-between gap-2';

  const chevron = document.createElement('span');
  chevron.className = 'cs-chevron shrink-0 text-muted-theme';
  chevron.innerHTML = `<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>`;

  trigger.appendChild(triggerLabel);
  trigger.appendChild(chevron);
  container.appendChild(trigger);

  // Portal popover attached to document.body so card borders/overflow never clip it
  const popover = document.createElement('div');
  popover.className =
    'cs-popover fixed z-[90] min-w-[260px] max-w-[min(360px,calc(100vw-2rem))] rounded-2xl border border-theme bg-[var(--bg-card)] shadow-2xl backdrop-blur-xl overflow-hidden';
  popover.setAttribute('role', 'listbox');
  document.body.appendChild(popover);

  let searchInput = null;
  if (searchable) {
    const searchWrap = document.createElement('div');
    searchWrap.className = 'p-2 border-b border-theme';
    searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Search destination...';
    searchInput.className =
      'w-full rounded-lg border border-theme bg-transparent px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-muted-theme focus:border-[#d4b26a] focus:outline-none';
    searchWrap.appendChild(searchInput);
    popover.appendChild(searchWrap);
  }

  const listEl = document.createElement('div');
  listEl.className = 'cs-scroll max-h-64 overflow-y-auto p-1.5 space-y-0.5';
  popover.appendChild(listEl);

  function renderTrigger() {
    const selected = options.find((o) => o.value === currentValue);
    if (!selected) {
      triggerLabel.innerHTML = `<span class="text-muted-theme">${placeholder}</span>`;
      return;
    }
    if (variant === 'hotel') {
      const priceHtml =
        selected.price != null
          ? `<span class="shrink-0 font-mono-clock text-[11px] font-medium text-[#d4b26a] tabular-nums">${selected.price === 0 ? '$0' : `$${selected.price}/night`}</span>`
          : '';
      triggerLabel.innerHTML = `
        <span class="min-w-0 truncate font-medium text-[var(--text-primary)]">${selected.label}</span>
        ${priceHtml}
      `;
    } else {
      triggerLabel.innerHTML = `<span class="min-w-0 truncate font-medium text-[var(--text-primary)]">${selected.label}</span>`;
    }
  }

  function renderList() {
    const filtered = options.filter((o) =>
      o.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (DESTINATION_REGIONS[o.label] || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    listEl.innerHTML = '';
    if (!filtered.length) {
      listEl.innerHTML = `<p class="px-3 py-2 text-xs text-muted-theme">No matches found</p>`;
      return;
    }

    filtered.forEach((opt, idx) => {
      const isSelected = opt.value === currentValue;
      const item = document.createElement('button');
      item.type = 'button';
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      item.className = `w-full rounded-xl px-3 py-2 text-left transition flex items-center gap-2.5 ${
        isSelected
          ? 'bg-[#d4b26a]/15 text-[var(--text-primary)]'
          : 'hover:bg-[var(--bg-elevated)] text-[var(--text-primary)]'
      } ${idx === focusedIndex ? 'ring-1 ring-[#d4b26a]/60' : ''}`;

      const checkCol = `<span class="w-4 shrink-0 flex items-center justify-center">${
        isSelected
          ? `<svg class="h-3.5 w-3.5 text-[#d4b26a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 6 9 17l-5-5"/></svg>`
          : ''
      }</span>`;

      if (variant === 'destination') {
        const region = DESTINATION_REGIONS[opt.label] || '';
        item.innerHTML = `
          ${checkCol}
          <div class="min-w-0 flex-1">
            <p class="text-sm font-medium truncate leading-tight">${opt.label}</p>
            <p class="text-[11px] text-muted-theme truncate mt-0.5">${region}</p>
          </div>
        `;
      } else if (variant === 'hotel') {
        const priceStr = opt.price != null ? `$${opt.price} / night` : '';
        item.innerHTML = `
          ${checkCol}
          <div class="min-w-0 flex-1">
            <p class="text-xs sm:text-sm font-medium truncate leading-tight">${opt.label}</p>
            ${opt.badge ? `<p class="text-[11px] text-muted-theme truncate mt-0.5">${opt.badge}</p>` : ''}
          </div>
          <span class="shrink-0 text-right tabular-nums font-mono-clock text-xs font-medium text-[#d4b26a]">${priceStr}</span>
        `;
      } else {
        item.innerHTML = `
          ${checkCol}
          <span class="min-w-0 flex-1 text-xs sm:text-sm font-medium truncate">${opt.label}</span>
        `;
      }

      item.addEventListener('click', (e) => {
        e.stopPropagation();
        currentValue = opt.value;
        hiddenInput.value = currentValue;
        renderTrigger();
        close();
        onChange(currentValue, opt);
      });

      listEl.appendChild(item);
    });
  }

  function open() {
    if (activePopoverCloser && activePopoverCloser.trigger !== trigger) {
      closeActivePopover();
    }
    searchQuery = '';
    if (searchInput) searchInput.value = '';
    focusedIndex = -1;
    renderList();
    positionPortalPopover(trigger, popover, 260);
    popover.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    activePopoverCloser = { trigger, popover, close };
    if (searchInput) {
      setTimeout(() => searchInput.focus(), 30);
    }
  }

  function close() {
    popover.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    if (activePopoverCloser?.trigger === trigger) {
      activePopoverCloser = null;
    }
  }

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (popover.classList.contains('is-open')) close();
    else open();
  });

  trigger.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!popover.classList.contains('is-open')) open();
    }
  });

  searchInput?.addEventListener('input', () => {
    searchQuery = searchInput.value;
    focusedIndex = 0;
    renderList();
  });

  renderTrigger();
  return {
    getValue: () => currentValue,
    setValue: (v) => {
      currentValue = v;
      hiddenInput.value = v;
      renderTrigger();
    },
    destroy: () => {
      popover.remove();
    },
  };
}

export function createCustomDatePicker(container, config) {
  if (!container) return null;
  const initialIso =
    config.value ||
    (() => {
      const d = new Date();
      d.setDate(d.getDate() + (config.defaultOffsetDays || 30));
      return d.toISOString().slice(0, 10);
    })();

  let selectedIso = initialIso;
  const parts = selectedIso.split('-').map(Number);
  let viewYear = parts[0];
  let viewMonth = parts[1] - 1;

  container.innerHTML = '';
  container.classList.add('relative', 'min-w-0');

  const hiddenInput = document.createElement('input');
  hiddenInput.type = 'hidden';
  hiddenInput.id = config.inputId || '';
  hiddenInput.value = selectedIso;
  container.appendChild(hiddenInput);

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className =
    'cs-trigger w-full min-w-0 flex items-center justify-between gap-2 rounded-xl border border-theme bg-[var(--bg-card)]/95 px-4 py-2.5 text-left text-sm backdrop-blur-md transition hover:border-[#d4b26a]/60 focus:border-[#d4b26a] focus:outline-none';
  trigger.setAttribute('aria-expanded', 'false');

  const labelSpan = document.createElement('span');
  labelSpan.className = 'truncate';
  const iconSpan = document.createElement('span');
  iconSpan.className = 'text-[#d4b26a] shrink-0';
  iconSpan.innerHTML = `<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`;
  trigger.appendChild(labelSpan);
  trigger.appendChild(iconSpan);
  container.appendChild(trigger);

  const popover = document.createElement('div');
  popover.className =
    'cs-popover fixed z-[90] w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-theme bg-[var(--bg-card)] p-4 shadow-2xl backdrop-blur-xl';
  document.body.appendChild(popover);

  function formatDisplay(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function renderCalendar() {
    const monthName = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const todayIso = new Date().toISOString().slice(0, 10);

    let cells = '';
    for (let i = 0; i < firstDay; i++) {
      cells += `<span></span>`;
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isPast = iso < todayIso;
      const isSelected = iso === selectedIso;
      cells += `
        <button
          type="button"
          data-iso="${iso}"
          ${isPast ? 'disabled' : ''}
          class="cal-day h-8 w-8 rounded-full text-xs tabular-nums transition flex items-center justify-center ${
            isSelected
              ? 'bg-[#d4b26a] text-[#0b1d1c] font-semibold'
              : isPast
              ? 'opacity-25 cursor-not-allowed'
              : 'hover:bg-[#d4b26a]/20'
          }"
        >${day}</button>
      `;
    }

    popover.innerHTML = `
      <div class="flex items-center justify-between mb-3">
        <button type="button" class="cal-prev h-7 w-7 rounded-full border border-theme text-xs hover:border-[#d4b26a]">←</button>
        <span class="font-serif-editorial text-base font-medium">${monthName}</span>
        <button type="button" class="cal-next h-7 w-7 rounded-full border border-theme text-xs hover:border-[#d4b26a]">→</button>
      </div>
      <div class="grid grid-cols-7 gap-1 text-center text-[10px] text-muted-theme mb-1.5">
        <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
      </div>
      <div class="grid grid-cols-7 gap-1 justify-items-center">${cells}</div>
    `;

    popover.querySelector('.cal-prev')?.addEventListener('click', (e) => {
      e.stopPropagation();
      viewMonth--;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear--;
      }
      renderCalendar();
    });

    popover.querySelector('.cal-next')?.addEventListener('click', (e) => {
      e.stopPropagation();
      viewMonth++;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear++;
      }
      renderCalendar();
    });

    popover.querySelectorAll('.cal-day:not([disabled])').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedIso = btn.getAttribute('data-iso');
        hiddenInput.value = selectedIso;
        labelSpan.textContent = formatDisplay(selectedIso);
        close();
        if (config.onChange) config.onChange(selectedIso);
      });
    });
  }

  function open() {
    if (activePopoverCloser && activePopoverCloser.trigger !== trigger) {
      closeActivePopover();
    }
    renderCalendar();
    positionPortalPopover(trigger, popover, 288);
    popover.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    activePopoverCloser = { trigger, popover, close };
  }

  function close() {
    popover.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    if (activePopoverCloser?.trigger === trigger) {
      activePopoverCloser = null;
    }
  }

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (popover.classList.contains('is-open')) close();
    else open();
  });

  labelSpan.textContent = formatDisplay(selectedIso);
  return {
    getValue: () => selectedIso,
  };
}
