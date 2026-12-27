document.documentElement.classList.add('js');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Blur-in reveals
const reveals = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }
  }, { rootMargin: '0px 0px -6% 0px' });
  reveals.forEach((el) => {
    // Anything already on screen shows straight away, without waiting for the observer.
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) el.classList.add('is-in');
    else io.observe(el);
  });
} else {
  reveals.forEach((el) => el.classList.add('is-in'));
}

// Hero: nav turns dark once the hero has scrolled away; slideshow crossfade
const hero = document.querySelector('.hero');
const bar = document.querySelector('.top');
if (hero && bar) {
  const onScroll = () => bar.classList.toggle('is-past', scrollY > hero.offsetTop + hero.offsetHeight - 40);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
}
const slides = document.querySelectorAll('.slide');
if (slides.length > 1 && !reduced) {
  let i = 0;
  setInterval(() => {
    slides[i].removeAttribute('data-on');
    i = (i + 1) % slides.length;
    slides[i].setAttribute('data-on', '');
  }, 4200);
}

// Reel: pause control
const video = document.querySelector('.hero__video');
const toggle = document.querySelector('.hero__toggle');
if (video && toggle) {
  if (reduced) { video.removeAttribute('autoplay'); video.pause(); }
  const sync = () => { toggle.textContent = video.paused ? 'Play' : 'Pause'; toggle.setAttribute('aria-pressed', String(video.paused)); };
  toggle.addEventListener('click', () => { video.paused ? video.play() : video.pause(); });
  video.addEventListener('play', sync);
  video.addEventListener('pause', sync);
  sync();
}

// Work index: grid / list toggle
const tool = document.querySelector('.tool');
if (tool) {
  const grid = document.querySelector('.grid');
  const list = document.querySelector('.list');
  const set = (view) => {
    grid.hidden = view !== 'grid';
    list.hidden = view !== 'list';
    tool.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === view)));
    try { sessionStorage.setItem('view', view); } catch {}
  };
  tool.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => set(b.dataset.set)));
  try { if (sessionStorage.getItem('view') === 'list') set('list'); } catch {}
}

// Project strip: drag to scroll with a mouse, and wheel scrolls sideways
const strip = document.querySelector('.strip');
if (strip) {
  let down = false, startX = 0, startLeft = 0, moved = false;
  strip.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    down = true; moved = false; startX = e.clientX; startLeft = strip.scrollLeft;
  });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 3) { moved = true; strip.classList.add('is-drag'); }
    strip.scrollLeft = startLeft - dx;
  });
  addEventListener('pointerup', () => { down = false; strip.classList.remove('is-drag'); });
  strip.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const max = strip.scrollWidth - strip.clientWidth;
    const next = strip.scrollLeft + e.deltaY;
    if ((e.deltaY > 0 && strip.scrollLeft >= max - 1) || (e.deltaY < 0 && strip.scrollLeft <= 0)) return;
    e.preventDefault();
    strip.scrollLeft = Math.max(0, Math.min(max, next));
  }, { passive: false });
}
