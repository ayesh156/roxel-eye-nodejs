import { createCustomSelect, createCustomDatePicker } from './custom-select.js';

(function () {
  // Read server-rendered options JSON embedded in EJS so the builder initializes with zero extra network round-trips.
  const optionsEl = document.getElementById('tm-options-data');
  if (!optionsEl) return;

  const options = JSON.parse(optionsEl.textContent || '{}');
  const destinations = options.destinations || [];
  const hotels = options.hotels || [];

  const daysContainer = document.getElementById('tm-days-container');
  const adultsVal = document.getElementById('tm-adults-val');
  const childrenVal = document.getElementById('tm-children-val');
  const roomsVal = document.getElementById('tm-rooms-val');

  const state = {
    startDate: '',
    days: 5,
    adults: 2,
    children: 0,
    rooms: 1,
    daySelections: [
      { day: 1, destination: 'Sigiriya', hotelId: 'sig-water' },
      { day: 2, destination: 'Kandy', hotelId: 'kan-hillside' },
      { day: 3, destination: 'Ella', hotelId: 'ell-ridge' },
      { day: 4, destination: 'Yala', hotelId: 'yal-leopard' },
    ],
    vehicleId: 'sedan',
    extraIds: [],
    paymentOption: 'advance',
  };

  // 1. Custom Calendar Date Picker
  const datePicker = createCustomDatePicker(document.getElementById('tm-start-date-picker'), {
    defaultOffsetDays: 30,
    onChange: (iso) => {
      state.startDate = iso;
    },
  });
  state.startDate = datePicker?.getValue() || '';

  // 2. Custom Duration Select (replaces native <select>)
  const durationOptions = Array.from({ length: 12 }, (_, i) => {
    const d = i + 3;
    return { value: String(d), label: `${d} days / ${d - 1} nights` };
  });

  createCustomSelect(document.getElementById('tm-days-select'), {
    options: durationOptions,
    value: '5',
    variant: 'simple',
    onChange: (val) => {
      state.days = Number(val);
      renderDayRows();
      refreshEstimate();
    },
  });

  function ensureDaySelections() {
    const neededNights = state.days - 1;
    while (state.daySelections.length < neededNights) {
      const idx = state.daySelections.length;
      const dest = destinations[idx % destinations.length];
      const hotel = hotels.find((h) => h.destination === dest) || hotels[0];
      state.daySelections.push({ day: idx + 1, destination: dest, hotelId: hotel.id });
    }
    state.daySelections = state.daySelections.slice(0, neededNights);
  }

  function renderDayRows() {
    if (!daysContainer) return;
    ensureDaySelections();
    daysContainer.innerHTML = '';

    for (let d = 1; d <= state.days; d++) {
      if (d === state.days) {
        const depRow = document.createElement('div');
        depRow.className = 'surface-elevated rounded-xl p-4 flex items-center justify-between gap-3';
        depRow.innerHTML = `
          <div>
            <span class="font-mono-clock text-[11px] text-[#d4b26a]">DAY ${d}</span>
            <p class="text-sm font-semibold mt-0.5">Departure day</p>
          </div>
          <span class="text-xs text-muted-theme text-right">Private transfer to Colombo Airport</span>
        `;
        daysContainer.appendChild(depRow);
        continue;
      }

      const sel = state.daySelections[d - 1];
      const matchingHotels = hotels.filter((h) => h.destination === sel.destination);

      const rowEl = document.createElement('div');
      rowEl.className = 'surface-elevated rounded-xl p-4';
      rowEl.innerHTML = `
        <div class="flex items-center justify-between mb-3">
          <span class="font-mono-clock text-[11px] font-semibold text-[#d4b26a]">DAY ${d} · NIGHT ${d}</span>
          <span class="text-[11px] text-muted-theme">${state.rooms} room${state.rooms > 1 ? 's' : ''}</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)] gap-3 items-start">
          <div class="tm-dest-slot min-w-0"></div>
          <div class="tm-hotel-slot min-w-0"></div>
        </div>
      `;
      daysContainer.appendChild(rowEl);

      const destSlot = rowEl.querySelector('.tm-dest-slot');
      const hotelSlot = rowEl.querySelector('.tm-hotel-slot');

      createCustomSelect(destSlot, {
        options: destinations.map((dest) => ({ value: dest, label: dest })),
        value: sel.destination,
        searchable: true,
        variant: 'destination',
        onChange: (newDest) => {
          const firstHotel = hotels.find((h) => h.destination === newDest) || hotels[0];
          state.daySelections[d - 1] = { day: d, destination: newDest, hotelId: firstHotel.id };
          renderDayRows();
          refreshEstimate();
        },
      });

      const hotelOptions = [
        ...matchingHotels.map((h) => ({
          value: h.id,
          label: h.name,
          badge: h.category,
          price: h.pricePerRoomNight,
        })),
        {
          value: 'none',
          label: 'No hotel — own arrangement',
          badge: 'Own Stay',
          price: 0,
        },
      ];

      createCustomSelect(hotelSlot, {
        options: hotelOptions,
        value: sel.hotelId,
        variant: 'hotel',
        onChange: (newHotelId) => {
          state.daySelections[d - 1].hotelId = newHotelId;
          refreshEstimate();
        },
      });
    }
  }

  function flashPrice(el, text) {
    if (!el || el.textContent === text) return;
    el.textContent = text;
    el.classList.remove('price-flash');
    void el.offsetWidth;
    el.classList.add('price-flash');
  }

  async function refreshEstimate() {
    try {
      const res = await fetch('/api/v1/tailor-made/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startDate: state.startDate,
          days: state.days,
          adults: state.adults,
          children: state.children,
          rooms: state.rooms,
          daySelections: state.daySelections,
          vehicleId: state.vehicleId,
          extraIds: state.extraIds,
          paymentOption: state.paymentOption,
        }),
      });
      const json = await res.json();
      if (!json.success) return;

      const d = json.data;
      document.getElementById('sum-nights').textContent = d.nights;
      document.getElementById('sum-rooms').textContent = d.rooms;
      document.getElementById('sum-days').textContent = d.days;
      document.getElementById('sum-acc').textContent = `$${d.accommodationTotal.toLocaleString()}`;
      document.getElementById('sum-veh').textContent = `$${d.vehicleTotal.toLocaleString()}`;
      document.getElementById('sum-ext').textContent = `$${d.extrasTotal.toLocaleString()}`;
      flashPrice(document.getElementById('sum-total'), `$${d.totalAmount.toLocaleString()}`);
      document.getElementById('sum-full-opt').textContent = `$${d.totalAmount.toLocaleString()}`;
      document.getElementById('sum-adv-opt').textContent = `$${d.advanceAmount.toLocaleString()}`;
      flashPrice(document.getElementById('sum-due-now'), `$${d.amountDueNow.toLocaleString()}`);
      document.getElementById('sum-balance').textContent = `$${d.balanceOnArrival.toLocaleString()}`;
      const mobDue = document.getElementById('mob-sum-due');
      const mobTotal = document.getElementById('mob-sum-total');
      if (mobDue) mobDue.textContent = `$${d.amountDueNow.toLocaleString()}`;
      if (mobTotal) mobTotal.textContent = `$${d.totalAmount.toLocaleString()}`;

      const badge = document.getElementById('tm-gateway-badge');
      if (badge && json.meta) {
        badge.textContent = `${json.meta.gatewayLatencyMs}ms · ${json.meta.requestId}`;
      }
    } catch (err) {
      console.error('Pricing estimate error:', err);
    }
  }

  // Steppers
  document.querySelectorAll('.tm-stepper').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-stepper');
      const delta = Number(btn.getAttribute('data-delta'));
      if (key === 'adults') {
        state.adults = Math.max(1, Math.min(16, state.adults + delta));
        if (adultsVal) adultsVal.textContent = String(state.adults);
      } else if (key === 'children') {
        state.children = Math.max(0, Math.min(12, state.children + delta));
        if (childrenVal) childrenVal.textContent = String(state.children);
      } else if (key === 'rooms') {
        state.rooms = Math.max(1, Math.min(8, state.rooms + delta));
        if (roomsVal) roomsVal.textContent = String(state.rooms);
        renderDayRows();
      }
      refreshEstimate();
    });
  });

  // Vehicle & Payment & Extras highlight states
  document.querySelectorAll('input[name="tm-vehicle"]').forEach((r) => {
    r.addEventListener('change', (e) => {
      state.vehicleId = e.target.value;
      document.querySelectorAll('.tm-option-card').forEach((card) => {
        const checked = card.querySelector('input')?.checked;
        card.classList.toggle('border-[#d4b26a]', Boolean(checked));
        card.classList.toggle('ring-1', Boolean(checked));
        card.classList.toggle('ring-[#d4b26a]/30', Boolean(checked));
      });
      refreshEstimate();
    });
  });

  document.querySelectorAll('input[name="tm-extra"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      state.extraIds = Array.from(document.querySelectorAll('input[name="tm-extra"]:checked')).map(
        (el) => el.value
      );
      document.querySelectorAll('.tm-extra-card').forEach((card) => {
        const checked = card.querySelector('input')?.checked;
        card.classList.toggle('border-[#d4b26a]', Boolean(checked));
        card.classList.toggle('ring-1', Boolean(checked));
        card.classList.toggle('ring-[#d4b26a]/30', Boolean(checked));
      });
      refreshEstimate();
    });
  });

  document.querySelectorAll('input[name="tm-payment"]').forEach((r) => {
    r.addEventListener('change', (e) => {
      state.paymentOption = e.target.value;
      document.querySelectorAll('.tm-pay-card').forEach((card) => {
        const checked = card.querySelector('input')?.checked;
        card.classList.toggle('border-[#d4b26a]', Boolean(checked));
        card.classList.toggle('ring-1', Boolean(checked));
        card.classList.toggle('ring-[#d4b26a]/30', Boolean(checked));
      });
      refreshEstimate();
    });
  });

  // Booking submit
  const form = document.getElementById('tm-booking-form');
  const confirmBox = document.getElementById('tm-confirmation');
  const errorBox = document.getElementById('tm-error');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    confirmBox?.classList.add('hidden');
    errorBox?.classList.add('hidden');

    const submitBtn = document.getElementById('tm-submit-btn');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const res = await fetch('/api/v1/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName: document.getElementById('tm-guest-name')?.value,
          guestEmail: document.getElementById('tm-guest-email')?.value,
          guestPhone: document.getElementById('tm-guest-phone')?.value,
          notes: document.getElementById('tm-guest-notes')?.value,
          startDate: state.startDate,
          days: state.days,
          adults: state.adults,
          children: state.children,
          rooms: state.rooms,
          daySelections: state.daySelections,
          vehicleId: state.vehicleId,
          extraIds: state.extraIds,
          paymentOption: state.paymentOption,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        if (errorBox) {
          errorBox.textContent = json.error || 'Could not submit booking.';
          errorBox.classList.remove('hidden');
        }
        return;
      }

      if (confirmBox) {
        confirmBox.innerHTML = `
          <p class="font-semibold text-[#d4b26a]">Booking Request Confirmed</p>
          <p class="mt-1 text-xs">Reference: <strong class="font-mono-clock">${json.data.bookingCode}</strong></p>
          <p class="mt-1 text-xs text-muted-theme">Amount due (${json.data.estimate.paymentOption === 'advance' ? '50% advance' : 'Full'}): <strong class="font-mono-clock">$${json.data.estimate.amountDueNow.toLocaleString()}</strong></p>
          <p class="mt-1 text-[11px] font-mono-clock text-muted-theme">Gateway Request ID: ${json.meta.requestId}</p>
        `;
        confirmBox.classList.remove('hidden');
      }
    } catch {
      if (errorBox) {
        errorBox.textContent = 'Network error while reaching API Gateway.';
        errorBox.classList.remove('hidden');
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  renderDayRows();
  refreshEstimate();
})();
