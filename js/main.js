/* IFLC — Interactive Controls & Navigation */

function setBodyScrollLock(locked) {
  document.body.style.overflow = locked ? 'hidden' : '';
  if (window.iflcLenis) {
    if (locked) {
      window.iflcLenis.stop();
    } else {
      window.iflcLenis.start();
    }
  }
}

/* Hero Background Video Play/Pause Toggle */
function toggleHeroVideo() {
  const video = document.getElementById('heroBgVideo');
  const icon = document.getElementById('heroVideoToggleIcon');
  const label = document.getElementById('heroVideoToggleLabel');
  if (!video) return;

  if (video.paused) {
    video.play().catch(() => {});
    if (icon) icon.textContent = 'pause';
    if (label) label.textContent = 'Jeda Video';
  } else {
    video.pause();
    if (icon) icon.textContent = 'play_arrow';
    if (label) label.textContent = 'Putar Video';
  }
}

/* Sermon Preview Modal */
function openSermonModal() {
  const modal = document.getElementById('sermonModal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex', 'modal-open');
  setBodyScrollLock(true);
}

function closeSermonModal() {
  const modal = document.getElementById('sermonModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex', 'modal-open');
  setBodyScrollLock(false);
}

/* Plan Your Visit Modal */
function openVisitModal(preselectedService) {
  const modal = document.getElementById('visitModal');
  const form = document.getElementById('visitForm');
  const success = document.getElementById('visitSuccess');
  const select = document.getElementById('visitService');
  if (!modal) return;

  if (form && success) {
    form.classList.remove('hidden');
    success.classList.add('hidden');
    success.classList.remove('flex');
  }

  if (preselectedService && select) {
    select.value = preselectedService;
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex', 'modal-open');
  setBodyScrollLock(true);
}

function closeVisitModal() {
  const modal = document.getElementById('visitModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex', 'modal-open');
  setBodyScrollLock(false);
}

function handleVisitSubmit(event) {
  event.preventDefault();
  const nameInput = document.getElementById('visitName');
  const serviceSelect = document.getElementById('visitService');
  const form = document.getElementById('visitForm');
  const success = document.getElementById('visitSuccess');
  const message = document.getElementById('visitSuccessMessage');

  const visitorName = nameInput ? nameInput.value.trim() : 'Sahabat IFLC';
  const serviceName = serviceSelect ? serviceSelect.value : 'Ibadah 1 — Minggu 06:00 – 08:00 WIB';

  if (message) {
    message.textContent = `Terima kasih, ${visitorName}. Rencana kunjungan Anda untuk ${serviceName} telah kami catat. Tim penyambutan kami siap menyambut Anda.`;
  }
  if (form && success) {
    form.classList.add('hidden');
    success.classList.remove('hidden');
    success.classList.add('flex');
    form.reset();
  }
}

/* Pastoral Story Modal */
function openStoryModal() {
  const modal = document.getElementById('storyModal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex', 'modal-open');
  setBodyScrollLock(true);
}

function closeStoryModal() {
  const modal = document.getElementById('storyModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex', 'modal-open');
  setBodyScrollLock(false);
}

/* Mobile Navigation Drawer */
function toggleMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  const btn = document.getElementById('mobileMenuBtn');
  const icon = document.getElementById('mobileMenuIcon');
  if (!menu) return;

  const isHidden = menu.classList.contains('hidden');
  menu.classList.toggle('hidden', !isHidden);
  if (btn) btn.setAttribute('aria-expanded', String(isHidden));
  if (icon) icon.textContent = isHidden ? 'close' : 'menu';
}

function closeMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  const btn = document.getElementById('mobileMenuBtn');
  const icon = document.getElementById('mobileMenuIcon');
  if (!menu) return;
  menu.classList.add('hidden');
  if (btn) btn.setAttribute('aria-expanded', 'false');
  if (icon) icon.textContent = 'menu';
}

/* Close any open modal on Escape key */
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeSermonModal();
    closeVisitModal();
    closeStoryModal();
    closeBranchDetailModal();
    closeMobileMenu();
  }
});

/* Transparent Floating Header -> Glassmorphism White on Scroll Past Hero */
(function initHeaderScrollState() {
  const header = document.getElementById('siteHeader');
  const hero = document.getElementById('home') || document.getElementById('online-hero');
  if (!header) return;

  function updateHeaderStyle() {
    const threshold = hero ? Math.max(80, hero.offsetHeight - 96) : 120;
    header.classList.toggle('is-scrolled', window.scrollY > threshold);
  }

  window.addEventListener('scroll', updateHeaderStyle, { passive: true });
  window.addEventListener('resize', updateHeaderStyle, { passive: true });
  updateHeaderStyle();
})();

/* One-Click Copy Helper for Zoom ID / Passcode / Admin WA */
function copyTextWithFeedback(text, buttonEl) {
  const showCopied = () => {
    if (!buttonEl) return;
    const originalHtml = buttonEl.getAttribute('data-original-html') || buttonEl.innerHTML;
    buttonEl.setAttribute('data-original-html', originalHtml);
    buttonEl.innerHTML = '<span class="material-symbols-outlined text-[14px]">check</span><span>Tersalin</span>';
    buttonEl.classList.add('bg-accent', 'text-white', 'border-accent');
    clearTimeout(buttonEl._copyTimer);
    buttonEl._copyTimer = setTimeout(() => {
      buttonEl.innerHTML = originalHtml;
      buttonEl.classList.remove('bg-accent', 'text-white', 'border-accent');
    }, 1800);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(showCopied).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (_) {}
      document.body.removeChild(ta);
      showCopied();
    });
  } else {
    showCopied();
  }
}

/* ==========================================================================
 * Lenis Smooth Scroll + GSAP ScrollTrigger (Word Reveal) + Motion (Cards)
 * ========================================================================== */
function splitElementIntoWords(element) {
  if (!element || element.dataset.wordsSplit === 'true') {
    return element ? Array.from(element.querySelectorAll('.gsap-word')) : [];
  }

  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent;
      if (!text || !text.trim()) return;

      const frag = document.createDocumentFragment();
      const parts = text.split(/(\s+)/);
      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          const mask = document.createElement('span');
          mask.className = 'gsap-word-mask';
          const inner = document.createElement('span');
          inner.className = 'gsap-word';
          inner.textContent = part;
          mask.appendChild(inner);
          frag.appendChild(mask);
        }
      });

      node.parentNode.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE && !node.classList.contains('gsap-word-mask')) {
      Array.from(node.childNodes).forEach(walk);
    }
  };

  Array.from(element.childNodes).forEach(walk);
  element.dataset.wordsSplit = 'true';
  return Array.from(element.querySelectorAll('.gsap-word'));
}

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = hasGsap && typeof window.ScrollTrigger !== 'undefined';
  const hasLenis = typeof window.Lenis !== 'undefined';
  const MotionLib = window.Motion || null;

  if (hasScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  /* Prevent Lenis from hijacking scroll inside scrollable modal panels */
  document.querySelectorAll('[role="dialog"] .overflow-y-auto').forEach((el) => {
    el.setAttribute('data-lenis-prevent', '');
  });

  /* 1. Lenis Smooth Scroll synced with GSAP Ticker & ScrollTrigger */
  if (hasLenis && !prefersReducedMotion) {
    const lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.35
    });

    window.iflcLenis = lenis;

    lenis.on('scroll', () => {
      if (hasScrollTrigger) {
        window.ScrollTrigger.update();
      }
    });

    if (hasGsap) {
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }

    /* Smooth anchor navigation via Lenis */
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -72, duration: 1.1 });
      });
    });
  }

  /* 2. GSAP + ScrollTrigger — Judul (h1 & h2) Muncul Per Kata Saat Di-Scroll */
  if (hasGsap && !prefersReducedMotion) {
    const heroTitles = document.querySelectorAll('main h1');
    heroTitles.forEach((h1) => {
      h1.classList.remove('hero-elem-reveal', 'hero-delay-1', 'hero-delay-2');
      const words = splitElementIntoWords(h1);
      if (!words.length) return;

      window.gsap.fromTo(
        words,
        { yPercent: 115, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.065,
          ease: 'power4.out',
          delay: 0.12,
          clearProps: 'transform'
        }
      );
    });

    const sectionTitles = document.querySelectorAll('main h2');
    sectionTitles.forEach((h2) => {
      const parentReveal = h2.closest('.reveal-item');
      if (parentReveal) {
        parentReveal.classList.add('is-visible');
      }

      const words = splitElementIntoWords(h2);
      if (!words.length) return;

      if (hasScrollTrigger) {
        window.gsap.fromTo(
          words,
          { yPercent: 115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: h2,
              start: 'top 88%',
              once: true
            }
          }
        );
      }
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (hasScrollTrigger) window.ScrollTrigger.refresh();
      });
    }

    window.addEventListener('load', () => {
      if (hasScrollTrigger) window.ScrollTrigger.refresh();
    });
  }

  /* 3. Motion — Animasi Masuk Card (Staggered InView) & Spring Hover */
  const cardSelector = '.branch-card, .event-slide-card, .service-card, .featured-sermon-card, .online-program-card, .online-schedule-card';
  const allCards = Array.from(document.querySelectorAll(cardSelector));
  let motionInitialized = false;

  const initCardAnimations = () => {
    if (motionInitialized || !allCards.length || prefersReducedMotion) return;
    const M = window.Motion || null;
    if (!M || typeof M.animate !== 'function') return;

    motionInitialized = true;
    const cardGroups = new Map();

    allCards.forEach((card) => {
      card.classList.add('motion-enhanced-card');

      const parentReveal = card.closest('.reveal-item');
      if (parentReveal) {
        parentReveal.classList.add('is-visible');
      }

      const groupRoot = card.parentElement || card;
      if (!cardGroups.has(groupRoot)) {
        cardGroups.set(groupRoot, []);
      }
      cardGroups.get(groupRoot).push(card);

      /* Motion Hover Animation (Spring Lift) */
      const isCompactCard = card.matches('.branch-card, .service-card, .online-schedule-card');
      const liftY = isCompactCard ? -5 : -6;
      const liftScale = isCompactCard ? 1.02 : 1.012;

      const onEnter = () => {
        M.animate(
          card,
          { y: liftY, scale: liftScale },
          { type: 'spring', stiffness: 360, damping: 24 }
        );
      };

      const onLeave = () => {
        M.animate(
          card,
          { y: 0, scale: 1 },
          { type: 'spring', stiffness: 320, damping: 26 }
        );
      };

      if (typeof M.hover === 'function') {
        M.hover(card, () => {
          onEnter();
          return () => onLeave();
        });
      } else {
        card.addEventListener('mouseenter', onEnter);
        card.addEventListener('mouseleave', onLeave);
      }
    });

    /* Motion Card Entrance Animation triggered reliably via IntersectionObserver / Motion.inView */
    cardGroups.forEach((cards, container) => {
      cards.forEach((card) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(28px) scale(0.96)';
      });

      let played = false;
      const playEntrance = () => {
        if (played) return;
        played = true;

        const delayOption = typeof M.stagger === 'function'
          ? M.stagger(0.065)
          : 0;

        M.animate(
          cards,
          { opacity: [0, 1], y: [28, 0], scale: [0.96, 1] },
          {
            duration: 0.62,
            delay: delayOption,
            ease: [0.22, 1, 0.36, 1]
          }
        );
      };

      if (typeof M.inView === 'function') {
        M.inView(container, () => {
          playEntrance();
        }, { amount: 'some' });
      }
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries, obs) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            playEntrance();
            obs.disconnect();
          }
        }, { threshold: 0.08 });
        io.observe(container);
      } else {
        playEntrance();
      }
    });
  };

  if (MotionLib) {
    initCardAnimations();
  } else {
    window.addEventListener('iflc:motion-ready', initCardAnimations, { once: true });
    window.addEventListener('load', () => {
      if (!motionInitialized && hasGsap && allCards.length && !prefersReducedMotion) {
        allCards.forEach((c) => {
          const p = c.closest('.reveal-item');
          if (p) p.classList.add('is-visible');
        });
        if (hasScrollTrigger) {
          window.gsap.fromTo(
            allCards,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.05,
              ease: 'power2.out',
              scrollTrigger: { trigger: allCards[0], start: 'top 90%', once: true }
            }
          );
        }
      }
    }, { once: true });
  }

  /* 4. Remaining Editorial Reveal Elements (.reveal-item & .reveal-portrait) */
  const revealTargets = document.querySelectorAll('.reveal-item:not(.is-visible), .reveal-portrait');
  if (!revealTargets.length) return;

  if (prefersReducedMotion) {
    revealTargets.forEach((target) => target.classList.add('is-visible'));
    return;
  }

  if (hasScrollTrigger) {
    revealTargets.forEach((target) => {
      window.ScrollTrigger.create({
        trigger: target,
        start: 'top 88%',
        once: true,
        onEnter: () => target.classList.add('is-visible')
      });
    });
  } else if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealTargets.forEach((target) => observer.observe(target));
  } else {
    revealTargets.forEach((target) => target.classList.add('is-visible'));
  }
});

/* Monochrome Interactive Indonesia & Singapore Image Map (12 Calibrated IFLC Pins) */
let IFLC_BRANCHES = [
  {
    id: 'pontianak',
    name: 'Pontianak',
    region: 'Kalimantan Barat',
    badge: 'PUSAT • KALIMANTAN BARAT',
    island: 'kalimantan',
    role: 'Pusat IFLC',
    address: 'IFLC Pontianak, Jl. Adisucipto KM 7,8 No. 4 (Belakang Apotek DS), Pontianak, Kalimantan Barat, Indonesia',
    mapsUrl: 'https://maps.app.goo.gl/xhNEWJWj16o9fW4w9',
    tzNote: 'Waktu Indonesia Barat (WIB)',
    x: 33.4,
    y: 42.3,
    isHq: true,
    labelPos: 'label-left'
  },
  {
    id: 'simpang-pangaal',
    name: 'Simpang Pangaal',
    region: 'Kalimantan Barat',
    badge: 'CABANG • KALBAR',
    island: 'kalimantan',
    role: 'Cabang IFLC',
    address: 'IFLC Cabang Simpang Pangaal, Kalimantan Barat, Indonesia. Hubungi Hotline 0816-988-008 untuk titik lokasi lengkap.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Simpang+Pangaal+Kalimantan+Barat',
    tzNote: 'Waktu Indonesia Barat (WIB)',
    x: 33.8,
    y: 37.5,
    isHq: false,
    labelPos: 'label-top'
  },
  {
    id: 'ringo',
    name: 'Ringo',
    region: 'Kalimantan Barat',
    badge: 'CABANG • KALBAR',
    island: 'kalimantan',
    role: 'Cabang IFLC',
    address: 'IFLC Cabang Ringo, Kalimantan Barat, Indonesia. Hubungi Hotline 0816-988-008 untuk titik lokasi lengkap.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Ringo+Kalimantan+Barat',
    tzNote: 'Waktu Indonesia Barat (WIB)',
    x: 37.8,
    y: 39.2,
    isHq: false,
    labelPos: 'label-right'
  },
  {
    id: 'palangkaraya',
    name: 'Palangkaraya',
    region: 'Kalimantan Tengah',
    badge: 'CABANG • KALIMANTAN TENGAH',
    island: 'kalimantan',
    role: 'Cabang IFLC',
    address: 'IFLC Cabang Palangkaraya, Kalimantan Tengah, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi ruang ibadah.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=IFLC+Palangkaraya+Kalimantan+Tengah',
    tzNote: 'Waktu Indonesia Barat (WIB)',
    x: 40.3,
    y: 49.0,
    isHq: false,
    labelPos: 'label-bottom'
  },
  {
    id: 'medan',
    name: 'Medan',
    region: 'Sumatera Utara',
    badge: 'CABANG • SUMUT',
    island: 'sumatera',
    role: 'Cabang IFLC',
    address: 'IFLC Cabang Medan, Sumatera Utara, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=IFLC+Medan+Sumatera+Utara',
    tzNote: 'Waktu Indonesia Barat (WIB)',
    x: 12.2,
    y: 31.2,
    isHq: false,
    labelPos: 'label-top'
  },
  {
    id: 'singapura',
    name: 'Singapura',
    region: 'Singapura',
    badge: 'CABANG • INTERNASIONAL',
    island: 'sumatera',
    role: 'Cabang IFLC',
    address: 'IFLC Cabang Internasional Singapura. Hubungi Hotline 0816-988-008 untuk jadwal & lokasi persekutuan setempat.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Singapore',
    tzNote: 'Jadwal mengikuti WIB (SGT +1 Jam)',
    x: 22.1,
    y: 36.8,
    isHq: false,
    labelPos: 'label-top'
  },
  {
    id: 'batam',
    name: 'Batam',
    region: 'Kepulauan Riau',
    badge: 'CABANG • KEPULAUAN RIAU',
    island: 'sumatera',
    role: 'Cabang IFLC',
    address: 'IFLC Cabang Batam, Kepulauan Riau, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=IFLC+Batam+Kepulauan+Riau',
    tzNote: 'Waktu Indonesia Barat (WIB)',
    x: 22.6,
    y: 39.3,
    isHq: false,
    labelPos: 'label-right'
  },
  {
    id: 'lampung',
    name: 'Lampung',
    region: 'Lampung',
    badge: 'CABANG • LAMPUNG',
    island: 'sumatera',
    role: 'Cabang IFLC',
    address: 'IFLC Cabang Lampung, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=IFLC+Bandar+Lampung',
    tzNote: 'Waktu Indonesia Barat (WIB)',
    x: 24.4,
    y: 58.6,
    isHq: false,
    labelPos: 'label-left'
  },
  {
    id: 'tangerang',
    name: 'Tangerang',
    region: 'Banten',
    badge: 'CABANG • BANTEN',
    island: 'jawa',
    role: 'Cabang IFLC',
    address: 'IFLC Cabang Tangerang, Banten, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi ruang ibadah.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=IFLC+Tangerang+Banten',
    tzNote: 'Waktu Indonesia Barat (WIB)',
    x: 26.8,
    y: 64.2,
    isHq: false,
    labelPos: 'label-bottom'
  },
  {
    id: 'tegal',
    name: 'Tegal',
    region: 'Jawa Tengah',
    badge: 'CABANG • JAWA TENGAH',
    island: 'jawa',
    role: 'Cabang IFLC',
    address: 'IFLC Cabang Tegal, Jawa Tengah, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=IFLC+Tegal+Jawa+Tengah',
    tzNote: 'Waktu Indonesia Barat (WIB)',
    x: 32.2,
    y: 67.2,
    isHq: false,
    labelPos: 'label-top'
  },
  {
    id: 'semarang',
    name: 'Semarang',
    region: 'Jawa Tengah',
    badge: 'CABANG • JAWA TENGAH',
    island: 'jawa',
    role: 'Cabang IFLC',
    address: 'IFLC Cabang Semarang, Jawa Tengah, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=IFLC+Semarang+Jawa+Tengah',
    tzNote: 'Waktu Indonesia Barat (WIB)',
    x: 34.4,
    y: 67.6,
    isHq: false,
    labelPos: 'label-bottom'
  },
  {
    id: 'surabaya',
    name: 'Surabaya',
    region: 'Jawa Timur',
    badge: 'CABANG • JAWA TIMUR',
    island: 'jawa',
    role: 'Cabang IFLC',
    address: 'IFLC Cabang Surabaya, Jawa Timur, Indonesia. Hubungi Hotline 0816-988-008 untuk informasi lokasi ibadah.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=IFLC+Surabaya+Jawa+Timur',
    tzNote: 'Waktu Indonesia Barat (WIB)',
    x: 38.6,
    y: 68.7,
    isHq: false,
    labelPos: 'label-top'
  }
];

let activeBranchId = 'pontianak';

function setActiveBranch(branchId) {
  if (branchId) activeBranchId = branchId;
  document.querySelectorAll('.branch-card').forEach((card) => {
    card.classList.toggle('is-active', card.getAttribute('data-branch-id') === branchId);
  });
  document.querySelectorAll('.iflc-map-pin').forEach((pin) => {
    pin.classList.toggle('is-active', pin.getAttribute('data-branch-id') === branchId);
  });
}

function closeBranchInfoCard() {
  const infoCard = document.getElementById('branchInfoCard');
  if (infoCard) infoCard.classList.add('hidden');
  setActiveBranch(null);
}

/* Clicking a city pin on the map highlights & scrolls smoothly to its directory card */
function focusBranch(branchId) {
  const branch = IFLC_BRANCHES.find((b) => b.id === branchId);
  if (!branch) return;

  const targetCard = document.querySelector(`.branch-card[data-branch-id="${branchId}"]`);
  if (targetCard && targetCard.classList.contains('hidden')) {
    filterBranches('all');
  }

  setActiveBranch(branchId);

  const infoCard = document.getElementById('branchInfoCard');
  const regionEl = document.getElementById('branchInfoRegion');
  const titleEl = document.getElementById('branchInfoTitle');
  const roleEl = document.getElementById('branchInfoRole');

  if (regionEl) regionEl.textContent = branch.region;
  if (titleEl) titleEl.textContent = `IFLC ${branch.name}`;
  if (roleEl) roleEl.textContent = branch.role;
  if (infoCard) infoCard.classList.remove('hidden');

  if (targetCard) {
    if (window.iflcLenis) {
      window.iflcLenis.scrollTo(targetCard, {
        offset: -Math.round(window.innerHeight * 0.35),
        duration: 1.05
      });
    } else {
      targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    targetCard.classList.remove('is-highlighted');
    void targetCard.offsetWidth;
    targetCard.classList.add('is-highlighted');
  }
}

/* Clicking a branch card opens the 3-tab detail modal (Gereja, Ibadah, Persembahan) */
function openBranchDetailModal(branchId) {
  const branch = IFLC_BRANCHES.find((b) => b.id === (branchId || activeBranchId));
  if (!branch) return;

  setActiveBranch(branch.id);

  const modal = document.getElementById('branchDetailModal');
  if (!modal) return;

  const badgeEl = document.getElementById('branchModalBadge');
  const titleEl = document.getElementById('branchModalTitle');
  const subtitleEl = document.getElementById('branchModalSubtitle');
  const addressEl = document.getElementById('branchModalAddress');
  const mapsBtn = document.getElementById('branchModalMapsBtn');
  const waBtn = document.getElementById('branchModalWaBtn');
  const tzNoteEl = document.getElementById('branchModalTzNote');
  const givingTitleEl = document.getElementById('branchModalGivingBranch');
  const givingWaBtn = document.getElementById('branchModalGivingWaBtn');

  if (badgeEl) badgeEl.textContent = branch.badge;
  if (titleEl) titleEl.textContent = `IFLC ${branch.name}`;
  if (subtitleEl) subtitleEl.textContent = branch.role;
  if (addressEl) addressEl.textContent = branch.address;
  if (mapsBtn) mapsBtn.href = branch.mapsUrl;
  if (waBtn) {
    waBtn.href = `https://wa.me/62816988008?text=${encodeURIComponent(`Halo IFLC, saya ingin informasi gereja & ibadah IFLC ${branch.name}`)}`;
  }
  if (tzNoteEl) tzNoteEl.textContent = branch.tzNote;
  if (givingTitleEl) givingTitleEl.textContent = `IFLC ${branch.name}`;
  if (givingWaBtn) {
    givingWaBtn.href = `https://wa.me/62816988008?text=${encodeURIComponent(`Halo Sekretariat IFLC, saya ingin informasi rekening/QRIS persembahan untuk IFLC ${branch.name}`)}`;
  }

  switchBranchTab('gereja');

  const scrollBody = document.getElementById('branchModalScrollBody');
  if (scrollBody) scrollBody.scrollTop = 0;

  modal.classList.remove('hidden');
  modal.classList.add('flex', 'modal-open');
  setBodyScrollLock(true);
}

function closeBranchDetailModal() {
  const modal = document.getElementById('branchDetailModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex', 'modal-open');
  setBodyScrollLock(false);
}

function switchBranchTab(tabName) {
  document.querySelectorAll('#branchDetailModal .branch-tab-btn').forEach((btn) => {
    const isActive = btn.getAttribute('data-branch-tab') === tabName;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });

  document.querySelectorAll('#branchDetailModal .branch-tab-panel').forEach((panel) => {
    const isMatch = panel.getAttribute('data-branch-panel') === tabName;
    panel.classList.toggle('hidden', !isMatch);
  });
}

function resetBranchMap() {
  closeBranchInfoCard();
  filterBranches('all');
}

function filterBranches(regionKey) {
  document.querySelectorAll('.branch-filter-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-region') === regionKey);
  });

  document.querySelectorAll('.branch-card').forEach((card) => {
    const island = card.getAttribute('data-island');
    const visible = regionKey === 'all' || island === regionKey;
    card.classList.toggle('hidden', !visible);
  });

  document.querySelectorAll('.iflc-map-pin').forEach((pin) => {
    const island = pin.getAttribute('data-island');
    const visible = regionKey === 'all' || island === regionKey;
    pin.classList.toggle('is-dimmed', !visible);
  });

  if (regionKey !== 'all') {
    const infoCard = document.getElementById('branchInfoCard');
    if (infoCard) infoCard.classList.add('hidden');
    setActiveBranch(null);
  }
}

function renderBranchPins() {
  const pinsLayer = document.getElementById('iflcBranchPins');
  if (!pinsLayer) return;

  pinsLayer.innerHTML = IFLC_BRANCHES.map(
    (branch) => `
      <button
        type="button"
        class="iflc-map-pin ${branch.isHq ? 'is-hq' : ''} ${branch.labelPos}"
        style="left: ${branch.x}%; top: ${branch.y}%;"
        data-branch-id="${branch.id}"
        data-island="${branch.island}"
        aria-label="IFLC ${branch.name} — ${branch.region}"
        onclick="focusBranch('${branch.id}')"
      >
        <span class="iflc-pin-pulse"></span>
        <span class="iflc-pin-core"></span>
        <span class="iflc-pin-label">${branch.name}</span>
      </button>
    `
  ).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  /* Auto-activate and continuously loop Hero Background Video with Database / GitHub LFS fallback */
  const heroVideo = document.getElementById('heroBgVideo');
  const heroFallback = document.getElementById('heroBgFallback');

  if (heroVideo) {
    heroVideo.loop = true;
    heroVideo.muted = true;

    let switchedToRemote = false;

    const getRemoteVideoUrl = (db) => {
      const dbUrl = db && db.heroVideo && db.heroVideo.remote_url;
      const attrUrl = heroVideo.getAttribute('data-remote-src');
      const cfgUrl = window.IFLC_DB_CONFIG && window.IFLC_DB_CONFIG.defaultRemoteHeroVideoUrl;
      return dbUrl || attrUrl || cfgUrl || '';
    };

    const switchToRemoteVideo = (remoteUrl) => {
      if (switchedToRemote || !remoteUrl) return false;
      switchedToRemote = true;
      heroVideo.innerHTML = '';
      heroVideo.src = remoteUrl;
      heroVideo.load();
      heroVideo.play().catch(() => {});
      return true;
    };

    const activateHeroVideo = () => {
      heroVideo.classList.remove('hidden');
      if (heroFallback) heroFallback.classList.add('hidden');
      heroVideo.play().catch(() => {});
    };

    if (heroVideo.readyState >= 2) {
      activateHeroVideo();
    } else {
      heroVideo.addEventListener('canplay', activateHeroVideo, { once: true });
    }

    heroVideo.addEventListener('ended', () => {
      heroVideo.currentTime = 0;
      heroVideo.play().catch(() => {});
    });

    heroVideo.addEventListener('error', () => {
      const fallbackUrl = getRemoteVideoUrl(window.__IFLC_DB__);
      if (switchToRemoteVideo(fallbackUrl)) return;
      heroVideo.classList.add('hidden');
      if (heroFallback) heroFallback.classList.remove('hidden');
    });

    /* Detect Git LFS pointer files on GitHub Pages and switch to database/media remote URL */
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      const sourceEl = heroVideo.querySelector('source');
      const primarySrc = (sourceEl && sourceEl.getAttribute('src')) || heroVideo.currentSrc;
      if (primarySrc && !primarySrc.startsWith('http')) {
        fetch(primarySrc, { headers: { Range: 'bytes=0-127' } })
          .then((res) => (res.ok ? res.text() : ''))
          .then((snippet) => {
            if (snippet && snippet.includes('https://git-lfs.github.com/spec/v1')) {
              const db = window.__IFLC_DB__;
              switchToRemoteVideo(getRemoteVideoUrl(db));
            }
          })
          .catch(() => {});
      }
    }
  }

  renderBranchPins();

  /* Sync branches & hero media URL from Supabase / database/iflc_data.json */
  if (typeof window.loadIflcDatabase === 'function') {
    window.loadIflcDatabase().then((db) => {
      if (!db) return;
      if (Array.isArray(db.branches) && db.branches.length) {
        IFLC_BRANCHES = db.branches;
        renderBranchPins();
      }
      if (heroVideo && db.heroVideo && db.heroVideo.remote_url) {
        heroVideo.setAttribute('data-remote-src', db.heroVideo.remote_url);
      }
      if (typeof window.ScrollTrigger !== 'undefined') {
        window.ScrollTrigger.refresh();
      }
    });
  }
});

/* Horizontal Events Carousel Controls (Arrows, Dynamic Dots, Mouse Wheel & Drag-to-Scroll) */
function getEventsCarouselMetrics() {
  const track = document.getElementById('eventsCarousel');
  if (!track) return null;

  const cards = Array.from(track.querySelectorAll('.event-slide-card'));
  const gap = parseFloat(window.getComputedStyle(track).gap) || 24;
  const cardWidth = cards[0] ? cards[0].getBoundingClientRect().width : 360;
  const step = Math.max(1, cardWidth + gap);
  const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);

  const stops = [0];
  if (maxScroll > 8) {
    for (let i = 1; i < cards.length; i++) {
      const targetPos = Math.min(maxScroll, Math.round(cards[i].offsetLeft - cards[0].offsetLeft));
      if (targetPos - stops[stops.length - 1] > 24) {
        stops.push(targetPos);
      }
      if (targetPos >= maxScroll - 4) break;
    }
    if (maxScroll - stops[stops.length - 1] > 24) {
      stops.push(Math.round(maxScroll));
    }
  }

  return { track, cards, step, maxScroll, stops };
}

function scrollEventsCarousel(direction) {
  const metrics = getEventsCarouselMetrics();
  if (!metrics) return;
  const { track, stops } = metrics;

  let currentIndex = 0;
  let minDiff = Infinity;
  stops.forEach((pos, idx) => {
    const diff = Math.abs(track.scrollLeft - pos);
    if (diff < minDiff) {
      minDiff = diff;
      currentIndex = idx;
    }
  });

  const nextIndex = Math.max(0, Math.min(stops.length - 1, currentIndex + direction));
  track.scrollTo({ left: stops[nextIndex], behavior: 'smooth' });
}

function goToEventSlide(stopIndex) {
  const metrics = getEventsCarouselMetrics();
  if (!metrics) return;
  const { track, stops } = metrics;
  const clamped = Math.max(0, Math.min(stops.length - 1, stopIndex));
  track.scrollTo({ left: stops[clamped], behavior: 'smooth' });
}

document.addEventListener('DOMContentLoaded', () => {
  const track = document.getElementById('eventsCarousel');
  if (!track) return;

  const dotsContainer = document.getElementById('eventsDots');
  const prevBtns = document.querySelectorAll('[data-events-prev]');
  const nextBtns = document.querySelectorAll('[data-events-next]');
  const counterEl = document.getElementById('eventsSlideCounter');

  let renderedStopCount = 0;

  function renderDots(count) {
    if (!dotsContainer || renderedStopCount === count) return;
    renderedStopCount = count;
    dotsContainer.innerHTML = Array.from({ length: count }, (_, idx) => (
      `<button aria-label="Halaman acara ${idx + 1} dari ${count}" class="event-dot${idx === 0 ? ' is-active' : ''}" onclick="goToEventSlide(${idx})" type="button"></button>`
    )).join('');
  }

  function updateCarouselIndicators() {
    const metrics = getEventsCarouselMetrics();
    if (!metrics) return;
    const { maxScroll, stops } = metrics;

    renderDots(stops.length);

    let activeIndex = 0;
    let minDiff = Infinity;
    stops.forEach((pos, idx) => {
      const diff = Math.abs(track.scrollLeft - pos);
      if (diff < minDiff) {
        minDiff = diff;
        activeIndex = idx;
      }
    });

    if (dotsContainer) {
      dotsContainer.querySelectorAll('.event-dot').forEach((dot, idx) => {
        dot.classList.toggle('is-active', idx === activeIndex);
        dot.setAttribute('aria-current', idx === activeIndex ? 'true' : 'false');
      });
    }

    if (counterEl) {
      counterEl.textContent = `${activeIndex + 1} / ${stops.length}`;
    }

    const atStart = track.scrollLeft <= 6;
    const atEnd = maxScroll <= 6 || track.scrollLeft >= maxScroll - 6;
    prevBtns.forEach((btn) => { btn.disabled = atStart; });
    nextBtns.forEach((btn) => { btn.disabled = atEnd; });
  }

  track.addEventListener('scroll', updateCarouselIndicators, { passive: true });
  window.addEventListener('resize', updateCarouselIndicators, { passive: true });
  window.addEventListener('load', updateCarouselIndicators, { passive: true });
  updateCarouselIndicators();
});
