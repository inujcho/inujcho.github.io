import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 0. Always start at the very top on reload
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

// 1. Sole Smooth-Scroll Engine (Lenis + ScrollTrigger, bypassed under reduced motion)
let lenis = null;
let tickerRaf = null;

if (!prefersReducedMotion) {
  lenis = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  lenis.on('scroll', ScrollTrigger.update);

  tickerRaf = (time) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tickerRaf);
  gsap.ticker.lagSmoothing(0);
}

function forceTopIfNoHash() {
  if (window.location.hash) return;
  if (lenis) {
    lenis.scrollTo(0, { immediate: true });
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

forceTopIfNoHash();
window.addEventListener('DOMContentLoaded', forceTopIfNoHash);
window.addEventListener('load', () => {
  forceTopIfNoHash();
  ScrollTrigger.refresh();
});
window.addEventListener('pageshow', (e) => {
  if (!e.persisted) forceTopIfNoHash();
});

// Smooth anchor navigation via Lenis
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const id = anchor.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) {
      lenis.scrollTo(target, { offset: 0 });
    } else {
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  });
});

// 2. Hero Intro & Scroll Choreography (static first frame stays readable if JS/motion disabled)
if (!prefersReducedMotion) {
  const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  heroTl
    .from('.site-nav a', {
      opacity: 0,
      y: -8,
      duration: 0.45,
      stagger: 0.04,
      clearProps: 'transform,opacity',
    })
    .from(
      ['.cover-italic-title', '.cover-brand'],
      {
        opacity: 0,
        y: 16,
        duration: 0.6,
        stagger: 0.08,
        clearProps: 'transform,opacity',
      },
      0.08
    )
    .from(
      '.portrait-figure',
      {
        opacity: 0,
        y: 20,
        duration: 0.65,
        clearProps: 'transform,opacity',
      },
      0.16
    )
    .from(
      '.cover-intro > *',
      {
        opacity: 0,
        y: 14,
        duration: 0.5,
        stagger: 0.07,
        clearProps: 'transform,opacity',
      },
      0.22
    );

  // Subtle scrubbed portrait depth on scroll
  gsap.to('.portrait-figure img', {
    yPercent: -6,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

  // Education & Honors Mosaic reveal
  gsap.from('#education .mosaic > *', {
    opacity: 0,
    y: 20,
    duration: 0.55,
    stagger: 0.07,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger: '#education .mosaic',
      start: 'top 84%',
      once: true,
    },
  });

  // Experience header + compartments reveal
  gsap.from('#experience .dossier-cell', {
    opacity: 0,
    y: 16,
    duration: 0.45,
    stagger: 0.045,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger: '#experience .dossier-grid',
      start: 'top 85%',
      once: true,
    },
  });

  // Certifications & Skills columns reveal
  gsap.from('#skills .skills-mosaic .cell', {
    opacity: 0,
    y: 18,
    duration: 0.5,
    stagger: 0.08,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger: '#skills .skills-mosaic',
      start: 'top 85%',
      once: true,
    },
  });

  // Correspondence closing reveal
  gsap.from('#contact .footer-center > *', {
    opacity: 0,
    y: 20,
    duration: 0.6,
    stagger: 0.1,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger: '#contact .footer-center',
      start: 'top 85%',
      once: true,
    },
  });
}

// 3. Copy Email Buttons (Hero + Footer)
function bindCopyEmail(btnId, statusId) {
  const btn = document.getElementById(btnId);
  const status = document.getElementById(statusId);
  let timer = null;
  btn?.addEventListener('click', async () => {
    const email = btn.dataset.email || 'inucho@berkeley.edu';
    try {
      await navigator.clipboard.writeText(email);
      status.textContent = `Copied ${email} to clipboard.`;
    } catch {
      status.textContent = `Email: ${email}`;
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (status) status.textContent = '';
    }, 3200);
  });
}

bindCopyEmail('copy-email-btn', 'copy-status');
bindCopyEmail('footer-copy-email-btn', 'footer-copy-status');

// 4. Experience Category Filter (Smooth Sliding Indicator + Filter Transition)
const filterGroup = document.querySelector('.filter-group');
const filterIndicator = document.getElementById('filter-indicator');
const filterButtons = document.querySelectorAll('.filter-btn');
const dossierCells = document.querySelectorAll('#dossier-grid .dossier-cell');

function moveFilterIndicator(activeBtn) {
  if (!filterIndicator || !filterGroup || !activeBtn) return;
  const x = activeBtn.offsetLeft;
  const y = activeBtn.offsetTop;
  filterIndicator.style.width = `${activeBtn.offsetWidth}px`;
  filterIndicator.style.transform = `translate3d(${x}px, ${y}px, 0)`;
}

const initialActiveFilter = document.querySelector('.filter-btn.is-active');
if (initialActiveFilter) {
  requestAnimationFrame(() => moveFilterIndicator(initialActiveFilter));
}
window.addEventListener('resize', () => {
  const current = document.querySelector('.filter-btn.is-active');
  if (current) moveFilterIndicator(current);
});

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;

    filterButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    moveFilterIndicator(btn);

    const visibleCells = [];
    dossierCells.forEach((cell) => {
      const match = filter === 'all' || cell.dataset.category === filter;
      cell.hidden = !match;
      if (match) visibleCells.push(cell);
    });

    if (!prefersReducedMotion && visibleCells.length) {
      gsap.killTweensOf(visibleCells);
      gsap.fromTo(
        visibleCells,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          stagger: 0.03,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    }

    ScrollTrigger.refresh();
  });
});

// 5. Experience Compartments: Interruptible Pure-CSS Grid Expand/Collapse
dossierCells.forEach((cell) => {
  const trigger = cell.querySelector('.dossier-trigger');

  trigger?.addEventListener('click', () => {
    const isOpen = trigger.getAttribute('aria-expanded') === 'true';
    const nextOpen = !isOpen;
    trigger.setAttribute('aria-expanded', String(nextOpen));
    cell.classList.toggle('is-open', nextOpen);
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
    if (lenis) {
      lenis.scrollTo(target, { offset: -window.innerHeight * 0.22 });
    } else {
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
    }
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

function renderDialog(index) {
  activeIndex = (index + origamiData.length) % origamiData.length;
  const item = origamiData[activeIndex];
  dialogImg.src = item.src;
  dialogImg.alt = item.alt;
  dialogTitle.textContent = item.title;
  dialogSpec.textContent = item.spec;
  dialogDesc.textContent = item.desc;
  dialogCounter.textContent = `${activeIndex + 1} / ${origamiData.length}`;
}

document.querySelectorAll('.archive-photo-btn').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    lastTrigger = trigger;
    renderDialog(Number(trigger.dataset.origamiIndex || 0));
    dialog.showModal();
  });
});

dialogClose?.addEventListener('click', () => dialog.close());
dialogPrev?.addEventListener('click', () => renderDialog(activeIndex - 1));
dialogNext?.addEventListener('click', () => renderDialog(activeIndex + 1));

dialog?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') renderDialog(activeIndex - 1);
  if (e.key === 'ArrowRight') renderDialog(activeIndex + 1);
});

dialog?.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});

dialog?.addEventListener('close', () => {
  if (lastTrigger) lastTrigger.focus();
});

// 7. Cleanup on page unload
window.addEventListener('pagehide', () => {
  if (tickerRaf) gsap.ticker.remove(tickerRaf);
  lenis?.destroy();
  ScrollTrigger.getAll().forEach((t) => t.kill());
});
