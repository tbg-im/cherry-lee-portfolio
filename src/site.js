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

// Reel: screening-room player
const cine = document.querySelector('.cine');
if (cine) {
  const v = cine.querySelector('video');
  const $ = (c) => cine.querySelector(c);
  const play = $('.cine__play'), mute = $('.cine__mute'), track = $('.cine__track'), fill = $('.cine__fill');
  const now = $('.cine__time b'), end = $('.cine__end'), marks = [...cine.querySelectorAll('.cine__chapters button')];
  const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const start = (at) => {
    if (at != null) v.currentTime = at;
    end.hidden = true;
    document.body.classList.add('is-started');
    v.play();
  };
  const toggle = () => (v.paused ? start(v.ended ? 0 : null) : v.pause());
  $('.cine__start').addEventListener('click', () => start());
  $('.cine__again').addEventListener('click', () => start(0));
  play.addEventListener('click', toggle);
  v.addEventListener('click', toggle);
  mute.addEventListener('click', () => { v.muted = !v.muted; });
  v.addEventListener('volumechange', () => { mute.textContent = v.muted ? 'Sound off' : 'Sound on'; mute.setAttribute('aria-pressed', String(v.muted)); });
  const sync = () => { play.textContent = v.paused ? 'Play' : 'Pause'; play.setAttribute('aria-label', play.textContent); };
  v.addEventListener('play', sync);
  v.addEventListener('pause', sync);
  v.addEventListener('ended', () => { end.hidden = false; });
  const tick = () => {
    const d = v.duration || 1;
    fill.style.width = `${(v.currentTime / d) * 100}%`;
    now.textContent = fmt(v.currentTime);
    track.setAttribute('aria-valuenow', String(Math.round(v.currentTime)));
    let on = -1;
    marks.forEach((m, i) => { if (v.currentTime >= +m.dataset.t - 0.05) on = i; });
    marks.forEach((m, i) => m.classList.toggle('is-on', i === on));
    requestAnimationFrame(tick);
  };
  tick();
  marks.forEach((m) => m.addEventListener('click', () => start(+m.dataset.t)));
  // Scrub
  let scrubbing = false;
  const seek = (e) => {
    const r = track.getBoundingClientRect();
    v.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (v.duration || 0);
    end.hidden = true;
  };
  track.addEventListener('pointerdown', (e) => { scrubbing = true; track.setPointerCapture(e.pointerId); document.body.classList.add('is-started'); seek(e); });
  track.addEventListener('pointermove', (e) => { if (scrubbing) seek(e); });
  track.addEventListener('pointerup', () => { scrubbing = false; });
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') v.currentTime = Math.min(v.duration, v.currentTime + 2);
    if (e.key === 'ArrowLeft') v.currentTime = Math.max(0, v.currentTime - 2);
  });
  const full = $('.cine__full');
  const stage = $('.cine__stage');
  if (!stage.requestFullscreen) full.hidden = true;
  full.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen()));
  addEventListener('keydown', (e) => {
    if (e.target.closest('button, a, [role=slider]')) return;
    if (e.key === ' ') { e.preventDefault(); toggle(); }
    if (e.key === 'm') v.muted = !v.muted;
    if (e.key === 'f' && stage.requestFullscreen) full.click();
  });
}

// Work: three views — type index, grid, loose prints
const tool = document.querySelector('.tool');
if (tool) {
  const views = [...document.querySelectorAll('[data-view]')];
  const index = document.querySelector('.index');
  const links = [...index.querySelectorAll('a')];
  const bgs = [...index.querySelectorAll('.index__bg img')];
  const cursor = document.querySelector('.cursor');
  const hover = matchMedia('(hover: hover) and (min-width: 800px)');
  let view = 'index';

  const light = (i) => {
    links.forEach((a, k) => a.classList.toggle('is-on', k === i));
    bgs.forEach((b, k) => b.classList.toggle('is-on', k === i));
    document.body.classList.toggle('is-lit', i >= 0);
    cursor.classList.toggle('is-on', i >= 0 && hover.matches);
  };
  links.forEach((a, i) => {
    a.addEventListener('mouseenter', () => hover.matches && light(i));
    a.addEventListener('focus', () => light(i));
  });
  index.querySelector('ol').addEventListener('mouseleave', () => hover.matches && light(-1));
  addEventListener('mousemove', (e) => { cursor.style.translate = `${e.clientX}px ${e.clientY}px`; });
  // Up and down arrows walk the index.
  addEventListener('keydown', (e) => {
    if (view !== 'index' || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    e.preventDefault();
    const at = links.indexOf(document.activeElement);
    links[(at + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus();
  });
  // Without a pointer, the title nearest the middle of the screen is the lit one.
  const nearest = () => {
    if (view !== 'index' || hover.matches) return;
    const mid = innerHeight / 2;
    let best = 0, dist = Infinity;
    links.forEach((a, i) => {
      const r = a.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < dist) { dist = d; best = i; }
    });
    light(best);
  };
  addEventListener('scroll', nearest, { passive: true });
  addEventListener('resize', nearest);

  // Loose prints: drag, throw, click to open.
  const board = document.querySelector('.board');
  const prints = [...board.querySelectorAll('.card')];
  const wide = [[0.05, 0.1], [0.33, 0.03], [0.62, 0.17], [0.9, 0.07], [0.13, 0.85], [0.42, 0.73], [0.7, 0.83], [0.93, 0.7]];
  const narrow = [[0.04, 0], [0.66, 0.1], [0.3, 0.24], [0.72, 0.37], [0.02, 0.5], [0.56, 0.6], [0.24, 0.75], [0.7, 0.86]];
  const tilt = [-6, 4, -3, 7, 5, -5, 3, -7];
  let laid = false, z = 1;
  const put = (p) => { p.el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg)`; };
  const lay = () => {
    const W = board.clientWidth, H = board.clientHeight;
    prints.forEach((el, i) => {
      const p = el._p || (el._p = { el, vx: 0, vy: 0 });
      const spot = (W < 700 ? narrow : wide)[i % wide.length];
      p.x = spot[0] * (W - el.offsetWidth);
      p.y = spot[1] * (H - el.offsetHeight - 70);
      p.r = tilt[i % tilt.length];
      put(p);
    });
    laid = true;
  };
  prints.forEach((el) => {
    let sx, sy, ox, oy, moved, lx, ly, lt, raf;
    el.addEventListener('dragstart', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => {
      const p = el._p;
      cancelAnimationFrame(raf);
      el.setPointerCapture(e.pointerId);
      el.style.zIndex = String(++z);
      el.classList.add('is-drag');
      sx = lx = e.clientX; sy = ly = e.clientY; ox = p.x; oy = p.y; lt = performance.now(); moved = false; p.vx = p.vy = 0;
    });
    el.addEventListener('pointermove', (e) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      const p = el._p, t = performance.now(), dt = Math.max(1, t - lt);
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > 6) moved = true;
      p.vx = ((e.clientX - lx) / dt) * 16; p.vy = ((e.clientY - ly) / dt) * 16;
      lx = e.clientX; ly = e.clientY; lt = t;
      p.x = ox + e.clientX - sx; p.y = oy + e.clientY - sy;
      p.r = Math.max(-12, Math.min(12, p.vx * 0.6));
      put(p);
    });
    const drop = () => {
      const p = el._p;
      el.classList.remove('is-drag');
      const glide = () => {
        const W = board.clientWidth - el.offsetWidth, H = board.clientHeight - el.offsetHeight;
        p.x += p.vx; p.y += p.vy; p.vx *= 0.93; p.vy *= 0.93;
        if (p.x < 0 || p.x > W) { p.x = Math.max(0, Math.min(W, p.x)); p.vx *= -0.5; }
        if (p.y < 0 || p.y > H) { p.y = Math.max(0, Math.min(H, p.y)); p.vy *= -0.5; }
        put(p);
        if (Math.abs(p.vx) + Math.abs(p.vy) > 0.3) raf = requestAnimationFrame(glide);
      };
      if (!reduced) glide();
    };
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
    el.addEventListener('click', (e) => { if (moved) e.preventDefault(); });
  });
  addEventListener('resize', () => { if (view === 'board') lay(); });

  const set = (name) => {
    view = name;
    views.forEach((s) => { s.hidden = s.dataset.view !== name; });
    tool.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === name)));
    light(-1);
    scrollTo(0, 0);
    if (name === 'board' && !laid) lay();
    if (name === 'index') nearest();
    try { sessionStorage.setItem('view', name); } catch {}
  };
  tool.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => set(b.dataset.set)));
  let saved = 'index';
  try { saved = sessionStorage.getItem('view') || 'index'; } catch {}
  set(views.some((s) => s.dataset.view === saved) ? saved : 'index');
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
