import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';
import { SplitText } from 'gsap/SplitText';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollTrigger, CustomEase, SplitText, ScrollToPlugin);
CustomEase.create('editorial', '0.22, 1, 0.36, 1');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// 1. Minimal Right-Side Menu & Smooth ScrollToPlugin Navigation
const pageSections = [
  document.querySelector('.hero'),
  document.getElementById('education'),
  document.getElementById('experience'),
  document.getElementById('skills'),
  document.getElementById('origami'),
  document.getElementById('contact'),
].filter(Boolean);

const minimalMenu = document.getElementById('minimal-menu');
const minimalMenuBtns = document.querySelectorAll('.minimal-menu-btn');
const minimalMenuFill = document.getElementById('minimal-menu-fill');

function updateMinimalMenu(activeIdx) {
  minimalMenuBtns.forEach((btn, i) => {
    const active = i === activeIdx;
    btn.classList.toggle('is-active', active);
    if (!prefersReducedMotion) {
      gsap.to(btn, {
        x: active ? -4 : 0,
        duration: 0.24,
        ease: 'editorial',
        overwrite: 'auto',
      });
    }
  });
  if (!minimalMenu) return;
  minimalMenu.classList.toggle('is-on-light', activeIdx === 1 || activeIdx === 4);
  minimalMenu.classList.toggle('is-on-red', activeIdx === 3);

  const shouldShow = activeIdx > 0 && window.innerWidth > 860;
  minimalMenu.inert = !shouldShow;
  if (prefersReducedMotion) {
    minimalMenu.style.opacity = shouldShow ? '1' : '0';
    minimalMenu.style.pointerEvents = shouldShow ? 'auto' : 'none';
    return;
  }
  gsap.to(minimalMenu, {
    opacity: shouldShow ? 1 : 0,
    x: shouldShow ? 0 : 12,
    duration: 0.26,
    ease: 'editorial',
    overwrite: 'auto',
    onStart: () => {
      minimalMenu.style.pointerEvents = shouldShow ? 'auto' : 'none';
    },
  });
}

function animateScrollTo(target) {
  if (!target) return;
  if (prefersReducedMotion) {
    target.scrollIntoView({ behavior: 'auto', block: 'start' });
    return;
  }

  document.documentElement.style.scrollSnapType = 'none';

  gsap.to(window, {
    scrollTo: { y: target, autoKill: true },
    duration: 1.05,
    ease: 'power3.inOut',
    overwrite: 'auto',
    onComplete: () => {
      document.documentElement.style.scrollSnapType = '';
      ScrollTrigger.refresh();
    },
    onInterrupt: () => {
      document.documentElement.style.scrollSnapType = '';
    },
  });
}

if (!prefersReducedMotion && !isCoarsePointer && window.innerWidth > 860) {
  window.addEventListener('keydown', (e) => {
    if (dialog?.open) return;
    if (e.key === 'PageDown' || e.key === 'PageUp') {
      e.preventDefault();
      let active = 0;
      for (let i = 0; i < pageSections.length; i++) {
        if (pageSections[i].getBoundingClientRect().top <= 16) active = i;
      }
      const nextIdx = e.key === 'PageDown' ? active + 1 : active - 1;
      if (pageSections[nextIdx]) animateScrollTo(pageSections[nextIdx]);
    }
  });
}

window.addEventListener(
  'scroll',
  () => {
    let active = 0;
    for (let i = 0; i < pageSections.length; i++) {
      if (pageSections[i].getBoundingClientRect().top <= 24) active = i;
    }
    updateMinimalMenu(active);
  },
  { passive: true }
);

minimalMenuBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const sel = btn.dataset.scrollTarget;
    const target = sel ? document.querySelector(sel) : null;
    if (target) animateScrollTo(target);
  });
});

window.addEventListener('load', () => {
  ScrollTrigger.refresh();
});

// Smooth, slightly slowed ScrollToPlugin glide on all anchor links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const id = anchor.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    animateScrollTo(target);
  });
});

// 2. Hero Intro & Scroll Choreography (static first frame stays readable if JS/motion disabled)
if (!prefersReducedMotion) {
  const heroTl = gsap.timeline({
    defaults: { ease: 'power4.out', force3D: true },
  });

  heroTl
    .from(
      ['.cover-italic-title', '.cover-brand'],
      {
        opacity: 0,
        y: 20,
        duration: 0.85,
        stagger: 0.12,
        clearProps: 'transform,opacity',
      },
      0.04
    )
    .from(
      '.portrait-figure',
      {
        opacity: 0,
        y: 24,
        scale: 0.985,
        duration: 0.9,
        clearProps: 'transform,opacity',
      },
      0.14
    )
    .from(
      ['.hero-kicker-line', '.hero-actions'],
      {
        opacity: 0,
        y: 16,
        duration: 0.75,
        stagger: { each: 0.11, ease: 'power2.out' },
        clearProps: 'transform,opacity',
      },
      0.24
    )
    .from(
      '.site-nav a',
      {
        opacity: 0,
        y: -8,
        duration: 0.6,
        stagger: { each: 0.055, ease: 'power2.out' },
        clearProps: 'transform,opacity',
      },
      0.32
    );

  // Responsive Hero & Origami ScrollTrigger Choreography (matchMedia handles desktop vs mobile cleanly)
  const mm = gsap.matchMedia();

  mm.add('(min-width: 861px)', () => {
    const heroScrollTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    heroScrollTl
      .to('.hero .cover-header', { yPercent: -12, ease: 'none', force3D: true }, 0)
      .to('.portrait-figure img', { yPercent: 10, scale: 1.05, ease: 'none', force3D: true }, 0)
      .to('.cover-intro', { yPercent: -5, ease: 'none', force3D: true }, 0);

    document.querySelectorAll('#origami .archive-frame-item').forEach((item, idx) => {
      if (idx === 0) return;
      gsap.fromTo(
        item,
        { scale: 0.96 },
        {
          scale: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: item,
            scroller: '#origami',
            start: 'top 88%',
            end: 'center 52%',
            scrub: true,
          },
        }
      );
    });
  });

  mm.add('(max-width: 860px)', () => {
    gsap.to('.portrait-figure img', {
      yPercent: 4,
      ease: 'none',
      force3D: true,
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    document.querySelectorAll('#origami .archive-frame-item').forEach((item, idx) => {
      if (idx === 0) return;
      gsap.fromTo(
        item,
        { scale: 0.96 },
        {
          scale: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: item,
            start: 'top 88%',
            end: 'center 58%',
            scrub: true,
          },
        }
      );
      const caption = item.querySelector('.archive-mobile-caption');
      if (caption) {
        gsap.from(caption, {
          y: 12,
          duration: 0.45,
          ease: 'editorial',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: item,
            start: 'top 76%',
            fastScrollEnd: true,
            toggleActions: 'play none none reverse',
          },
        });
      }
    });
  });

  // Top Reading Progress Bar + Side Menu Progress Fill (GPU scaleX / scaleY driven by GSAP)
  const progressBar = document.getElementById('chapter-progress');
  if (progressBar) {
    gsap.to(progressBar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        start: 0,
        end: 'max',
        scrub: true,
      },
    });
  }
  if (minimalMenuFill) {
    gsap.to(minimalMenuFill, {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: {
        start: 0,
        end: 'max',
        scrub: true,
      },
    });
  }

  // Complex Coordinated Chapter Timelines (Opacity stays 1 at rest; fastScrollEnd prevents mid-tween stalls)
  const eduTl = gsap.timeline({
    scrollTrigger: {
      trigger: '#education',
      start: 'top 82%',
      fastScrollEnd: true,
      toggleActions: 'play none none reverse',
    },
  });
  eduTl
    .from('#education .section-head', { x: -20, duration: 0.45, ease: 'editorial', clearProps: 'transform' })
    .from('#education .mosaic > *', {
      y: 22,
      scale: 0.98,
      duration: 0.55,
      stagger: 0.08,
      ease: 'editorial',
      force3D: true,
      clearProps: 'transform',
    }, 0.06);

  const expTl = gsap.timeline({
    scrollTrigger: {
      trigger: '#experience',
      start: 'top 82%',
      fastScrollEnd: true,
      toggleActions: 'play none none reverse',
    },
  });
  expTl
    .from('#experience .section-head-split', {
      y: 16,
      duration: 0.5,
      ease: 'editorial',
      clearProps: 'transform',
    })
    .from('#experience .filter-btn', {
      y: 8,
      duration: 0.32,
      stagger: 0.04,
      ease: 'editorial',
      clearProps: 'transform',
    }, 0.08)
    .from('#experience .dossier-cell', {
      x: (i) => (i % 2 === 0 ? -14 : 14),
      y: 14,
      duration: 0.48,
      stagger: { each: 0.04, ease: 'power2.out' },
      ease: 'editorial',
      force3D: true,
      clearProps: 'transform',
    }, 0.12);

  const skillsTl = gsap.timeline({
    scrollTrigger: {
      trigger: '#skills',
      start: 'top 82%',
      fastScrollEnd: true,
      toggleActions: 'play none none reverse',
    },
  });
  skillsTl
    .from('#skills .section-head', { x: -20, duration: 0.45, ease: 'editorial', clearProps: 'transform' })
    .from('#skills .skills-mosaic .cell', {
      y: 22,
      duration: 0.52,
      stagger: { each: 0.07, ease: 'power2.out' },
      ease: 'editorial',
      force3D: true,
      clearProps: 'transform',
    }, 0.08);

  const origamiTl = gsap.timeline({
    scrollTrigger: {
      trigger: '#origami',
      start: 'top 82%',
      fastScrollEnd: true,
      toggleActions: 'play none none reverse',
    },
  });
  origamiTl
    .from('#origami .archive-index', { x: -20, duration: 0.5, ease: 'editorial', force3D: true, clearProps: 'transform' }, 0)
    .from('#origami .archive-meta-panel', { x: 20, duration: 0.5, ease: 'editorial', force3D: true, clearProps: 'transform' }, 0.06);

  // Correspondence Closing Timeline (rule draw, opacity stays 1 at rest)
  const footerTl = gsap.timeline({
    scrollTrigger: {
      trigger: '#contact',
      start: 'top 92%',
      fastScrollEnd: true,
      toggleActions: 'play none none reverse',
    },
  });
  footerTl.from('#contact .footer-rule', {
    scaleX: 0,
    transformOrigin: 'left center',
    duration: 0.6,
    ease: 'editorial',
    clearProps: 'transform',
  });

  // Responsive Masked Line Splits (Education cards, Section headings, Hero lead)
  document.fonts.ready.then(() => {
    const eduTextNodes = document.querySelectorAll('#education .mosaic h3, #education .mosaic p, #education .mosaic li');
    eduTextNodes.forEach((node, idx) => {
      SplitText.create(node, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 100,
            duration: 0.52,
            stagger: 0.045,
            delay: Math.min(idx * 0.03, 0.22),
            ease: 'editorial',
            scrollTrigger: {
              trigger: '#education',
              start: 'top 82%',
              fastScrollEnd: true,
              toggleActions: 'play none none reverse',
            },
          });
        },
      });
    });

    const splitTargets = [
      { el: '#education .section-head h2', trigger: '#education' },
      { el: '#experience .section-head h2', trigger: '#experience' },
      { el: '#skills .section-head h2', trigger: '#skills' },
      { el: '#origami .archive-title', trigger: '#origami' },
    ];

    splitTargets.forEach(({ el, trigger }) => {
      const node = document.querySelector(el);
      if (!node) return;
      SplitText.create(node, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 105,
            duration: 0.6,
            stagger: 0.08,
            ease: 'editorial',
            scrollTrigger: {
              trigger,
              start: 'top 82%',
              fastScrollEnd: true,
              toggleActions: 'play none none reverse',
            },
          });
        },
      });
    });

    const heroLead = document.querySelector('.cover-intro .intro-copy');
    if (heroLead) {
      SplitText.create(heroLead, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 100,
            duration: 0.65,
            stagger: 0.06,
            delay: 0.18,
            ease: 'editorial',
          });
        },
      });
    }

    ScrollTrigger.refresh();
  });

  // Magnetic & Tactile GSAP Button Animations (pure quickTo — never overwritten)
  if (isFinePointer) {
    const magneticTargets = document.querySelectorAll(
      '.site-nav a, .btn-red, .btn-outline, .filter-btn, .expand-all-btn, .dialog-close, .minimal-menu-btn'
    );
    magneticTargets.forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });
      const scaleTo = gsap.quickTo(el, 'scale', { duration: 0.22, ease: 'power2.out' });

      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        xTo(relX * 8);
        yTo(relY * 5);
      });

      el.addEventListener('pointerleave', () => {
        xTo(0);
        yTo(0);
        scaleTo(1);
      });

      el.addEventListener('pointerdown', () => {
        scaleTo(0.96);
      });

      el.addEventListener('pointerup', () => {
        scaleTo(1);
      });
    });

    // Editorial Contact CTA hover & press
    const editorialCta = document.querySelector('.cta-editorial-link');
    const editorialMain = editorialCta?.querySelector('.cta-editorial-main');
    if (editorialCta && editorialMain) {
      editorialCta.addEventListener('pointerenter', () => {
        gsap.to(editorialMain, { x: 10, duration: 0.28, ease: 'editorial', overwrite: 'auto' });
      });
      editorialCta.addEventListener('pointerleave', () => {
        gsap.to(editorialMain, { x: 0, duration: 0.34, ease: 'editorial', overwrite: 'auto' });
      });
      editorialCta.addEventListener('pointerdown', () => {
        gsap.to(editorialCta, { scale: 0.985, duration: 0.12, ease: 'power2.out', overwrite: 'auto' });
      });
      editorialCta.addEventListener('pointerup', () => {
        gsap.to(editorialCta, { scale: 1, duration: 0.28, ease: 'back.out(2)', overwrite: 'auto' });
      });
    }

    // Origami Photo Hover Zoom (GSAP)
    document.querySelectorAll('.archive-photo-btn').forEach((btn) => {
      const img = btn.querySelector('img');
      if (!img) return;
      btn.addEventListener('pointerenter', () => {
        gsap.to(img, { scale: 1.025, duration: 0.35, ease: 'editorial', overwrite: 'auto' });
      });
      btn.addEventListener('pointerleave', () => {
        gsap.to(img, { scale: 1, duration: 0.35, ease: 'editorial', overwrite: 'auto' });
      });
    });
  } else {
    // Tactile GSAP tap feedback for touch devices
    document
      .querySelectorAll('.site-nav a, .btn-red, .btn-outline, .filter-btn, .expand-all-btn, .dialog-close, .cta-editorial-link')
      .forEach((el) => {
        el.addEventListener('pointerdown', () => {
          gsap.to(el, { scale: 0.97, duration: 0.12, ease: 'power2.out', overwrite: 'auto' });
        });
        const resetTap = () => {
          gsap.to(el, { scale: 1, duration: 0.28, ease: 'back.out(2)', overwrite: 'auto' });
        };
        el.addEventListener('pointerup', resetTap);
        el.addEventListener('pointercancel', resetTap);
      });
  }
}

// 3. Copy Email, Download CV & Gmail Compose — Strava-Style Full-Screen Radial Portal
const emailPortal = document.getElementById('email-portal');
const emailPortalCircle = document.getElementById('email-portal-circle');
const emailPortalLabel = document.getElementById('email-portal-label');
const emailPortalEyebrow = document.getElementById('email-portal-eyebrow');
const emailPortalAddr = document.getElementById('email-portal-addr');
let emailPortalTl = null;

function launchRadialPortal({ event, link, eyebrow, title, color = '#b34538', holdDuration = 0.65, onPeak }) {
  if (prefersReducedMotion || !emailPortal || !emailPortalCircle || !emailPortalLabel) {
    onPeak?.();
    return;
  }

  emailPortalTl?.kill();

  const rect = link.getBoundingClientRect();
  const originX = event?.clientX || rect.left + rect.width / 2;
  const originY = event?.clientY || rect.top + rect.height / 2;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxR = Math.hypot(vw, vh) + 80;
  const diameter = maxR * 2;

  if (emailPortalEyebrow) emailPortalEyebrow.textContent = eyebrow;
  if (emailPortalAddr) emailPortalAddr.textContent = title;
  emailPortalCircle.style.backgroundColor = color;

  gsap.set(emailPortal, { opacity: 1 });
  gsap.set(emailPortalCircle, {
    left: originX,
    top: originY,
    width: diameter,
    height: diameter,
    xPercent: -50,
    yPercent: -50,
    scale: 0,
    force3D: true,
  });
  gsap.set(emailPortalLabel, { opacity: 0, y: 12 });

  emailPortalTl = gsap.timeline({
    onComplete: () => {
      gsap.set(emailPortal, { opacity: 0 });
      emailPortalTl = null;
    },
  });

  emailPortalTl
    .to(emailPortalCircle, {
      scale: 1,
      duration: 0.56,
      ease: 'power3.inOut',
      force3D: true,
    })
    .to(
      emailPortalLabel,
      { opacity: 1, y: 0, duration: 0.3, ease: 'editorial' },
      0.24
    )
    .add(() => {
      onPeak?.();
    }, '+=0.15')
    .to([emailPortalLabel, emailPortal], {
      opacity: 0,
      duration: 0.45,
      delay: holdDuration,
      ease: 'power2.out',
    });
}

document.querySelectorAll('[data-email-portal]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const href = link.getAttribute('href');
    if (!href) return;
    e.preventDefault();
    launchRadialPortal({
      event: e,
      link,
      eyebrow: 'Opening Email',
      title: 'inucho@berkeley.edu',
      color: '#a8544e',
      holdDuration: 0.55,
      onPeak: () => {
        window.location.href = href;
      },
    });
  });
});

document.querySelectorAll('a[download]').forEach((link) => {
  link.addEventListener('click', () => {
    if (prefersReducedMotion) return;
    gsap.fromTo(
      link,
      { y: 3, scale: 0.95 },
      { y: 0, scale: 1, duration: 0.34, ease: 'back.out(2.4)', overwrite: 'auto' }
    );
  });
});

function bindCopyEmail(btnId, statusId) {
  const btn = document.getElementById(btnId);
  const status = document.getElementById(statusId);
  const defaultLabel = btn?.textContent?.trim() || 'Copy email';
  let timer = null;

  btn?.addEventListener('click', async () => {
    const email = btn.dataset.email || 'inucho@berkeley.edu';
    try {
      await navigator.clipboard.writeText(email);
      btn.textContent = 'Copied!';
      if (status) status.textContent = `Copied ${email} to clipboard.`;
    } catch {
      btn.textContent = email;
      if (status) status.textContent = `Email: ${email}`;
    }

    if (!prefersReducedMotion) {
      gsap.fromTo(
        btn,
        { scale: 0.93 },
        { scale: 1, duration: 0.35, ease: 'back.out(2.6)', overwrite: 'auto' }
      );
    }

    clearTimeout(timer);
    timer = setTimeout(() => {
      btn.textContent = defaultLabel;
      if (status) status.textContent = '';
    }, 2200);
  });
}

bindCopyEmail('copy-email-btn', 'copy-status');
bindCopyEmail('footer-copy-email-btn', 'footer-copy-status');

// 4. Experience Category Filter (Smooth Sliding Indicator + Filter Transition)
const filterGroup = document.querySelector('.filter-group');
const filterIndicator = document.getElementById('filter-indicator');
const filterButtons = document.querySelectorAll('.filter-btn');
const dossierCells = document.querySelectorAll('#dossier-grid .dossier-cell');

function moveFilterIndicator(activeBtn, immediate = false) {
  if (!filterIndicator || !filterGroup || !activeBtn) return;
  const x = activeBtn.offsetLeft;
  const y = activeBtn.offsetTop;
  const width = activeBtn.offsetWidth;
  if (immediate || prefersReducedMotion) {
    gsap.set(filterIndicator, { x, y, width });
  } else {
    gsap.to(filterIndicator, {
      x,
      y,
      width,
      duration: 0.36,
      ease: 'editorial',
      overwrite: 'auto',
    });
  }
}

const initialActiveFilter = document.querySelector('.filter-btn.is-active');
if (initialActiveFilter) {
  requestAnimationFrame(() => moveFilterIndicator(initialActiveFilter, true));
}
window.addEventListener('resize', () => {
  const current = document.querySelector('.filter-btn.is-active');
  if (current) moveFilterIndicator(current, true);
});

let filterTl = null;
const dossierGrid = document.getElementById('dossier-grid');

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;

    filterButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    moveFilterIndicator(btn);

    if (prefersReducedMotion || !dossierGrid) {
      dossierCells.forEach((cell) => {
        cell.hidden = !(filter === 'all' || cell.dataset.category === filter);
      });
      ScrollTrigger.refresh();
      return;
    }

    filterTl?.kill();
    gsap.killTweensOf([dossierGrid, ...dossierCells]);

    const currentVisible = Array.from(dossierCells).filter((cell) => !cell.hidden);
    const startHeight = dossierGrid.getBoundingClientRect().height;
    dossierGrid.style.height = `${startHeight}px`;
    dossierGrid.style.overflow = 'hidden';

    filterTl = gsap.timeline();

    if (currentVisible.length) {
      filterTl.to(currentVisible, {
        opacity: 0,
        y: -8,
        duration: 0.16,
        stagger: 0.012,
        ease: 'power2.in',
      });
    }

    filterTl.add(() => {
      const nextVisible = [];
      dossierCells.forEach((cell) => {
        const match = filter === 'all' || cell.dataset.category === filter;
        cell.hidden = !match;
        if (match) nextVisible.push(cell);
      });

      dossierGrid.style.height = 'auto';
      const endHeight = dossierGrid.getBoundingClientRect().height;
      dossierGrid.style.height = `${startHeight}px`;

      gsap.to(dossierGrid, {
        height: endHeight,
        duration: 0.44,
        ease: 'editorial',
        overwrite: 'auto',
        onComplete: () => {
          dossierGrid.style.height = '';
          dossierGrid.style.overflow = '';
          ScrollTrigger.refresh();
        },
      });

      if (nextVisible.length) {
        gsap.fromTo(
          nextVisible,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.36,
            delay: 0.08,
            stagger: 0.035,
            ease: 'editorial',
            clearProps: 'transform,opacity',
          }
        );
      }
    });
  });
});

// 5. Experience Compartments: GSAP Expand/Collapse + Plus Rotate + Expand All
const expandAllBtn = document.getElementById('expand-all-dossiers');

function setDossierOpen(cell, nextOpen) {
  const trigger = cell.querySelector('.dossier-trigger');
  const panel = cell.querySelector('.dossier-panel');
  const plus = cell.querySelector('.dossier-plus');
  if (!trigger) return;

  trigger.setAttribute('aria-expanded', String(nextOpen));
  cell.classList.toggle('is-open', nextOpen);

  if (prefersReducedMotion) {
    if (panel) gsap.set(panel, { height: nextOpen ? 'auto' : 0, opacity: nextOpen ? 1 : 0 });
    if (plus) gsap.set(plus, { rotation: nextOpen ? 45 : 0 });
    return;
  }

  if (plus) {
    gsap.to(plus, { rotation: nextOpen ? 45 : 0, duration: 0.28, ease: 'editorial', overwrite: 'auto' });
  }

  if (panel) {
    if (nextOpen) {
      gsap.to(panel, { height: 'auto', opacity: 1, duration: 0.36, ease: 'editorial', overwrite: 'auto' });
      const bullets = cell.querySelectorAll('.bullet-list li');
      if (bullets.length) {
        gsap.fromTo(
          bullets,
          { y: 8 },
          {
            y: 0,
            duration: 0.34,
            stagger: 0.045,
            delay: 0.06,
            ease: 'editorial',
            clearProps: 'transform',
          }
        );
      }
    } else {
      gsap.to(panel, { height: 0, opacity: 0, duration: 0.26, ease: 'power2.inOut', overwrite: 'auto' });
    }
  }
}

dossierCells.forEach((cell) => {
  const trigger = cell.querySelector('.dossier-trigger');
  const panel = cell.querySelector('.dossier-panel');
  const plus = cell.querySelector('.dossier-plus');
  const title = cell.querySelector('.dossier-title');

  if (cell.classList.contains('is-open')) {
    if (plus) gsap.set(plus, { rotation: 45 });
    if (panel) gsap.set(panel, { height: 'auto', opacity: 1 });
  }

  if (isFinePointer && trigger && plus && title) {
    trigger.addEventListener('pointerenter', () => {
      gsap.to(title, { opacity: 0.82, duration: 0.18, ease: 'power2.out', overwrite: 'auto' });
      gsap.to(plus, { scale: 1.18, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
    });
    trigger.addEventListener('pointerleave', () => {
      gsap.to(title, { opacity: 1, duration: 0.18, ease: 'power2.out', overwrite: 'auto' });
      gsap.to(plus, { scale: 1, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
    });
  }

  trigger?.addEventListener('click', () => {
    const isOpen = trigger.getAttribute('aria-expanded') === 'true';
    setDossierOpen(cell, !isOpen);
  });
});

expandAllBtn?.addEventListener('click', () => {
  const nextExpand = expandAllBtn.getAttribute('aria-expanded') !== 'true';
  expandAllBtn.setAttribute('aria-expanded', String(nextExpand));
  expandAllBtn.textContent = nextExpand ? 'Collapse all' : 'Expand all';
  dossierCells.forEach((cell) => {
    if (!cell.hidden) setDossierOpen(cell, nextExpand);
  });
});

// 6. Origami Portfolio: 3-Column Scroll Sync + Full-Screen Viewer
const origamiData = [
  {
    name: 'Japanese Maple Leaf',
    maker: 'Satoshi Kamiya',
    title: 'Japanese Maple Leaf (Satoshi Kamiya)',
    spec: '6×6, Tissue Foil',
    desc: 'A planar composition emphasizing vein structure, symmetry, and the geometric logic of botanical form.',
    src: '/images/origami/maple-leaf.jpg',
    alt: 'Japanese Maple Leaf origami folded from 6x6 tissue foil',
  },
  {
    name: 'Phoenix 3.5',
    maker: 'Satoshi Kamiya',
    title: 'Phoenix 3.5 (Satoshi Kamiya)',
    spec: '25×25, Metallic Foil',
    desc: 'A complex figure with extended wings and tail, showcasing multi-layered folding and anatomical logic erupting from the midpoint of the paper.',
    src: '/images/origami/phoenix.jpg',
    alt: 'Phoenix 3.5 origami folded from 25x25 metallic foil',
  },
  {
    name: 'Guinea Pig',
    maker: 'Robert Lang',
    title: 'Guinea Pig (Robert Lang)',
    spec: '10×10, Metallic Foil',
    desc: 'A compact form defined by rounded shaping and subtle layering, capturing natural posture and volume through geometric planning and circle-packing.',
    src: '/images/origami/guinea-pig.jpg',
    alt: 'Guinea Pig origami folded from 10x10 metallic foil',
  },
  {
    name: 'Koala',
    maker: 'Beth Johnson',
    title: 'Koala (Beth Johnson)',
    spec: '10×10, Elephant Hide',
    desc: 'Broad pleats and compressed layers define a soft, simplified figure relying on curvature and abstract shaping rather than a structured box-pleat.',
    src: '/images/origami/koala.jpg',
    alt: 'Koala origami folded from 10x10 elephant hide paper',
  },
  {
    name: 'Pentagon Rose',
    maker: 'Naomiki Sato',
    title: 'Pentagon Rose (Naomiki Sato)',
    spec: '10×10, Elephant Hide',
    desc: 'Constructed from a pentagonal base, the spiral layering creates a mathematically precise floral form with curved folds.',
    src: '/images/origami/pentagon-rose.jpg',
    alt: 'Pentagon Rose origami folded from 10x10 elephant hide paper',
  },
  {
    name: 'Motorcycle',
    maker: 'Satoshi Kamiya',
    title: 'Motorcycle (Satoshi Kamiya)',
    spec: 'Assorted Papers',
    desc: 'A multipart assembly that translates mechanical complexity into fold-based articulation and structural precision.',
    src: '/images/origami/motorcycle.jpg',
    alt: 'Motorcycle origami folded from assorted papers',
  },
  {
    name: 'Hat Tent',
    maker: 'Chris Palmer',
    title: 'Hat Tent (Chris Palmer)',
    spec: '8×8, Elephant Hide',
    desc: 'A radial-creased dome exploring symmetry and spatial volume through repetitive patterning.',
    src: '/images/origami/hat-tent.jpg',
    alt: 'Hat Tent origami tessellation folded from 8x8 elephant hide paper',
  },
  {
    name: 'Lyrebird',
    maker: 'Satoshi Kamiya',
    title: 'Lyrebird (Satoshi Kamiya)',
    spec: '10×10, Washi Paper',
    desc: 'A slender composition with extended tail structures and balanced stance, demonstrating refined proportion and fold economy.',
    src: '/images/origami/lyrebird.jpg',
    alt: 'Lyrebird origami folded from 10x10 washi paper',
  },
  {
    name: 'Spring',
    maker: 'Jeff Beynon',
    title: 'Spring (Jeff Beynon)',
    spec: '2×11, Washi Paper',
    desc: 'A continuous helical structure expressing curvature, compression, and release through controlled tension along a single axis.',
    src: '/images/origami/spring.jpg',
    alt: 'Spring origami folded from 2x11 washi paper',
  },
  {
    name: 'Rabbit',
    maker: 'Jun Maekawa',
    title: 'Rabbit (Jun Maekawa)',
    spec: '6×6, Tissue Foil',
    desc: 'A geometric study in proportion, using angled folds to define posture and balance.',
    src: '/images/origami/rabbit.jpg',
    alt: 'Rabbit origami folded from 6x6 tissue foil',
  },
];

const indexBtns = document.querySelectorAll('[data-archive-jump]');
const archiveItems = document.querySelectorAll('[data-archive-item]');
const metaPanel = document.querySelector('.archive-meta-panel');
const metaCode = document.getElementById('archive-meta-code');
const metaCount = document.getElementById('archive-meta-count');
const metaTitle = document.getElementById('archive-meta-title');
const metaDesigner = document.getElementById('archive-meta-designer');
const metaPaper = document.getElementById('archive-meta-paper');
const metaNote = document.getElementById('archive-meta-note');

let currentArchive = 0;

function setActiveArchive(idx, animateMeta = false) {
  if (idx === currentArchive && animateMeta) return;
  currentArchive = idx;
  const item = origamiData[idx];
  const padded = String(idx + 1).padStart(2, '0');

  indexBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === idx));
  archiveItems.forEach((el, i) => el.classList.toggle('is-active', i === idx));

  if (metaCode) metaCode.textContent = padded;
  if (metaCount) metaCount.textContent = `${padded} / ${origamiData.length}`;
  if (metaTitle) metaTitle.textContent = item.name;
  if (metaDesigner) metaDesigner.textContent = item.maker;
  if (metaPaper) metaPaper.textContent = item.spec;
  if (metaNote) metaNote.textContent = item.desc;

  if (animateMeta && !prefersReducedMotion && metaPanel) {
    gsap.killTweensOf(metaPanel);
    gsap.fromTo(
      metaPanel,
      { opacity: 0.45, y: 6 },
      { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out', clearProps: 'transform,opacity' }
    );
  }
}

indexBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.archiveJump || 0);
    setActiveArchive(idx, true);
    const target = archiveItems[idx];
    if (!target) return;
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
  });
});

setActiveArchive(0, false);

const archiveObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const idx = Number(entry.target.dataset.archiveItem || 0);
        setActiveArchive(idx, true);
      }
    });
  },
  { rootMargin: '-15% 0px -65% 0px', threshold: 0 }
);

archiveItems.forEach((item) => archiveObserver.observe(item));

const dialog = document.getElementById('origami-dialog');
const dialogImg = document.getElementById('dialog-img');
const dialogTitle = document.getElementById('dialog-title');
const dialogSpec = document.getElementById('dialog-spec');
const dialogDesc = document.getElementById('dialog-desc');
const dialogCounter = document.getElementById('dialog-counter');
const dialogClose = document.getElementById('dialog-close');
const dialogPrev = document.getElementById('dialog-prev');
const dialogNext = document.getElementById('dialog-next');

let activeIndex = 0;
let lastTrigger = null;
let dialogNavTl = null;

function applyDialogContent(item) {
  dialogImg.src = item.src;
  dialogImg.alt = item.alt;
  dialogTitle.textContent = item.title;
  dialogSpec.textContent = item.spec;
  dialogDesc.textContent = item.desc;
  dialogCounter.textContent = `${activeIndex + 1} / ${origamiData.length}`;
}

function renderDialog(index, direction = 0) {
  activeIndex = (index + origamiData.length) % origamiData.length;
  const item = origamiData[activeIndex];

  if (prefersReducedMotion || direction === 0) {
    applyDialogContent(item);
    return;
  }

  dialogNavTl?.kill();
  const targets = [dialogImg, dialogTitle, dialogSpec, dialogDesc];
  dialogNavTl = gsap.timeline({
    onComplete: () => {
      dialogNavTl = null;
    },
  });

  dialogNavTl
    .to(targets, {
      opacity: 0,
      x: -direction * 22,
      scale: 0.985,
      duration: 0.14,
      ease: 'power2.in',
      force3D: true,
    })
    .add(() => {
      applyDialogContent(item);
    })
    .fromTo(
      targets,
      { opacity: 0, x: direction * 26, scale: 0.985 },
      {
        opacity: 1,
        x: 0,
        scale: 1,
        duration: 0.34,
        stagger: 0.03,
        ease: 'editorial',
        force3D: true,
        clearProps: 'transform,opacity',
      }
    );
}

let isDialogClosing = false;

function closeOrigamiDialog() {
  if (!dialog?.open || isDialogClosing) return;
  if (prefersReducedMotion) {
    dialog.close();
    return;
  }
  isDialogClosing = true;
  dialogNavTl?.kill();
  const shell = dialog.querySelector('.dialog-shell');
  gsap.to(dialog, { opacity: 0, duration: 0.28, ease: 'power2.in' });
  if (shell) {
    gsap.to(shell, {
      opacity: 0,
      scale: 0.93,
      y: 18,
      duration: 0.28,
      ease: 'power2.in',
      force3D: true,
      onComplete: () => {
        isDialogClosing = false;
        gsap.set([dialog, shell], { clearProps: 'opacity,transform' });
        dialog.close();
      },
    });
  } else {
    isDialogClosing = false;
    dialog.close();
  }
}

document.querySelectorAll('.archive-photo-btn').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    lastTrigger = trigger;
    renderDialog(Number(trigger.dataset.origamiIndex || 0));
    dialog.showModal();
    dialog.focus({ preventScroll: true });
    if (!prefersReducedMotion) {
      const shell = dialog.querySelector('.dialog-shell');
      const items = dialog.querySelectorAll('.dialog-image-wrap, .dialog-info > *');
      gsap.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: 0.32, ease: 'power2.out', clearProps: 'opacity' });
      if (shell) {
        gsap.fromTo(
          shell,
          { opacity: 0, scale: 0.92, y: 24 },
          { opacity: 1, scale: 1, y: 0, duration: 0.44, ease: 'editorial', force3D: true, clearProps: 'transform,opacity' }
        );
      }
      if (items.length) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, delay: 0.06, ease: 'editorial', clearProps: 'transform,opacity' }
        );
      }
    }
  });
});

dialogClose?.addEventListener('click', closeOrigamiDialog);
dialogPrev?.addEventListener('click', () => renderDialog(activeIndex - 1, -1));
dialogNext?.addEventListener('click', () => renderDialog(activeIndex + 1, 1));

dialog?.addEventListener('cancel', (e) => {
  e.preventDefault();
  closeOrigamiDialog();
});

dialog?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') renderDialog(activeIndex - 1, -1);
  if (e.key === 'ArrowRight') renderDialog(activeIndex + 1, 1);
});

dialog?.addEventListener('click', (e) => {
  if (e.target === dialog) closeOrigamiDialog();
});

dialog?.addEventListener('close', () => {
  if (lastTrigger) lastTrigger.focus();
});

// 7. Cleanup on page unload
window.addEventListener('pagehide', () => {
  ScrollTrigger.getAll().forEach((t) => t.kill());
});
