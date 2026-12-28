(function () {
  // 1. Expanding Vertical Destination Cards (01-06)
  const cards = document.querySelectorAll('.dest-accordion-card');
  cards.forEach((card) => {
    const activate = () => {
      cards.forEach((c) => c.classList.remove('is-active'));
      card.classList.add('is-active');
    };
    card.addEventListener('mouseenter', activate);
    card.addEventListener('click', activate);
    card.addEventListener('focus', activate);
  });

  // 2. Experiences Split Showcase (01-06) with grid-template-rows + stacked image crossfade
  const expBtns = document.querySelectorAll('.exp-item-btn');
  const stackImgs = document.querySelectorAll('.exp-stack-img');

  expBtns.forEach((btn) => {
    const activateExp = () => {
      const targetIdx = btn.getAttribute('data-exp-index');

      expBtns.forEach((b) => {
        b.classList.remove('is-active');
        b.querySelector('.exp-title')?.classList.remove('text-[#d4b26a]');
        b.querySelector('.accordion-grid-body')?.classList.remove('is-open');
      });

      btn.classList.add('is-active');
      btn.querySelector('.exp-title')?.classList.add('text-[#d4b26a]');
      btn.querySelector('.accordion-grid-body')?.classList.add('is-open');

      stackImgs.forEach((img) => {
        const active = img.getAttribute('data-exp-layer') === targetIdx;
        img.style.opacity = active ? '1' : '0';
        img.style.transform = active ? 'scale(1)' : 'scale(1.05)';
      });
    };

    btn.addEventListener('mouseenter', activateExp);
    btn.addEventListener('click', activateExp);
  });
})();
