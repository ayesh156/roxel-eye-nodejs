window.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';
  const hasST = typeof window.ScrollTrigger !== 'undefined';

  if (hasGsap && hasST) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  // 1. Hero Entrance Staggered Masked Reveal
  const heroReveals = document.querySelectorAll('.hero-reveal');
  if (heroReveals.length && hasGsap && !prefersReduced) {
    window.gsap.fromTo(
      heroReveals,
      { yPercent: 110, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 1.0,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
      }
    );
  }

  // 2. Word-by-Word Scroll-Scrubbed Manifesto Reveal
  const manifesto = document.getElementById('serendia-manifesto');
  if (manifesto) {
    const words = manifesto.textContent.trim().split(/\s+/);
    manifesto.innerHTML = words.map((w) => `<span class="reveal-word">${w}</span>`).join(' ');
    const wordEls = manifesto.querySelectorAll('.reveal-word');

    if (prefersReduced || !hasGsap || !hasST) {
      wordEls.forEach((el) => el.classList.add('is-lit'));
    } else {
      window.ScrollTrigger.create({
        trigger: manifesto,
        start: 'top 82%',
        end: 'bottom 46%',
        scrub: 0.6,
        onUpdate: (self) => {
          const litCount = Math.floor(self.progress * wordEls.length);
          wordEls.forEach((el, idx) => {
            el.classList.toggle('is-lit', idx <= litCount);
          });
        },
      });
    }
  }

  // 3. Stats Strip GSAP Count-Up
  const statsStrip = document.getElementById('stats-strip');
  const statEls = document.querySelectorAll('.stat-count');
  if (statsStrip && statEls.length) {
    const runCountUp = () => {
      statEls.forEach((el) => {
        const target = Number(el.getAttribute('data-target') || 0);
        const suffix = el.getAttribute('data-suffix') || '';
        if (prefersReduced || !hasGsap) {
          el.textContent = target.toLocaleString() + suffix;
          return;
        }
        const obj = { val: 0 };
        window.gsap.to(obj, {
          val: target,
          duration: 1.6,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = Math.round(obj.val).toLocaleString() + suffix;
          },
        });
      });
    };

    if (prefersReduced || !hasGsap || !hasST) {
      runCountUp();
    } else {
      window.ScrollTrigger.create({
        trigger: statsStrip,
        start: 'top 85%',
        once: true,
        onEnter: runCountUp,
      });
    }
  }

  // 4. Signature Journeys Differential Parallax + Card Reveal
  const sigSection = document.getElementById('signature-journeys');
  const midCard = document.querySelector('.parallax-mid-card');
  if (sigSection && midCard && hasGsap && hasST && !prefersReduced) {
    window.gsap.fromTo(
      midCard,
      { y: 40 },
      {
        y: -16,
        ease: 'none',
        scrollTrigger: {
          trigger: sigSection,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.8,
        },
      }
    );
  }

  // 5. Tailor-Made 3-Step Process Line Fill (scrub: 0.6)
  const timeline = document.getElementById('process-timeline');
  const lineFill = document.getElementById('process-line-fill');
  const nodes = document.querySelectorAll('.process-node');
  const steps = document.querySelectorAll('.process-step');

  if (timeline && lineFill) {
    if (prefersReduced || !hasGsap || !hasST) {
      lineFill.style.width = '100%';
      nodes.forEach((n) => n.classList.add('border-[#d4b26a]', 'bg-[#d4b26a]', 'scale-125'));
    } else {
      window.ScrollTrigger.create({
        trigger: timeline,
        start: 'top 80%',
        end: 'bottom 52%',
        scrub: 0.6,
        onUpdate: (self) => {
          const pct = Math.min(100, Math.max(0, self.progress * 100));
          lineFill.style.width = `${pct}%`;
          nodes.forEach((node, idx) => {
            const active = pct >= idx * 42;
            node.classList.toggle('border-[#d4b26a]', active);
            node.classList.toggle('bg-[#d4b26a]', active);
            node.classList.toggle('scale-125', active);
          });
          steps.forEach((step, idx) => {
            const active = pct >= idx * 35;
            step.style.opacity = active ? '1' : '0.35';
            step.style.transform = active ? 'translateY(0px)' : 'translateY(14px)';
          });
        },
      });
    }
  }

  // 6. Why Serendia Opposite-Column Parallax
  const whySection = document.getElementById('why-serendia');
  const whyRight = document.querySelector('.why-col-right');
  if (whySection && whyRight && hasGsap && hasST && !prefersReduced) {
    window.gsap.fromTo(
      whyRight,
      { y: 36 },
      {
        y: -18,
        ease: 'none',
        scrollTrigger: {
          trigger: whySection,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.8,
        },
      }
    );
  }

  // 7. Closing CTA Beach Image Parallax
  const ctaSection = document.getElementById('closing-cta');
  const ctaBg = document.querySelector('.parallax-cta-bg');
  if (ctaSection && ctaBg && hasGsap && hasST && !prefersReduced) {
    window.gsap.fromTo(
      ctaBg,
      { yPercent: -6 },
      {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: {
          trigger: ctaSection,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
        },
      }
    );
  }
});
