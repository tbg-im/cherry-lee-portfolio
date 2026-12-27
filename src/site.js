document.documentElement.classList.add('js');

// Scroll reveals
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('is-in'));
}

// Contents: image follows the cursor
const thumb = document.querySelector('.toc-thumb');
if (thumb && matchMedia('(hover: hover)').matches) {
  const image = thumb.querySelector('img');
  document.querySelectorAll('.toc a').forEach((a) => {
    a.addEventListener('mouseenter', () => { image.src = a.dataset.thumb; thumb.classList.add('is-on'); });
    a.addEventListener('mouseleave', () => thumb.classList.remove('is-on'));
  });
  addEventListener('mousemove', (e) => {
    const w = thumb.offsetWidth;
    const x = Math.min(e.clientX + 28, innerWidth - w - 16);
    const y = Math.min(Math.max(e.clientY - w * 0.6, 16), innerHeight - w * 1.25 - 16);
    thumb.style.setProperty('--x', `${x}px`);
    thumb.style.setProperty('--y', `${y}px`);
  }, { passive: true });
}

// Reel page: solid bar after the video, pause control
const reel = document.querySelector('.reel');
if (reel) {
  const bar = document.querySelector('.bar');
  const video = reel.querySelector('video');
  const toggle = reel.querySelector('.reel__toggle');
  const onScroll = () => bar.classList.toggle('is-solid', scrollY > reel.offsetHeight - bar.offsetHeight);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { video.removeAttribute('autoplay'); video.pause(); }
  const sync = () => { toggle.textContent = video.paused ? 'Play' : 'Pause'; toggle.setAttribute('aria-pressed', String(video.paused)); };
  toggle.addEventListener('click', () => { video.paused ? video.play() : video.pause(); });
  video.addEventListener('play', sync);
  video.addEventListener('pause', sync);
  sync();
}
