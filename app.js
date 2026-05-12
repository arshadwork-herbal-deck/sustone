document.addEventListener("DOMContentLoaded", ()=>{
  AOS.init();
})


/* Hero slider */
let crCur = 0, crTotal = 3, crTimer;
const crTrack = document.getElementById('crTrack');
const crDotEls = document.querySelectorAll('[data-cr-dot]');
const crCounter = document.getElementById('crCounter');
const crWrap = document.getElementById('crWrap');

function crGoTo(n) {
  crCur = (n + crTotal) % crTotal;
  crTrack.style.transform = `translateX(-${crCur * 100}%)`;
  crDotEls.forEach((d, i) => d.classList.toggle('active', i === crCur));
  if (crCounter) {
    crCounter.textContent =
      String(crCur + 1).padStart(2, '0') + ' / ' + String(crTotal).padStart(2, '0');
  }
  window.clearInterval(crTimer);
  crTimer = window.setInterval(() => crGoTo(crCur + 1), 4500);
}

const prevBtn = document.getElementById('crPrev');
const nextBtn = document.getElementById('crNext');
if (prevBtn) prevBtn.onclick = () => crGoTo(crCur - 1);
if (nextBtn) nextBtn.onclick = () => crGoTo(crCur + 1);
crDotEls.forEach((btn, idx) => btn.addEventListener('click', () => crGoTo(idx)));

let swX = 0;
if (crWrap) {
  crWrap.addEventListener('touchstart', (e) => { swX = e.touches[0].clientX; }, { passive: true });
  crWrap.addEventListener('touchend', (e) => {
    const d = swX - e.changedTouches[0].clientX;
    if (Math.abs(d) > 40) crGoTo(crCur + (d > 0 ? 1 : -1));
  }, { passive: true });
}
crTimer = window.setInterval(() => crGoTo(crCur + 1), 4500);

/* Tabs */
const tabButtons = document.querySelectorAll('[data-tab]');
const tabPanels = document.querySelectorAll('.tab-panel');
tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-tab');
    tabButtons.forEach((b) => {
      const isActive = b === btn;
      b.classList.toggle('is-active', isActive);
      b.setAttribute('aria-selected', String(isActive));
    });
    tabPanels.forEach((p) => p.classList.toggle('is-active', p.id === id));
  });
});

/* Testimonials slider */
function initTestimonials() {
  const root = document.querySelector('[data-slider="testimonials"]');
  if (!root) return;

  const track = root.querySelector('[data-slider-track]');
  const prev = root.querySelector('[data-slider-prev]');
  const next = root.querySelector('[data-slider-next]');
  const dotsEl = root.querySelector('[data-slider-dots]');
  if (!track || !prev || !next || !dotsEl) return;

  const cards = Array.from(track.children);
  let idx = 0;
  let stepPx = 0;

  function calcStep() {
    const first = cards[0];
    if (!first) return;
    const styles = window.getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || '0') || 0;
    stepPx = first.getBoundingClientRect().width + gap;
  }

  function pageSize() {
    if (window.matchMedia('(max-width: 680px)').matches) return 1;
    if (window.matchMedia('(max-width: 980px)').matches) return 2;
    return 3;
  }

  function maxIndex() {
    return Math.max(0, cards.length - pageSize());
  }

  function renderDots() {
    dotsEl.innerHTML = '';
    const pages = maxIndex() + 1;
    for (let i = 0; i < pages; i++) {
      const b = document.createElement('button');
      b.className = 't-dot' + (i === idx ? ' is-active' : '');
      b.type = 'button';
      b.setAttribute('aria-label', `Review page ${i + 1}`);
      b.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(b);
    }
  }

  function goTo(n) {
    calcStep();
    idx = Math.min(Math.max(0, n), maxIndex());
    track.style.transform = `translateX(-${idx * stepPx}px)`;
    Array.from(dotsEl.children).forEach((d, i) => d.classList.toggle('is-active', i === idx));
  }

  prev.addEventListener('click', () => goTo(idx - 1));
  next.addEventListener('click', () => goTo(idx + 1));

  let tx = 0;
  track.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    const d = tx - e.changedTouches[0].clientX;
    if (Math.abs(d) > 40) goTo(idx + (d > 0 ? 1 : -1));
  }, { passive: true });

  window.addEventListener('resize', () => {
    renderDots();
    goTo(idx);
  });

  calcStep();
  renderDots();
  goTo(0);
}
initTestimonials();

/* Experts video modal */
const videoOpenBtn = document.querySelector('[data-video-open]');
const videoModal = document.getElementById('expertVideoModal');
const videoEl = document.getElementById('expertVideo');
const videoCloseEls = document.querySelectorAll('[data-video-close]');

function openVideo() {
  if (!videoModal) return;
  videoModal.classList.add('is-open');
  videoModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  if (videoEl) {
    try { videoEl.currentTime = 0; } catch {}
    const p = videoEl.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }
}

function closeVideo() {
  if (!videoModal) return;
  videoModal.classList.remove('is-open');
  videoModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (videoEl) {
    videoEl.pause();
    try { videoEl.currentTime = 0; } catch {}
  }
}

if (videoOpenBtn) videoOpenBtn.addEventListener('click', openVideo);
videoCloseEls.forEach((el) => el.addEventListener('click', closeVideo));
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && videoModal?.classList.contains('is-open')) closeVideo();
});

/* Sticky bottom CTA */
const fixedBottomBar = document.getElementById('fixedBottomBar');
const scrollTopBtn = document.getElementById('scrollTopBtn');

function scrollToTop() {
  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    window.scrollTo(0, 0);
    return;
  }

  try {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  } catch {
    window.scrollTo(0, 0);
  }
}

function updateSticky() {
  if (!fixedBottomBar) return;
  const show = window.scrollY > 420;
  fixedBottomBar.classList.toggle('visible', show);

  if (scrollTopBtn) {
    const showTop = window.scrollY > 650;
    scrollTopBtn.classList.toggle('is-visible', showTop);
    scrollTopBtn.classList.toggle('is-offset', show);
  }
}
window.addEventListener('scroll', updateSticky, { passive: true });
updateSticky();

if (scrollTopBtn) scrollTopBtn.addEventListener('click', scrollToTop);


// AOS Initilize

/* GSAP smooth scrolling (no paid plugins) */
(function initGsapSmoothScroll() {
  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) return;
  if (typeof window.gsap === 'undefined') return;

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  const state = {
    enabled: true,
    currentY: window.scrollY || 0,
    targetY: window.scrollY || 0,
    maxY: 0,
    lastTouchY: 0,
    ignoreScrollEventUntil: 0,
  };

  function computeMaxY() {
    const doc = document.documentElement;
    state.maxY = Math.max(0, (doc.scrollHeight || 0) - window.innerHeight);
    state.targetY = clamp(state.targetY, 0, state.maxY);
    state.currentY = clamp(state.currentY, 0, state.maxY);
  }

  function isScrollLocked() {
    // Your video modal sets body overflow hidden; respect that.
    return document.body && document.body.style && document.body.style.overflow === 'hidden';
  }

  // Tweened setter (smoother than per-tick easing).
  const proxy = { y: state.currentY };
  const setY = window.gsap.quickSetter(proxy, 'y', 'number');
  const scrollToY = window.gsap.quickTo(proxy, 'y', {
    duration: 0.9,
    ease: 'power3.out',
    onUpdate: () => {
      if (!state.enabled || isScrollLocked()) return;
      const y = proxy.y;
      state.currentY = y;
      state.ignoreScrollEventUntil = Date.now() + 80;
      window.scrollTo(0, y);
    },
  });

  function requestScrollTo(y) {
    computeMaxY();
    state.targetY = clamp(y, 0, state.maxY);
    scrollToY(state.targetY);
  }

  function nudge(deltaY) {
    requestScrollTo(state.targetY + deltaY);
  }

  function onWheel(e) {
    if (!state.enabled || isScrollLocked()) return;
    // Let ctrl+wheel zoom work.
    if (e.ctrlKey) return;
    e.preventDefault();
    nudge(e.deltaY * 0.9);
  }

  function onKeyDown(e) {
    if (!state.enabled || isScrollLocked()) return;
    if (e.defaultPrevented) return;

    const key = e.key;
    const page = window.innerHeight * 0.9;
    const line = 72;

    let delta = 0;
    if (key === 'ArrowDown') delta = line;
    else if (key === 'ArrowUp') delta = -line;
    else if (key === 'PageDown') delta = page;
    else if (key === 'PageUp') delta = -page;
    else if (key === ' ') delta = e.shiftKey ? -page : page;
    else if (key === 'Home') {
      e.preventDefault();
      computeMaxY();
      state.targetY = 0;
      requestTick();
      return;
    } else if (key === 'End') {
      e.preventDefault();
      computeMaxY();
      state.targetY = state.maxY;
      requestTick();
      return;
    } else {
      return;
    }

    e.preventDefault();
    nudge(delta);
  }

  function onTouchStart(e) {
    if (!state.enabled || isScrollLocked()) return;
    if (!e.touches || !e.touches[0]) return;
    state.lastTouchY = e.touches[0].clientY;
  }

  function onTouchMove(e) {
    if (!state.enabled || isScrollLocked()) return;
    if (!e.touches || !e.touches[0]) return;
    const y = e.touches[0].clientY;
    const delta = state.lastTouchY - y;
    state.lastTouchY = y;
    e.preventDefault();
    nudge(delta * 1.05);
  }

  function onScroll() {
    // If the user drags the scrollbar / uses browser UI, sync our target.
    if (Date.now() < state.ignoreScrollEventUntil) return;
    const y = window.scrollY || 0;
    state.currentY = y;
    state.targetY = y;
    setY(y);
  }

  function onResize() {
    computeMaxY();
  }

  // Anchor links: animate to section with easing
  function onAnchorClick(e) {
    const a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href === '#' || href === '#!') return;
    const id = href.slice(1);
    const target = document.getElementById(id);
    if (!target) return;

    e.preventDefault();
    computeMaxY();

    // account for sticky header + top strip
    const header = document.querySelector('.site-header');
    const topStrip = document.querySelector('.top-strip');
    const offset = (header?.offsetHeight || 0) + (topStrip?.offsetHeight || 0) + 10;

    const rectTop = target.getBoundingClientRect().top;
    const dest = clamp((window.scrollY || 0) + rectTop - offset, 0, state.maxY);
    requestScrollTo(dest);
  }

  computeMaxY();

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown, { passive: false });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: false });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('click', onAnchorClick);
})();

