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
const cutouts = document.querySelectorAll('.cutout'); // each photo's subject, in front of the name
if (slides.length > 1 && !reduced) {
  let i = 0;
  setInterval(() => {
    slides[i].removeAttribute('data-on');
    cutouts[i]?.removeAttribute('data-on');
    i = (i + 1) % slides.length;
    slides[i].setAttribute('data-on', '');
    cutouts[i]?.setAttribute('data-on', '');
  }, 5000);
}

// Work: three views — type index, grid, loose prints
const tool = document.querySelector('.tool');
if (tool) {
  const views = [...document.querySelectorAll('[data-view]')];
  const index = document.querySelector('.index');
  const links = [...index.querySelectorAll('a')];
  const cursor = document.querySelector('.cursor');
  const hover = matchMedia('(hover: hover) and (min-width: 800px)');
  let view = 'index', lit = -1;

  // Book spines: the one under the pointer (or the one tapped) opens to show its page.
  const light = (i) => {
    lit = i;
    links.forEach((a, k) => a.parentElement.classList.toggle('is-on', k === i));
    cursor.classList.toggle('is-on', i >= 0 && hover.matches);
  };
  links.forEach((a, i) => {
    a.addEventListener('mouseenter', () => hover.matches && light(i));
    a.addEventListener('focus', () => light(i));
    // On touch the first tap opens the spine, the second follows the link.
    a.addEventListener('click', (e) => { if (!hover.matches && lit !== i) { e.preventDefault(); light(i); } });
  });
  index.querySelector('ol').addEventListener('mouseleave', () => hover.matches && light(-1));
  addEventListener('mousemove', (e) => { cursor.style.translate = `${e.clientX}px ${e.clientY}px`; });
  addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (view !== 'index' || !step) return;
    e.preventDefault();
    const at = links.indexOf(document.activeElement);
    links[(at + step + links.length) % links.length].focus();
  });
  const nearest = () => { if (view === 'index' && !hover.matches && lit < 0) light(0); };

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

// Project carousels: arrows step one image and wrap round at either end
document.querySelectorAll('.show--carousel').forEach((c) => {
  const track = c.querySelector('.track');
  const go = (dir) => {
    const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
    const max = track.scrollWidth - track.clientWidth;
    let left = track.scrollLeft + dir * step;
    if (dir > 0 && track.scrollLeft >= max - 2) left = 0;
    if (dir < 0 && track.scrollLeft <= 2) left = max;
    track.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
  };
  c.querySelector('.arrow--prev').addEventListener('click', () => go(-1));
  c.querySelector('.arrow--next').addEventListener('click', () => go(1));
});

// Easter egg: type "cherry" and cherries rain down until they fill the screen, then drop away.
// Click or press Escape to clear them early.
let typed = '';
let raining = false;
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
  if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
  typed = (typed + e.key.toLowerCase()).slice(-6);
  if (typed === 'cherry' && !raining) { typed = ''; cherryRain(); }
});

function cherryRain() {
  raining = true;
  const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  const size = Math.max(44, Math.min(76, W / 18));
  const layer = () => {
    const c = document.createElement('canvas');
    c.width = W * dpr; c.height = H * dpr;
    const x = c.getContext('2d');
    x.scale(dpr, dpr);
    return [c, x];
  };
  const [canvas, ctx] = layer();
  const [pile, pileCtx] = layer();
  canvas.className = 'cherries';
  canvas.setAttribute('aria-hidden', 'true');

  // Draw the emoji once and stamp it from there.
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = Math.ceil(size * 1.3 * dpr);
  const sx = sprite.getContext('2d');
  sx.font = `${size * dpr}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  sx.textAlign = 'center';
  sx.textBaseline = 'middle';
  sx.fillText('🍒', sprite.width / 2, sprite.height / 2);
  const stamp = (to, p, y, turn) => {
    const s = size * 1.3 * p.scale;
    to.save();
    to.translate(p.x, y);
    to.rotate(turn);
    to.drawImage(sprite, -s / 2, -s / 2, s, s);
    to.restore();
  };

  // Work out where each cherry comes to rest: always on one of the lowest spots of the pile.
  const cols = Math.ceil(W / (size * 0.5)) + 1;
  const tops = Array.from({ length: cols }, () => H);
  const drops = [];
  while (Math.max(...tops) > -size * 0.3) {
    let c = Math.floor(Math.random() * cols);
    for (let k = 0; k < 3; k++) {
      const other = Math.floor(Math.random() * cols);
      if (tops[other] > tops[c]) c = other;
    }
    drops.push({
      x: c * size * 0.5 + (Math.random() - 0.5) * size * 0.3,
      y: tops[c] - size * 0.3,
      scale: 0.85 + Math.random() * 0.35,
      turn: (Math.random() - 0.5) * 1.6,
      spin: (Math.random() - 0.5) * 5,
    });
    tops[c] -= size * (0.42 + Math.random() * 0.16);
  }
  // A few at first, then a downpour.
  const POUR = 5200, HOLD = 1800, CLEAR = 1100;
  drops.forEach((p, i) => {
    p.start = POUR * (i / drops.length) ** 0.6;
    p.fall = 350 + 750 * Math.sqrt(Math.max(0, p.y + size) / H);
  });
  const full = Math.max(...drops.map((p) => p.start + p.fall));

  document.body.append(canvas);
  const began = performance.now();
  let clearAt = full + HOLD;
  const now = () => performance.now() - began;
  const dismiss = (e) => {
    if (e.type === 'keydown' && e.key !== 'Escape') return;
    clearAt = Math.min(clearAt, now());
  };
  canvas.addEventListener('click', dismiss);
  addEventListener('keydown', dismiss);

  const finish = () => {
    canvas.remove();
    removeEventListener('keydown', dismiss);
    raining = false;
  };

  if (reduced) {
    drops.forEach((p) => stamp(ctx, p, p.y, p.turn));
    canvas.addEventListener('click', finish);
    setTimeout(finish, 2500);
    return;
  }

  let waiting = drops;
  const frame = () => {
    const t = now();
    ctx.clearRect(0, 0, W, H);
    const away = Math.max(0, (t - clearAt) / CLEAR);
    if (away >= 1) { finish(); return; }
    const slide = away * away * (H + size * 2);
    const falling = [];
    waiting = waiting.filter((p) => {
      const k = (t - p.start) / p.fall;
      if (k >= 1) { stamp(pileCtx, p, p.y, p.turn); return false; }
      if (k > 0) falling.push([p, k]);
      return true;
    });
    ctx.drawImage(pile, 0, slide, W, H);
    for (const [p, k] of falling) stamp(ctx, p, -size + (p.y + size) * k * k + slide, p.turn + p.spin * (1 - k));
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
