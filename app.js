/* =============================================
   GAME ARTIST PORTFOLIO - APP.JS
   Interactive JS: Particles, Filters,
   Lightbox, Scroll Animations, Stats Counter
   ============================================= */

'use strict';

// =========================================
// LOADING SCREEN
// =========================================
(function initLoader() {
  const screen  = document.getElementById('loading-screen');
  const fill    = document.getElementById('ls-fill');

  document.body.classList.add('body-loading');
  if (!screen || !fill) { document.body.classList.remove('body-loading'); return; }

  const DURATION = 1100; // ms — bar goes 0→100% in ~1.1s
  const HOLD     = 120;  // ms hold at 100% before dismiss
  let   startTime = null;

  function easeInOut(t) {
    return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
  }

  function frame(ts) {
    if (!startTime) startTime = ts;
    const elapsed = ts - startTime;
    const raw = Math.min(elapsed / DURATION, 1);
    const pct = easeInOut(raw) * 100;

    fill.style.width = pct + '%';

    if (raw < 1) {
      requestAnimationFrame(frame);
    } else {
      // Hold briefly then dismiss
      setTimeout(dismiss, HOLD);
    }
  }

  // Tiny delay so name animation starts visually before bar
  setTimeout(() => requestAnimationFrame(frame), 160);

  function dismiss() {
    screen.classList.add('ls-done');
    document.body.classList.remove('body-loading');
    screen.addEventListener('transitionend', () => screen.remove(), { once: true });
    setTimeout(() => { if (screen.parentNode) screen.remove(); }, 900);
  }
})();



// =========================================
// UTILITY FUNCTIONS
// =========================================
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const raf = requestAnimationFrame;

// =========================================
// MOBILE DRAWER NAVIGATION
// =========================================
(function initMobileDrawer() {
  const toggle  = document.getElementById('nav-toggle');
  const links   = document.getElementById('nav-links');
  const overlay = document.getElementById('nav-drawer-overlay');
  if (!toggle || !links) return;

  let isOpen = false;

  function openDrawer() {
    isOpen = true;
    toggle.classList.add('nav-open');
    links.classList.add('drawer-open');
    if (overlay) overlay.classList.add('drawer-visible');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    isOpen = false;
    toggle.classList.remove('nav-open');
    links.classList.remove('drawer-open');
    if (overlay) overlay.classList.remove('drawer-visible');
    document.body.style.overflow = '';
  }

  // Toggle on hamburger / X click
  toggle.addEventListener('click', () => {
    if (isOpen) closeDrawer();
    else        openDrawer();
  });

  // Close when clicking a nav link
  links.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      if (isOpen) closeDrawer();
    });
  });

  // Close when clicking the backdrop overlay
  if (overlay) {
    overlay.addEventListener('click', closeDrawer);
  }

  // Close on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen) closeDrawer();
  });
})();

// =========================================
// PARTICLE SYSTEM
// =========================================
(function initParticles() {
  const canvas = $('#particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles = [], animId;

  const COLORS = ['rgba(0,212,255,', 'rgba(155,93,229,', 'rgba(247,37,133,', 'rgba(245,197,66,'];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createParticle() {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 1.5 + 0.3,
      alpha: Math.random() * 0.5 + 0.1,
      color,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.02 + Math.random() * 0.02,
    };
  }

  function init() {
    resize();
    const count = Math.min(120, Math.floor((W * H) / 12000));
    particles = Array.from({ length: count }, createParticle);
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 140) {
          const alpha = (1 - dist / 140) * 0.08;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(0,212,255,${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    particles.forEach(p => {
      p.pulse += p.pulseSpeed;
      const alpha = p.alpha * (0.7 + 0.3 * Math.sin(p.pulse));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color + alpha + ')';
      ctx.fill();
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10;
      if (p.y > H + 10) p.y = -10;
    });
    animId = raf(animate);
  }

  window.addEventListener('resize', () => { resize(); });
  init();
  animate();
})();

// =========================================
// SHARED HUD HELPERS
// =========================================
const canHoverFine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const isPortraitHud = () =>
  window.matchMedia('(max-width: 767px)').matches &&
  !window.matchMedia('(orientation: landscape) and (max-height: 500px)').matches;
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// =========================================
// NAVIGATION  +  NAVBAR AUTO-HIDE ON HERO
// =========================================
(function initNav() {
  const navbar   = $('#navbar');
  const toggle   = $('#nav-toggle');
  const navLinks = $('#nav-links');
  const links    = $$('.nav-link');
  const hero     = $('#home');

  // ── Hide navbar when hero section is in view (desktop / landscape) ──
  if (hero && navbar) {
    const obs = new IntersectionObserver(
      ([entry]) => {
        navbar.classList.toggle('navbar-hero-hidden', entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    obs.observe(hero);
  }

  // Scroll background effect
  window.addEventListener('scroll', () => {
    if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 50);
    if (!isPortraitHud()) updateActiveLink();
  }, { passive: true });

  links.forEach(link => {
    link.addEventListener('click', () => {
      navLinks?.classList.remove('open');
      document.body.classList.remove('nav-open');
      const spans = toggle ? $$('span', toggle) : [];
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });

  function updateActiveLink() {
    const sections = $$('section[id]');
    let current = 'home';
    sections.forEach(sec => {
      if (window.scrollY + 220 >= sec.offsetTop) current = sec.id;
    });
    links.forEach(link => {
      link.classList.toggle('active', link.dataset.section === current);
    });
  }

  updateActiveLink();
})();

// =========================================
// BATTLEFRONT NAV LIST + MOBILE HUD STAGE + LETTER GLOW
// =========================================
(function initBfsControls() {
  const listItems = $$('.bfs-list-item');
  const infoBar   = $('#bfs-info-bar');
  const sweepEl   = $('#hud-stage-sweep');
  const nameEl    = $('.bfs-selected-name');
  const subEl     = $('.bfs-selected-sub');
  const navLinks  = $$('.nav-link');

  const nameMap = {
    '#home':      ['DEBJIT',     'GAME ARTIST & SPINE ANIMATOR'],
    '#about':     ['ABOUT',      'IDENTITY'],
    '#portfolio': ['ARTWORK',    'GALLERY'],
    '#spine':     ['ANIMATIONS', 'SPINE 2D'],
    '#skills':    ['SKILLS',     'ABILITIES'],
    '#contact':   ['CONTACT',    'CONNECT'],
  };

  let activeHref = '#home';
  let transitionTimer = null;
  let sweepTimer = null;

  // ── Stagger letter reveal on load ──
  const letters = $$('.pf-letter');
  letters.forEach((letter, i) => {
    if (prefersReducedMotion()) {
      letter.style.opacity = '1';
      letter.style.transform = 'none';
      return;
    }
    letter.style.opacity   = '0';
    letter.style.transform = 'translateY(16px)';
    letter.style.transition = 'opacity 0.4s ease, transform 0.4s cubic-bezier(0.22,1,0.36,1)';
    setTimeout(() => {
      letter.style.opacity   = '1';
      letter.style.transform = 'translateY(0)';
    }, 600 + i * 60);
  });

  function revealSectionContents(sec) {
    if (!sec) return;
    sec.querySelectorAll('.anim-fade-up').forEach(el => el.classList.add('visible'));
    if (sec.id === 'skills') {
      sec.querySelectorAll('.skill-fill').forEach(fill => {
        const w = fill.dataset.w || '0';
        requestAnimationFrame(() => { fill.style.width = w + '%'; });
      });
    }
  }

  function triggerHudMotion() {
    if (prefersReducedMotion()) return;
    clearTimeout(transitionTimer);
    clearTimeout(sweepTimer);
    document.body.classList.remove('hud-transitioning');
    if (sweepEl) sweepEl.classList.remove('sweeping');
    // Force reflow so rapid taps replay animation cleanly
    void (infoBar || document.body).offsetWidth;
    document.body.classList.add('hud-transitioning');
    if (sweepEl) sweepEl.classList.add('sweeping');

    transitionTimer = setTimeout(() => {
      document.body.classList.remove('hud-transitioning');
    }, 280);
    sweepTimer = setTimeout(() => {
      if (sweepEl) sweepEl.classList.remove('sweeping');
    }, 300);
  }

  function setActiveNavItem(href) {
    activeHref = href;
    const targetSec = href.replace('#', '');
    listItems.forEach(i => {
      const isMatch = i.dataset.href === href;
      i.classList.toggle('active', isMatch);
    });
    $$('.bfs-item-sel').forEach(s => s.remove());
    const activeItem = listItems.find(i => i.dataset.href === href);
    if (activeItem) {
      const selDot = document.createElement('div');
      selDot.className = 'bfs-item-sel';
      activeItem.appendChild(selDot);
    }
    navLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.section === targetSec);
    });
  }

  function updateHeaderLabels(href, instant) {
    const [n, s] = nameMap[href] || ['DEBJIT', 'GAME ARTIST & SPINE ANIMATOR'];
    if (instant || isPortraitHud() || prefersReducedMotion()) {
      if (nameEl) { nameEl.style.opacity = '1'; nameEl.textContent = n; }
      if (subEl)  { subEl.style.opacity  = '1'; subEl.textContent  = s; }
      return;
    }
    if (nameEl) { nameEl.style.opacity = '0'; setTimeout(() => { nameEl.textContent = n; nameEl.style.transition = 'opacity 0.25s'; nameEl.style.opacity = '1'; }, 160); }
    if (subEl)  { subEl.style.opacity  = '0'; setTimeout(() => { subEl.textContent  = s; subEl.style.transition  = 'opacity 0.25s'; subEl.style.opacity  = '1'; }, 220); }
  }

  function applyPortraitStage(href, animate) {
    const sections = $$('section.section');
    if (href === '#home') {
      document.body.classList.remove('hud-section-view');
      sections.forEach(sec => sec.classList.remove('hud-active'));
    } else {
      document.body.classList.add('hud-section-view');
      const target = document.querySelector(href);
      sections.forEach(sec => {
        const isTarget = sec === target;
        sec.classList.toggle('hud-active', isTarget);
        if (isTarget) {
          revealSectionContents(sec);
        }
      });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (animate) triggerHudMotion();
  }

  function updateHudMetrics() {
    if (!isPortraitHud()) {
      document.documentElement.style.removeProperty('--hud-header-h');
      document.documentElement.style.removeProperty('--hud-deck-h');
      return;
    }
    const navEl = $('#bfs-nav');
    if (infoBar) {
      document.documentElement.style.setProperty('--hud-header-h', `${Math.ceil(infoBar.getBoundingClientRect().height)}px`);
    }
    if (navEl) {
      document.documentElement.style.setProperty('--hud-deck-h', `${Math.ceil(navEl.getBoundingClientRect().height)}px`);
    }
  }

  function syncLayoutMode() {
    updateHudMetrics();
    if (isPortraitHud()) {
      applyPortraitStage(activeHref, false);
      updateHeaderLabels(activeHref, true);
    } else {
      document.body.classList.remove('hud-section-view', 'hud-transitioning');
      $$('section.section').forEach(sec => sec.classList.remove('hud-active'));
    }
  }

  // Expose helper so top navbar clicks can also sync HUD state on desktop/landscape
  window.__syncBfsHud = (href) => {
    setActiveNavItem(href);
    updateHeaderLabels(href, false);
  };

  // ── Navigation list items ──
  listItems.forEach((item, idx) => {
    if (!isPortraitHud() && !prefersReducedMotion()) {
      item.style.opacity = '0';
      item.style.transform = 'translateX(-18px)';
      setTimeout(() => {
        item.style.transition = 'opacity 0.35s ease, transform 0.35s cubic-bezier(0.22,1,0.36,1)';
        item.style.opacity = '1';
        item.style.transform = 'translateX(0)';
      }, 120 + idx * 70);
    }

    item.addEventListener('click', () => {
      const href = item.dataset.href;
      if (!href) return;

      const changed = href !== activeHref;
      setActiveNavItem(href);

      // Tap pulse feedback on mobile / deck
      item.classList.add('hud-tapped');
      setTimeout(() => item.classList.remove('hud-tapped'), 180);

      if (isPortraitHud()) {
        updateHeaderLabels(href, true);
        applyPortraitStage(href, changed);
      } else {
        updateHeaderLabels(href, false);
        triggerRipple(item);
        const scrollBehavior = (!canHoverFine() || prefersReducedMotion()) ? 'auto' : 'smooth';
        setTimeout(() => {
          const target = document.querySelector(href);
          if (target) target.scrollIntoView({ behavior: scrollBehavior });
        }, scrollBehavior === 'auto' ? 0 : 200);
      }
    });

    // Hover highlight indent only on desktop fine-pointer devices
    item.addEventListener('mouseenter', () => {
      if (canHoverFine() && !isPortraitHud()) item.style.paddingLeft = '22px';
    });
    item.addEventListener('mouseleave', () => {
      item.style.paddingLeft = '';
    });
  });

  window.addEventListener('resize', syncLayoutMode, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(syncLayoutMode, 80));
  document.fonts?.ready?.then(updateHudMetrics);
  if (typeof ResizeObserver !== 'undefined') {
    const hudRo = new ResizeObserver(updateHudMetrics);
    if (infoBar) hudRo.observe(infoBar);
    const navEl = $('#bfs-nav');
    if (navEl) hudRo.observe(navEl);
  }
  syncLayoutMode();

  // ── Shared ripple helper ──
  function triggerRipple(el) {
    if (prefersReducedMotion()) return;
    const ripple = document.createElement('span');
    ripple.style.cssText = `
      position:absolute; border-radius:50%; pointer-events:none;
      width:8px; height:8px;
      top:50%; left:50%; transform:translate(-50%,-50%) scale(0);
      background:rgba(0,212,255,0.35);
      animation: bfsRippleKf 0.55s ease-out forwards;
    `;
    if (!document.getElementById('bfs-ripple-kf')) {
      const style = document.createElement('style');
      style.id = 'bfs-ripple-kf';
      style.textContent = '@keyframes bfsRippleKf { to { transform:translate(-50%,-50%) scale(14); opacity:0; } }';
      document.head.appendChild(style);
    }
    el.style.position = el.style.position || 'relative';
    el.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  }

})();



// =========================================
// COUNTER ANIMATION (hero stats)
// =========================================
(function initCounters() {
  const counters = $$('[data-target]');
  let started = false;

  function animateCounters() {
    counters.forEach(el => {
      const target = parseInt(el.dataset.target);
      const duration = 1800;
      const start = performance.now();

      function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target);
        if (progress < 1) raf(update);
        else el.textContent = target;
      }

      raf(update);
    });
  }

  // Trigger on hero visible
  const hero = $('#home');
  const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !started) {
      started = true;
      setTimeout(animateCounters, 1000);
    }
  }, { threshold: 0.3 });

  if (hero) observer.observe(hero);
})();

// =========================================
// SCROLL ANIMATIONS (Intersection Observer)
// =========================================
(function initScrollAnimations() {
  const animEls = $$('.about-container, .portfolio-card, .spine-card, .skill-item, .achievement-item, .contact-info-item, .contact-form, .section-header');

  animEls.forEach((el, i) => {
    el.classList.add('anim-fade-up');
    el.style.transitionDelay = `${(i % 4) * 0.08}s`;
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  animEls.forEach(el => observer.observe(el));
})();

// =========================================
// SPINE VIDEO HOVER-TO-PLAY
// =========================================
(function initSpineVideos() {
  const cards = $$('.spine-card');

  cards.forEach(card => {
    const video   = card.querySelector('.spine-video');
    const overlay = card.querySelector('.spine-play-overlay');
    if (!video) return;

    // Pause at load — shows first frame as "poster"
    video.pause();

    card.addEventListener('mouseenter', () => {
      video.play().catch(() => {}); // catch autoplay policy errors silently
    });

    card.addEventListener('mouseleave', () => {
      video.pause();
      video.currentTime = 0; // reset to start so poster frame shows
    });

    // Tapping the overlay on touch devices also starts playback
    if (overlay) {
      overlay.addEventListener('click', () => {
        video.play().catch(() => {});
      });
    }
  });
})();


// =========================================
// SKILL BARS ANIMATION
// =========================================
(function initSkillBars() {
  const fills = $$('.skill-fill');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        const w = fill.dataset.w || '0';
        setTimeout(() => { fill.style.width = w + '%'; }, 200);
        observer.unobserve(fill);
      }
    });
  }, { threshold: 0.3 });

  fills.forEach(f => observer.observe(f));
})();

// =========================================
// PORTFOLIO FILTER
// =========================================
(function initPortfolioFilter() {
  const filterBtns = $$('.filter-btn');
  const cards = $$('.portfolio-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      cards.forEach((card, i) => {
        const match = filter === 'all' || card.dataset.category === filter;
        if (match) {
          card.classList.remove('hidden');
          card.style.animationDelay = `${i * 0.06}s`;
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
})();

// =========================================
// LIGHTBOX (artwork fullscreen viewer)
// =========================================
(function initLightbox() {
  const lightbox  = $('#art-lightbox');
  const lbImg     = $('#lb-img');
  const lbTitle   = $('#lb-title');
  const lbCounter = $('#lb-counter');
  const lbClose   = $('#lb-close');
  const lbPrev    = $('#lb-prev');
  const lbNext    = $('#lb-next');

  // Source of truth — matches the HTML card order
  const artworks = [
    { src: 'assets/Artworks/creepy girl.png',           title: 'Creepy Girl' },
    { src: 'assets/Artworks/Arabian King.png',           title: 'Arabian King' },
    { src: 'assets/Artworks/Slot Indian King.png',       title: 'Slot Indian King' },
    { src: 'assets/Artworks/TRIBAL MONSTER.png',         title: 'Tribal Monster' },
    { src: 'assets/Artworks/VIKING SLOT PORTRAIT.png',   title: 'Viking Slot Portrait' },
    { src: 'assets/Artworks/MR.EMPLOYEE.png',            title: 'MR. EMPLOYEE' },
  ];

  let current = 0;

  function open(idx) {
    current = ((idx % artworks.length) + artworks.length) % artworks.length;
    loadSlide(current);
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    lbImg.focus?.();
  }

  function close() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  function loadSlide(idx) {
    const art = artworks[idx];
    // Fade-out → swap src → fade-in
    lbImg.classList.add('switching');
    setTimeout(() => {
      lbImg.src = art.src;
      lbImg.alt = art.title;
      lbTitle.textContent = art.title;
      lbCounter.textContent = `${idx + 1} / ${artworks.length}`;
      lbImg.onload = () => lbImg.classList.remove('switching');
      // Fallback if already cached
      if (lbImg.complete) lbImg.classList.remove('switching');
    }, 180);
  }

  function prev() { current = (current - 1 + artworks.length) % artworks.length; loadSlide(current); }
  function next() { current = (current + 1) % artworks.length; loadSlide(current); }

  // Card click → open lightbox
  $$('.portfolio-card').forEach((card, i) => {
    card.addEventListener('click', () => open(i));
  });
  $$('.card-view-btn').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); open(parseInt(btn.dataset.idx || 0)); });
  });

  // Controls
  lbClose?.addEventListener('click', close);
  lightbox?.addEventListener('click', e => { if (e.target === lightbox) close(); });
  lbPrev?.addEventListener('click', prev);
  lbNext?.addEventListener('click', next);

  // Keyboard
  document.addEventListener('keydown', e => {
    if (!lightbox?.classList.contains('open')) return;
    if (e.key === 'Escape')     close();
    if (e.key === 'ArrowLeft')  prev();
    if (e.key === 'ArrowRight') next();
  });

  // Touch swipe
  let tx = 0;
  lightbox?.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  lightbox?.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
  }, { passive: true });
})();





// =========================================
// CONTACT FORM (Web3Forms static form-to-email)
// =========================================
(function initContactForm() {
  // Replace YOUR_ACCESS_KEY_HERE with your free public Web3Forms Access Key
  // created for debjit2441139@gmail.com at https://web3forms.com
  const WEB3FORMS_ACCESS_KEY = 'YOUR_ACCESS_KEY_HERE';
  const WEB3FORMS_ENDPOINT   = 'https://api.web3forms.com/submit';
  const MAX_MESSAGE_LENGTH   = 2000;

  const form       = $('#contact-form');
  const statusEl   = $('#contact-status');
  const submitBtn  = $('#contact-submit-btn');
  const btnLabel   = submitBtn?.querySelector('.btn-label') || submitBtn?.querySelector('span:not(.btn-glow)');
  const toast      = $('#toast-msg');
  const toastText  = $('#toast-text');

  let isSubmitting = false;
  let blurTimer    = null;

  function showToast(msg, success = true) {
    if (!toast || !toastText) return;
    toastText.textContent = msg;
    toast.style.borderColor = success ? 'rgba(6,214,160,0.4)' : 'rgba(247,37,133,0.4)';
    toast.style.color = success ? 'var(--accent-green)' : 'var(--accent-pink)';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3800);
  }

  function setStatus(type, text, showRetry = false) {
    if (!statusEl) return;
    statusEl.hidden = false;
    statusEl.className = `contact-status ${type === 'success' ? 'is-success' : 'is-error'}`;
    statusEl.textContent = '';

    const msgSpan = document.createElement('span');
    msgSpan.textContent = text;
    statusEl.appendChild(msgSpan);

    if (showRetry) {
      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'contact-retry-btn';
      retryBtn.id = 'contact-retry-btn';
      retryBtn.textContent = 'RETRY';
      retryBtn.addEventListener('click', () => form?.requestSubmit());
      statusEl.appendChild(retryBtn);
    }
  }

  function clearStatus() {
    if (!statusEl) return;
    statusEl.hidden = true;
    statusEl.textContent = '';
    statusEl.className = 'contact-status';
  }

  // Keep mobile keyboard from hiding inputs or submit button
  form?.addEventListener('focusin', e => {
    if (!e.target.matches('input, textarea, select')) return;
    clearTimeout(blurTimer);
    if (isPortraitHud()) {
      document.body.classList.add('hud-input-focused');
      setTimeout(() => e.target.scrollIntoView({ block: 'center', behavior: 'auto' }), 150);
    }
  });

  form?.addEventListener('focusout', () => {
    clearTimeout(blurTimer);
    blurTimer = setTimeout(() => {
      if (!form.contains(document.activeElement)) {
        document.body.classList.remove('hud-input-focused');
      }
    }, 180);
  });

  form?.addEventListener('submit', async e => {
    e.preventDefault();
    if (isSubmitting) return;

    // Silent block if hidden honeypot field was filled by a bot
    const botcheck = $('#botcheck-input');
    if (botcheck?.checked) return;

    const name        = $('#name-input')?.value.trim() || '';
    const email       = $('#email-input')?.value.trim() || '';
    const projectType = $('#project-type')?.value || '';
    const message     = $('#message-input')?.value.trim() || '';

    if (!name || !email || !message) {
      const msg = 'Please fill in your name, email, and message.';
      setStatus('error', msg);
      showToast(msg, false);
      return;
    }

    const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailReg.test(email)) {
      const msg = 'Please enter a valid email address.';
      setStatus('error', msg);
      showToast(msg, false);
      return;
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      const msg = `Message exceeds ${MAX_MESSAGE_LENGTH} character limit.`;
      setStatus('error', msg);
      showToast(msg, false);
      return;
    }

    if (!WEB3FORMS_ACCESS_KEY || WEB3FORMS_ACCESS_KEY === 'YOUR_ACCESS_KEY_HERE') {
      const msg = 'Email service not configured yet. Add your Web3Forms Access Key in app.js.';
      setStatus('error', msg, true);
      showToast(msg, false);
      return;
    }

    isSubmitting = true;
    clearStatus();
    if (btnLabel) btnLabel.textContent = 'TRANSMITTING...';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add('is-loading');
    }

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `Portfolio message from ${name}`,
          from_name: name,
          name,
          email,
          replyto: email,
          project_type: projectType || 'Not specified',
          message,
          botcheck: '',
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Transmission failed.');
      }

      form.reset();
      document.body.classList.remove('hud-input-focused');
      setStatus('success', 'Transmission sent');
      showToast('Transmission sent ✓');
    } catch (err) {
      const errMsg = err?.message ? `Transmission failed: ${err.message}` : 'Transmission failed. Please retry.';
      setStatus('error', errMsg, true);
      showToast('Transmission failed. Tap RETRY.', false);
    } finally {
      isSubmitting = false;
      if (btnLabel) btnLabel.textContent = 'SEND MESSAGE';
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('is-loading');
      }
    }
  });
})();

// =========================================
// RANDOM IMAGE SHUFFLE (on load)
// =========================================
(function shufflePortfolioImages() {
  const cards = $$('.portfolio-card');
  // Randomly reorder the visual appearance
  const shuffled = [...cards].sort(() => Math.random() - 0.5);
  // We keep the DOM order but apply random staggered reveal animations
  cards.forEach((card, i) => {
    card.style.animationDelay = `${Math.random() * 0.4}s`;
  });
})();

// =========================================
// CURSOR GLOW EFFECT (fine-pointer hover devices only)
// =========================================
(function initCursorGlow() {
  if (!canHoverFine() || prefersReducedMotion()) return;
  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(0,212,255,0.04) 0%, transparent 70%);
    pointer-events: none;
    z-index: 1;
    transform: translate(-50%, -50%);
    transition: opacity 0.3s ease;
    top: 0; left: 0;
  `;
  document.body.appendChild(glow);

  let mx = -1000, my = -1000;
  let cx = -1000, cy = -1000;

  window.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  }, { passive: true });

  function animateCursor() {
    cx += (mx - cx) * 0.08;
    cy += (my - cy) * 0.08;
    glow.style.left = cx + 'px';
    glow.style.top = cy + 'px';
    raf(animateCursor);
  }

  animateCursor();
})();

// =========================================
// SPINE PLACEHOLDER HOVER EFFECT
// =========================================
(function initSpinePlaceholders() {
  const placeholders = $$('.spine-placeholder');
  placeholders.forEach(ph => {
    ph.addEventListener('mouseenter', () => {
      ph.style.background = 'linear-gradient(135deg, rgba(155,93,229,0.12), rgba(0,212,255,0.06))';
    });
    ph.addEventListener('mouseleave', () => {
      ph.style.background = '';
    });
  });
})();

// =========================================
// HERO TYPING EFFECT (subtitle)
// =========================================
(function initTypingEffect() {
  const el = document.querySelector('.hero-subtitle');
  if (!el) return;

  const text = el.textContent;
  el.textContent = '';
  el.style.visibility = 'visible';

  let i = 0;
  function type() {
    if (i < text.length) {
      el.textContent += text[i++];
      setTimeout(type, 60);
    }
  }

  setTimeout(type, 400);
})();

// =========================================
// SMOOTH SCROLL FOR NAV LINKS (disabled on touch devices)
// =========================================
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const href = link.getAttribute('href');
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    if (window.__syncBfsHud) window.__syncBfsHud(href);
    const offset = href === '#home' ? 0 : 72;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: (!canHoverFine() || isPortraitHud() || prefersReducedMotion()) ? 'auto' : 'smooth' });
  });
});

// =========================================
// DOWNLOAD CV BUTTON
// =========================================
document.querySelector('#download-cv-btn')?.addEventListener('click', e => {
  e.preventDefault();
  const btn = e.currentTarget;
  const origText = btn.querySelector('span') ? btn.querySelector('span').textContent : btn.textContent;
  // Simulate download
  btn.style.opacity = '0.6';
  setTimeout(() => {
    btn.style.opacity = '1';
    // In production, replace with: window.location.href = 'assets/CV_Aria_Chen.pdf';
    alert('📄 CV download would start here.\nReplace #download-cv-btn href with your actual PDF path.');
  }, 600);
});

// =========================================
// AVATAR IMAGE FALLBACK
// =========================================
document.getElementById('avatar-img')?.addEventListener('error', function() {
  this.style.display = 'none';
  const frame = this.parentElement;
  if (frame) {
    frame.style.background = 'linear-gradient(135deg, rgba(0,212,255,0.05), rgba(155,93,229,0.08))';
    const placeholder = document.createElement('div');
    placeholder.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;';
    placeholder.innerHTML = `
      <div style="width:80px;height:80px;border:2px solid rgba(0,212,255,0.3);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:2rem;">👤</div>
      <span style="font-family:var(--font-heading);font-size:0.65rem;letter-spacing:3px;color:var(--text-muted);">ARTIST PHOTO</span>
    `;
    frame.appendChild(placeholder);
  }
});

// Portfolio image fallback
document.querySelectorAll('.portfolio-card img').forEach((img, i) => {
  img.addEventListener('error', function() {
    const colors = ['#0d1a2e', '#14102b', '#1a0d1e', '#0a1a1a', '#1a1208', '#0d1a1a'];
    const labels = ['Character UI', 'Event Design', 'Main Menu', 'Battle HUD', 'Gacha Screen', 'Winter Event'];
    this.style.display = 'none';
    const wrap = this.parentElement;
    if (wrap) {
      wrap.style.background = colors[i] || colors[0];
      wrap.style.display = 'flex';
      wrap.style.alignItems = 'center';
      wrap.style.justifyContent = 'center';
      const ph = document.createElement('div');
      ph.style.cssText = 'text-align:center;padding:24px;';
      ph.innerHTML = `
        <div style="font-size:3rem;margin-bottom:12px;">🎮</div>
        <div style="font-family:var(--font-heading);font-size:0.75rem;letter-spacing:2px;color:rgba(0,212,255,0.6);">${labels[i] || 'PORTFOLIO WORK'}</div>
        <div style="font-size:0.7rem;color:rgba(255,255,255,0.3);margin-top:6px;">Place image in assets/ folder</div>
      `;
      wrap.appendChild(ph);
    }
  });
});

console.log('%c[DEBJIT PORTFOLIO]%c Loaded successfully ✓', 'color:#00d4ff;font-family:monospace;font-weight:bold;font-size:14px;', 'color:#8b95b0;font-family:monospace;');

// =========================================
// PORTFOLIO MORE BUTTON (show 6, hide rest)
// =========================================
(function initMoreButton() {
  const moreRow = $('#portfolio-more-row');
  const moreBtn = $('#portfolio-more-btn');
  const grid    = $('#portfolio-grid');
  if (!grid || !moreBtn) return;

  const MAX_VISIBLE = 6; // always show 6 (3×2 grid)
  let expanded = false;

  function getAllCards() {
    return Array.from($$('.portfolio-card'));
  }

  function updateVisibility() {
    const cards = getAllCards();
    const hasMore = cards.length > MAX_VISIBLE;

    cards.forEach((c, i) => {
      if (expanded || i < MAX_VISIBLE) {
        c.style.display = '';
      } else {
        c.style.display = 'none';
      }
    });

    // Show/hide MORE row
    if (moreRow) moreRow.classList.toggle('hidden', !hasMore);
    // Update button state
    if (moreBtn) {
      const span = moreBtn.querySelector('span');
      if (span) span.textContent = expanded ? 'LESS' : 'MORE';
      moreBtn.classList.toggle('expanded', expanded);
    }
  }

  moreBtn.addEventListener('click', () => {
    expanded = !expanded;
    updateVisibility();
    if (!expanded) {
      // Scroll back up to portfolio section
      const section = document.getElementById('portfolio');
      if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  // Also re-run after filter changes (since filter shows/hides cards)
  document.addEventListener('filterChanged', () => {
    expanded = false;
    updateVisibility();
  });

  updateVisibility();
})();

// =========================================
// CV VIEWER (futuristic in-page viewer)
// =========================================
(function initCVViewer() {
  const openBtn    = $('#open-cv-btn');
  const viewer     = $('#cv-viewer');
  const closeBtn   = $('#cv-close');
  const zoomIn     = $('#cv-zoom-in');
  const zoomOut    = $('#cv-zoom-out');
  const zoomLabel  = $('#cv-zoom-label');
  const scrollUp   = $('#cv-scroll-up');
  const scrollDown = $('#cv-scroll-down');
  const frameWrap  = $('#cv-frame-wrap');
  const inner      = $('#cv-inner');

  if (!viewer || !openBtn) return;

  let zoom = 1.0;
  const ZOOM_STEP = 0.1;
  const ZOOM_MIN  = 0.7;
  const ZOOM_MAX  = 2.0;
  const SCROLL_BY = 140;

  function openViewer() {
    viewer.classList.add('cv-open');
    document.body.style.overflow = 'hidden';
  }

  function closeViewer() {
    viewer.classList.remove('cv-open');
    document.body.style.overflow = '';
  }

  function applyZoom() {
    if (!inner) return;
    inner.style.transform = `scale(${zoom})`;
    if (zoomLabel) zoomLabel.textContent = Math.round(zoom * 100) + '%';
  }

  openBtn.addEventListener('click', openViewer);

  closeBtn?.addEventListener('click', closeViewer);

  // Click backdrop (outside modal content) to close
  viewer.addEventListener('click', e => {
    if (e.target === viewer) closeViewer();
  });

  // Keyboard
  document.addEventListener('keydown', e => {
    if (!viewer.classList.contains('cv-open')) return;
    if (e.key === 'Escape') closeViewer();
    if (e.key === '+' || e.key === '=') { zoom = Math.min(zoom + ZOOM_STEP, ZOOM_MAX); applyZoom(); }
    if (e.key === '-')                   { zoom = Math.max(zoom - ZOOM_STEP, ZOOM_MIN); applyZoom(); }
  });

  // Zoom controls
  zoomIn?.addEventListener('click', () => {
    zoom = Math.min(zoom + ZOOM_STEP, ZOOM_MAX);
    applyZoom();
  });

  zoomOut?.addEventListener('click', () => {
    zoom = Math.max(zoom - ZOOM_STEP, ZOOM_MIN);
    applyZoom();
  });

  // Scroll controls
  scrollUp?.addEventListener('click', () => {
    if (frameWrap) frameWrap.scrollBy({ top: -SCROLL_BY, behavior: 'smooth' });
  });

  scrollDown?.addEventListener('click', () => {
    if (frameWrap) frameWrap.scrollBy({ top: SCROLL_BY, behavior: 'smooth' });
  });
})();

// =========================================
// NAV ITEM CLICK RIPPLE
// =========================================
(function initNavRipple() {
  $$('.bfs-list-item').forEach(item => {
    item.addEventListener('mousedown', e => {
      const rect = item.getBoundingClientRect();
      const rip  = document.createElement('div');
      rip.className = 'bfs-ripple';
      rip.style.left = (e.clientX - rect.left) + 'px';
      rip.style.top  = (e.clientY - rect.top)  + 'px';
      item.appendChild(rip);
      rip.addEventListener('animationend', () => rip.remove(), { once: true });
    });
  });
})();

// =========================================
// SPINE VIDEO POPUP PLAYER
// =========================================
(function initSpinePopup() {
  const popup     = $('#spine-popup');
  const backdrop  = $('#spine-popup-backdrop');
  const closeBtn  = $('#spine-popup-close');
  const popVideo  = $('#spine-popup-video');
  const popTitle  = $('#spine-popup-title');
  const bigPlay   = $('#spine-popup-bigplay');
  const clickArea = $('#spine-popup-click-area');

  // Media bar elements
  const playBtn    = $('#spine-play-btn');
  const playIcon   = $('#spine-play-icon');
  const timeCur    = $('#spine-time-cur');
  const timeDur    = $('#spine-time-dur');
  const fillEl     = $('#spine-progress-fill');
  const thumbEl    = $('#spine-progress-thumb');
  const rangeEl    = $('#spine-progress-range');
  const volBtn     = $('#spine-vol-btn');
  const volWave    = $('#spine-vol-wave');
  const volRange   = $('#spine-vol-range');
  const fsBtn      = $('#spine-fs-btn');

  if (!popup || !popVideo) return;

  // Metadata for each card
  const videoData = [
    { src: 'assets/Spine Animation/Slot Character 01.mp4',                                title: 'SLOT CHARACTER' },
    { src: 'assets/Spine Animation/Pegasus_Day_Anim_v10.mp4',                            title: 'PEGASUS DAY ANIMATION' },
    { src: 'assets/Spine Animation/KRAKEN_Ship_Anim_v06.mp4',                            title: 'KRAKEN SHIP ANIMATION' },
    { src: 'assets/Spine Animation/LEPG_Base Game to Free spin Transition_V01_2.mp4',    title: 'FREE SPIN TRANSITION' },
    { src: 'assets/Spine Animation/Batch_Comp_02.mp4',                                   title: 'BATCH_COMP_02' },
  ];

  // SVG icons
  const PLAY_SVG  = `<polygon points="5 3 19 12 5 21 5 3"/>`;
  const PAUSE_SVG = `<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>`;
  const VOL_ON    = `M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07`;
  const VOL_OFF   = `M23 9l-6 6M17 9l6 6`;

  let rafId = null;

  function fmt(s) {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  }

  function openPopup(idx) {
    const data = videoData[idx];
    if (!data) return;
    popTitle.textContent  = data.title;
    popVideo.src          = data.src;
    popVideo.muted        = false;
    popup.classList.add('sp-open');
    document.body.style.overflow = 'hidden';
    popVideo.play().catch(() => {});
    syncPlayState();
    startRaf();
  }

  function closePopup() {
    popup.classList.remove('sp-open');
    document.body.style.overflow = '';
    popVideo.pause();
    popVideo.src = '';
    stopRaf();
  }

  function syncPlayState() {
    const paused = popVideo.paused;
    // Update play icon
    if (playIcon) {
      playIcon.innerHTML = paused ? PLAY_SVG : PAUSE_SVG;
      playIcon.setAttribute('fill', paused ? 'currentColor' : 'none');
      playIcon.setAttribute('stroke', paused ? 'none' : 'currentColor');
      playIcon.setAttribute('stroke-width', paused ? '0' : '2');
    }
    // Big centre play
    if (bigPlay) bigPlay.classList.toggle('visible', paused);
  }

  function updateBar() {
    if (!popVideo.duration) return;
    const pct = (popVideo.currentTime / popVideo.duration) * 100;
    if (fillEl)  fillEl.style.width = pct + '%';
    if (thumbEl) thumbEl.style.left = pct + '%';
    if (rangeEl) rangeEl.value = pct;
    if (timeCur) timeCur.textContent = fmt(popVideo.currentTime);
    if (timeDur) timeDur.textContent = fmt(popVideo.duration);
  }

  function startRaf() {
    stopRaf();
    function tick() { updateBar(); rafId = requestAnimationFrame(tick); }
    rafId = requestAnimationFrame(tick);
  }

  function stopRaf() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }

  // Click spine cards
  $$('.spine-card').forEach((card, i) => {
    card.style.cursor = 'pointer';
    card.addEventListener('click', () => openPopup(i));
  });

  // Close
  closeBtn?.addEventListener('click',  closePopup);
  backdrop?.addEventListener('click',  closePopup);

  // Play/pause toggle
  function togglePlay() {
    if (popVideo.paused) { popVideo.play().catch(() => {}); }
    else { popVideo.pause(); }
  }

  clickArea?.addEventListener('click', togglePlay);
  playBtn?.addEventListener('click',   togglePlay);

  popVideo.addEventListener('play',   syncPlayState);
  popVideo.addEventListener('pause',  syncPlayState);
  popVideo.addEventListener('ended',  syncPlayState);

  // Seek
  rangeEl?.addEventListener('input', () => {
    if (!popVideo.duration) return;
    popVideo.currentTime = (rangeEl.value / 100) * popVideo.duration;
  });

  // Volume mute toggle
  volBtn?.addEventListener('click', () => {
    popVideo.muted = !popVideo.muted;
    if (volWave) volWave.setAttribute('d', popVideo.muted ? VOL_OFF : VOL_ON);
    if (volRange) volRange.value = popVideo.muted ? 0 : popVideo.volume;
  });

  // Volume level
  volRange?.addEventListener('input', () => {
    popVideo.volume = parseFloat(volRange.value);
    popVideo.muted  = (popVideo.volume === 0);
    if (volWave) volWave.setAttribute('d', popVideo.muted ? VOL_OFF : VOL_ON);
  });

  // Fullscreen
  fsBtn?.addEventListener('click', () => {
    const panel = popup.querySelector('.spine-popup-video-wrap');
    if (panel?.requestFullscreen) panel.requestFullscreen().catch(() => {});
  });

  // Keyboard
  document.addEventListener('keydown', e => {
    if (!popup.classList.contains('sp-open')) return;
    if (e.key === 'Escape')     closePopup();
    if (e.key === ' ')          { e.preventDefault(); togglePlay(); }
    if (e.key === 'ArrowRight') popVideo.currentTime = Math.min(popVideo.currentTime + 5, popVideo.duration || 0);
    if (e.key === 'ArrowLeft')  popVideo.currentTime = Math.max(popVideo.currentTime - 5, 0);
    if (e.key === 'ArrowUp')    popVideo.volume = Math.min(1, popVideo.volume + 0.1);
    if (e.key === 'ArrowDown')  popVideo.volume = Math.max(0, popVideo.volume - 0.1);
  });
})();

// =========================================
// CUSTOM GLOWING CURSOR (fine-pointer hover devices only)
// =========================================
(function initCyanCursor() {
  const cursor = document.getElementById('cyan-cursor');
  if (!cursor) return;
  if (!canHoverFine() || isPortraitHud()) {
    cursor.style.display = 'none';
    return;
  }

  let hasMoved = false;

  // Track mouse movement (stay hidden until first real mouse move)
  document.addEventListener('mousemove', (e) => {
    if (isPortraitHud()) {
      cursor.style.opacity = '0';
      return;
    }
    if (!hasMoved) {
      hasMoved = true;
      cursor.style.opacity = '1';
    }
    // The visual tip is at 4,4 in the SVG. We offset by -4px in CSS so 0,0 maps to the actual pointer.
    cursor.style.transform = `translate(${e.clientX - 4}px, ${e.clientY - 4}px)`;
  });

  // Track hover states for interactive elements
  const interactiveSelector = 'a, button, .bfs-cat, .bfs-list-item, .portfolio-card, input, textarea, .nav-logo';

  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactiveSelector)) {
      document.body.classList.add('hovering');
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactiveSelector)) {
      document.body.classList.remove('hovering');
    }
  });

  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursor.style.opacity = '1';
  });
})();
