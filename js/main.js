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
    video.dataset.manualPaused = 'false';
    video.play().catch(() => {});
    if (icon) icon.textContent = 'pause';
    if (label) label.textContent = 'Jeda Video';
  } else {
    video.dataset.manualPaused = 'true';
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
    if (typeof closeBranchDetailModal === 'function') closeBranchDetailModal();
    closeMobileMenu();
  }
});

/* Transparent Floating Header -> Glassmorphism White on Scroll Past Hero (Zero Layout Reflow) */
(function initHeaderScrollState() {
  const header = document.getElementById('siteHeader');
  const hero = document.getElementById('home') || document.getElementById('online-hero');
  if (!header) return;

  let cachedThreshold = hero ? Math.max(80, hero.offsetHeight - 96) : 120;
  let lastScrolled = null;
  let ticking = false;

  const updateHeaderStyle = () => {
    ticking = false;
    const isScrolled = window.scrollY > cachedThreshold;
    if (isScrolled !== lastScrolled) {
      lastScrolled = isScrolled;
      header.classList.toggle('is-scrolled', isScrolled);
    }
  };

  const recalcThreshold = () => {
    cachedThreshold = hero ? Math.max(80, hero.offsetHeight - 96) : 120;
    updateHeaderStyle();
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateHeaderStyle);
    }
  }, { passive: true });
  window.addEventListener('resize', recalcThreshold, { passive: true });
  window.addEventListener('load', recalcThreshold, { once: true });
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

  /* 1. Native 120Hz Compositor Wheel Scrolling + Smooth Programmatic ScrollTo */
  if (hasLenis && !prefersReducedMotion) {
    const lenis = new window.Lenis({
      duration: 0.9,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: false,
      touchMultiplier: 1.2
    });

    window.iflcLenis = lenis;

    if (hasGsap) {
      window.gsap.ticker.lagSmoothing(0);
      window.gsap.ticker.add((time) => {
        if (lenis.isScrolling) {
          lenis.raf(time * 1000);
          if (hasScrollTrigger) {
            window.ScrollTrigger.update();
          }
        }
      });
    }

    /* Smooth anchor navigation via Lenis */
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -72, duration: 0.9 });
      });
    });
  }

  /* Pause off-screen 4K Hero video, marquee & map pulses to sustain locked 120Hz compositing */
  if ('IntersectionObserver' in window) {
    const heroSection = document.getElementById('home');
    const heroVideoEl = document.getElementById('heroBgVideo');
    if (heroSection) {
      const heroVisibilityObserver = new IntersectionObserver((entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        heroSection.classList.toggle('is-offscreen', !visible);
        if (heroVideoEl) {
          if (!visible && !heroVideoEl.paused) {
            heroVideoEl.pause();
          } else if (visible && heroVideoEl.paused && heroVideoEl.dataset.manualPaused !== 'true') {
            heroVideoEl.play().catch(() => {});
          }
        }
      }, { threshold: 0.02 });
      heroVisibilityObserver.observe(heroSection);
    }

    const mapStage = document.getElementById('iflcBranchMap');
    if (mapStage) {
      const mapVisibilityObserver = new IntersectionObserver((entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        mapStage.classList.toggle('is-offscreen', !visible);
      }, { threshold: 0.02 });
      mapVisibilityObserver.observe(mapStage);
    }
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
        { yPercent: 105, opacity: 0, force3D: true },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.045,
          ease: 'power3.out',
          delay: 0.08,
          force3D: true,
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
          { yPercent: 105, opacity: 0, force3D: true },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.68,
            stagger: 0.04,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: h2,
              start: 'top 90%',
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

  /* 3. Motion — Animasi Masuk Card (Staggered IO) & Spring Hover (Fine Pointer Only) */
  const cardSelector = '.branch-card, .event-slide-card, .service-card, .featured-sermon-card, .online-program-card, .online-schedule-card';
  const allCards = Array.from(document.querySelectorAll(cardSelector));
  const supportsFineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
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

      if (supportsFineHover) {
        const isCompactCard = card.matches('.branch-card, .service-card, .online-schedule-card');
        const liftY = isCompactCard ? -4 : -5;
        const liftScale = isCompactCard ? 1.015 : 1.01;

        const onEnter = () => {
          M.animate(
            card,
            { y: liftY, scale: liftScale },
            { type: 'spring', stiffness: 420, damping: 28 }
          );
        };

        const onLeave = () => {
          M.animate(
            card,
            { y: 0, scale: 1 },
            { type: 'spring', stiffness: 360, damping: 28 }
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
      }
    });

    /* Single IntersectionObserver per group for crisp entrance without duplicate listeners */
    cardGroups.forEach((cards, container) => {
      cards.forEach((card) => {
        card.style.opacity = '0';
        card.style.transform = 'translate3d(0, 20px, 0) scale(0.97)';
      });

      let played = false;
      const playEntrance = () => {
        if (played) return;
        played = true;

        const delayOption = typeof M.stagger === 'function'
          ? M.stagger(0.04)
          : 0;

        M.animate(
          cards,
          { opacity: [0, 1], y: [20, 0], scale: [0.97, 1] },
          {
            duration: 0.48,
            delay: delayOption,
            ease: [0.22, 1, 0.36, 1]
          }
        );
      };

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries, obs) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            playEntrance();
            obs.disconnect();
          }
        }, { threshold: 0.05, rootMargin: '0px 0px -24px 0px' });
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

  /* 4. Remaining Editorial Reveal Elements (.reveal-item & .reveal-portrait) via Compositor IO */
  const revealTargets = document.querySelectorAll('.reveal-item:not(.is-visible), .reveal-portrait');
  if (!revealTargets.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((target) => target.classList.add('is-visible'));
    return;
  }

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
      threshold: 0.08,
      rootMargin: '0px 0px -30px 0px'
    }
  );

  revealTargets.forEach((target) => observer.observe(target));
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
    mapsUrl: 'https://maps.app.goo.gl/TkZnMGS7YVKdEtPCA',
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
    mapsUrl: 'https://maps.app.goo.gl/QKx7uSwou97Tm1LZ6',
    tzNote: 'Waktu Setempat (Singapura)',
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
    mapsUrl: 'https://maps.app.goo.gl/m27yasKrTBoUMgNF9',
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
    mapsUrl: 'https://maps.app.goo.gl/ka9g6rM4wBgWHCHM9',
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
    address: 'IFLC Tangerang, Time Square Paramount Blok 82518-82718, Gading Serpong, Tangerang, Banten',
    mapsUrl: 'https://maps.app.goo.gl/D8M2tJA3k8jKEU4KA',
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
    mapsUrl: 'https://maps.app.goo.gl/dqSxaxFv15M7nM117',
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
    mapsUrl: 'https://maps.app.goo.gl/u7ns52vmFaYHJ5qh6',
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

function getBranchPageUrl(branchId) {
  const template = document.body?.getAttribute('data-branch-url-template');
  if (template) {
    return template.replace('__SLUG__', encodeURIComponent(branchId));
  }
  return `kota/${encodeURIComponent(branchId)}.html`;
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
  const linkEl = document.getElementById('branchInfoLink');

  if (regionEl) regionEl.textContent = branch.region;
  if (titleEl) titleEl.textContent = `IFLC ${branch.name}`;
  if (roleEl) roleEl.textContent = branch.role;
  if (linkEl) linkEl.href = getBranchPageUrl(branch.id);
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

/* Dedicated city page navigation & interactive tab switcher (Gereja | Ibadah | Persembahan) */
function openBranchDetailModal(branchId) {
  const targetId = branchId || activeBranchId;
  if (!targetId) return;
  window.location.href = getBranchPageUrl(targetId);
}

function closeBranchDetailModal() {
  const modal = document.getElementById('branchDetailModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex', 'modal-open');
  setBodyScrollLock(false);
}

function switchBranchTab(tabName) {
  document.querySelectorAll('.branch-tab-btn').forEach((btn) => {
    const isActive = btn.getAttribute('data-branch-tab') === tabName;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });

  document.querySelectorAll('.branch-tab-panel').forEach((panel) => {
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
  /* Auto-activate and continuously loop Hero Background Video with Mobile Faststart + Remote fallback */
  const heroVideo = document.getElementById('heroBgVideo');
  const heroFallback = document.getElementById('heroBgFallback');

  if (heroVideo) {
    heroVideo.defaultMuted = true;
    heroVideo.muted = true;
    heroVideo.playsInline = true;
    heroVideo.loop = true;
    heroVideo.setAttribute('muted', '');
    heroVideo.setAttribute('playsinline', '');
    heroVideo.setAttribute('webkit-playsinline', '');

    let switchedToMobile = false;
    let switchedToRemote = false;

    const getRemoteVideoUrl = (db) => {
      const dbUrl = db && db.heroVideo && db.heroVideo.remote_url;
      const attrUrl = heroVideo.getAttribute('data-remote-src');
      const cfgUrl = window.IFLC_DB_CONFIG && window.IFLC_DB_CONFIG.defaultRemoteHeroVideoUrl;
      return dbUrl || attrUrl || cfgUrl || '';
    };

    const tryPlayHeroVideo = () => {
      heroVideo.muted = true;
      heroVideo.defaultMuted = true;
      const promise = heroVideo.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => {});
      }
    };

    const switchToRemoteVideo = (remoteUrl) => {
      if (switchedToRemote || !remoteUrl) return false;
      switchedToRemote = true;
      heroVideo.innerHTML = '';
      heroVideo.src = remoteUrl;
      heroVideo.load();
      tryPlayHeroVideo();
      return true;
    };

    const showActiveVideo = () => {
      heroVideo.classList.remove('hidden', 'opacity-0');
      heroVideo.classList.add('opacity-85');
      if (heroFallback) heroFallback.classList.add('hidden');
    };

    const detachGestureUnlock = () => {
      window.removeEventListener('touchstart', unlockHeroPlayback);
      window.removeEventListener('pointerdown', unlockHeroPlayback);
      window.removeEventListener('click', unlockHeroPlayback);
      window.removeEventListener('scroll', unlockHeroPlayback);
    };

    function unlockHeroPlayback() {
      if (heroVideo.dataset.manualPaused === 'true') {
        detachGestureUnlock();
        return;
      }
      if (heroVideo.paused) {
        tryPlayHeroVideo();
      } else if (!heroVideo.paused && heroVideo.currentTime > 0) {
        showActiveVideo();
        detachGestureUnlock();
      }
    }

    window.addEventListener('touchstart', unlockHeroPlayback, { passive: true });
    window.addEventListener('pointerdown', unlockHeroPlayback, { passive: true });
    window.addEventListener('click', unlockHeroPlayback, { passive: true });
    window.addEventListener('scroll', unlockHeroPlayback, { passive: true });

    if (!heroVideo.paused && heroVideo.currentTime > 0) {
      showActiveVideo();
      detachGestureUnlock();
    } else {
      heroVideo.addEventListener('canplay', () => {
        if (heroVideo.dataset.manualPaused !== 'true') {
          tryPlayHeroVideo();
        }
      }, { once: true });

      heroVideo.addEventListener('playing', () => {
        showActiveVideo();
        detachGestureUnlock();
      });

      heroVideo.addEventListener('timeupdate', () => {
        if (!heroVideo.paused && heroVideo.currentTime > 0.05) {
          showActiveVideo();
          detachGestureUnlock();
        }
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && heroVideo.paused && heroVideo.dataset.manualPaused !== 'true') {
        tryPlayHeroVideo();
      }
    });

    heroVideo.addEventListener('ended', () => {
      heroVideo.currentTime = 0;
      tryPlayHeroVideo();
    });

    const handleVideoError = () => {
      const mobileSrc = heroVideo.getAttribute('data-mobile-src');
      const currentSrc = heroVideo.currentSrc || heroVideo.getAttribute('src') || '';
      if (!switchedToMobile && mobileSrc && !currentSrc.includes('hero-worship-mobile.mp4')) {
        switchedToMobile = true;
        heroVideo.innerHTML = '';
        heroVideo.src = mobileSrc;
        heroVideo.load();
        tryPlayHeroVideo();
        return;
      }
      const fallbackUrl = getRemoteVideoUrl(window.__IFLC_DB__);
      if (switchToRemoteVideo(fallbackUrl)) return;
      heroVideo.classList.add('hidden');
      if (heroFallback) heroFallback.classList.remove('hidden');
    };

    heroVideo.addEventListener('error', handleVideoError);
    heroVideo.querySelectorAll('source').forEach((s) => s.addEventListener('error', handleVideoError));

    if (heroVideo.dataset.manualPaused !== 'true') {
      tryPlayHeroVideo();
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

document.addEventListener('DOMContentLoaded', () => {
  const showcase = document.getElementById('pilarWorshipShowcase');
  if (!showcase) return;

  const slides = Array.from(showcase.querySelectorAll('.pilar-slide'));
  const dots = Array.from(document.querySelectorAll('#pilarSlideDots button[data-slide-index]'));
  if (slides.length <= 1) return;

  let currentIndex = 0;
  let timerId = null;
  let isInView = true;
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function showSlide(targetIndex) {
    const nextIndex = ((targetIndex % slides.length) + slides.length) % slides.length;
    currentIndex = nextIndex;

    slides.forEach((slide, idx) => {
      const isActive = idx === nextIndex;
      slide.classList.toggle('opacity-100', isActive);
      slide.classList.toggle('scale-100', isActive);
      slide.classList.toggle('z-[1]', isActive);
      slide.classList.toggle('opacity-0', !isActive);
      slide.classList.toggle('scale-105', !isActive);
      slide.classList.toggle('z-0', !isActive);
    });

    dots.forEach((dot, idx) => {
      const isActive = idx === nextIndex;
      dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
      dot.classList.toggle('w-6', isActive);
      dot.classList.toggle('bg-white', isActive);
      dot.classList.toggle('w-1.5', !isActive);
      dot.classList.toggle('bg-white/40', !isActive);
    });
  }

  function stopLoop() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function startLoop() {
    if (prefersReducedMotion || document.hidden || !isInView || timerId !== null) return;
    timerId = window.setInterval(() => {
      showSlide(currentIndex + 1);
    }, 3800);
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number.parseInt(dot.getAttribute('data-slide-index') || '0', 10);
      if (Number.isNaN(idx)) return;
      stopLoop();
      showSlide(idx);
      startLoop();
    });
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isInView = entry.isIntersecting;
          if (isInView) {
            startLoop();
          } else {
            stopLoop();
          }
        });
      },
      { threshold: 0.1 }
    );
    observer.observe(showcase);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  });

  showSlide(0);
  startLoop();
});
