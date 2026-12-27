// Static site generator: writes HTML into public/ from content.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { site, about, projects } from './content.mjs';

const OUT = path.resolve('public');
const meta = JSON.parse(fs.readFileSync(path.join(OUT, 'img/meta.json'), 'utf8'));
const pad = (n, l = 2) => String(n).padStart(l, '0');
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

function img(name, { sizes = '100vw', eager = false, alt = '' } = {}) {
  const m = meta[name];
  if (!m) throw new Error(`missing image ${name}`);
  return `<img src="/img/${name}.webp" srcset="/img/${name}-sm.webp 1000w, /img/${name}.webp 2000w" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
}

const mark = `<svg class="mark" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M29 22.5a11 11 0 1 0 0 19" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M36 20v23h10" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function head({ title, description, pathName, body = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="/img/home-00.webp">
<meta name="theme-color" content="#fbf9f1">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@500&family=Geist:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
<script src="/site.js" defer></script>
</head>
<body class="${body}" data-path="${pathName}">
<a class="skip" href="#content">Skip to content</a>`;
}

function nav(current) {
  const link = (href, label) => `<a href="${href}"${current === href ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<header class="top"><nav aria-label="Main">${link('/work', 'Work')}${link('/reel', 'Reel')}${link('/about', 'About')}</nav></header>`;
}

function footer() {
  return `<footer class="foot">
  <nav aria-label="Footer"><a href="/">Home</a><a href="/about">About</a><a href="mailto:${site.email}">Email</a><a href="${site.linkedin}" target="_blank" rel="noopener">LinkedIn</a></nav>
  <p>© ${site.name}. ${site.role}, ${site.place}.</p>
</footer>
</body>
</html>`;
}

const sub = (p) => `${p.subtitle}, ${p.year}`;

// Small card used in the index grid and at the foot of the homepage.
function card(p, reveal = true) {
  return `<a class="card" href="/work/${p.slug}"${reveal ? ' data-reveal' : ''} draggable="false">
  <span class="card__ph">${img(p.cover, { sizes: '(min-width: 800px) 22vw, 46vw' })}</span>
  <span class="card__t">${p.title}</span>
  <span class="card__s">${sub(p)}</span>
</a>`;
}

// ---------- Home ----------
function home() {
  const slides = ['monos-00', 'vitruvi-02', 'natural-habitat-00', 'lyric-posters-00', 'monos-01'].map((n, i) => `<div class="slide"${i === 0 ? ' data-on' : ''}>${img(n, { eager: i === 0 })}</div>`).join('');
  const scatter = projects.map((p, i) => `<a class="feat feat--${'abcd'[i % 4]}" href="/work/${p.slug}" data-reveal>
    <span class="feat__ph">${img(p.cover, { sizes: '(min-width: 800px) 45vw, 80vw', alt: `${strip(p.title)} — ${strip(p.subtitle)}` })}</span>
    <span class="card__t">${p.title}</span>
    <span class="card__s">${sub(p)}</span>
  </a>`).join('\n  ');
  return `${head({ title: `${site.name} — ${site.role}, ${site.place}`, description: site.intro, pathName: '/', body: 'home' })}
${nav('/')}
<section class="hero">
  <div class="hero__media" aria-hidden="true">${slides}</div>
  <div class="hero__scrim" aria-hidden="true"></div>
  <p class="hero__word" aria-hidden="true"><span>Cherry</span>${mark}<span>Lee</span></p>
  <p class="hero__tag">An art director based in Vancouver, Canada.</p>
</section>
<main id="content">
  <h1 class="sr">${site.name}</h1>
  <section class="intro" data-reveal>
    <p class="display">${site.intro}</p>
  </section>
  <section class="scatter" aria-label="Selected work">
  ${scatter}
  </section>
  <section class="band">
    <div class="band__in" data-reveal>
      <p class="display band__lede">I love working closely with people to make something beautiful and impactful.</p>
      <ul class="rows">
        <li><a href="/about"><span>About Cherry</span><span>Art Director, Emily Carr University of Art + Design graduate</span></a></li>
        <li><a href="/reel"><span>Watch the reel</span><span>Selected work 2018 — 2023, in under a minute</span></a></li>
        <li><a href="mailto:${site.email}"><span>Let’s work together</span><span>Always accepting new art direction opportunities</span></a></li>
      </ul>
    </div>
  </section>
  <p class="more"><a class="btn" href="/work">Explore all work</a></p>
  <section class="grid" aria-label="All work">
    ${projects.map(card).join('\n    ')}
  </section>
</main>
${footer()}`;
}

// ---------- Work index ----------
// Three ways through the work: a type index that lights the page with each project,
// a plain grid, and a table of loose prints you can drag around.
function work() {
  const icon = {
    index: '<path d="M2 3h12v1.5H2zM2 7.25h12v1.5H2zM2 11.5h12V13H2z"/>',
    grid: '<path d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z"/>',
    board: '<circle cx="4" cy="4" r="1.8"/><circle cx="12" cy="5.5" r="1.8"/><circle cx="6.5" cy="12" r="1.8"/><circle cx="12.5" cy="11.5" r="1.2"/>',
  };
  const button = (key, label, on) => `<button type="button" data-set="${key}" aria-pressed="${on}" aria-label="${label}" title="${label}"><svg viewBox="0 0 16 16" aria-hidden="true">${icon[key]}</svg></button>`;
  return `${head({ title: `Work — ${site.name}`, description: 'Selected work by Cherry Lee, 2018 — 2023.', pathName: '/work', body: 'works' })}
${nav('/work')}
<main id="content" class="page">
  <h1 class="sr">Work</h1>
  <section class="index" data-view="index" aria-label="Index of work">
    <div class="index__bg" aria-hidden="true">${projects.map((p) => img(p.cover, { sizes: '100vw' })).join('')}</div>
    <ol class="index__list">
      ${projects.map((p, i) => `<li><a href="/work/${p.slug}" data-i="${i}"><span class="index__n">${pad(i + 1, 3)}</span><span class="index__t">${p.title}</span><span class="index__s">${sub(p)}</span></a></li>`).join('\n      ')}
    </ol>
  </section>
  <section class="grid" data-view="grid" aria-label="All work" hidden>
    ${projects.map((p) => card(p, false)).join('\n    ')}
  </section>
  <section class="board" data-view="board" aria-label="Loose prints of all work" hidden>
    <p class="board__hint">Drag the work around. Click one to open it.</p>
    ${projects.map((p) => card(p, false)).join('\n    ')}
  </section>
</main>
<div class="cursor" aria-hidden="true">View</div>
<div class="tool" role="group" aria-label="View">
  ${button('index', 'Index view', true)}${button('grid', 'Grid view', false)}${button('board', 'Loose prints view', false)}
  <span class="tool__n">${pad(projects.length)}</span>
  <a href="/reel">Reel</a>
</div>
${footer()}`;
}

// ---------- Project ----------
function project(p, i) {
  const prev = projects[i - 1];
  const next = projects[i + 1];
  const names = Array.from({ length: p.count }, (_, k) => `${p.src}-${pad(k)}`);
  return `${head({ title: `${strip(p.title)} — ${site.name}`, description: strip(p.standfirst), pathName: `/work/${p.slug}`, body: 'sheet' })}
${nav('/work')}
<main id="content" class="page">
  <div class="sheet__bar"><p><span>${p.title}</span> <span class="muted">${pad(i + 1, 3)}</span></p><a href="/work" aria-label="Close and return to all work">—</a></div>
  <div class="strip" tabindex="0" aria-label="Project images, scroll sideways">
    ${names.map((n, k) => `<figure>${img(n, { sizes: `${Math.round(Math.min(90, 52 * meta[n].ar))}vw`, eager: k < 3, alt: `${strip(p.title)} — image ${k + 1} of ${p.count}` })}</figure>`).join('')}
  </div>
  <article class="story">
    <header class="story__sum">
      <h1 class="display">${p.standfirst}</h1>
      <p class="muted">${p.subtitle}, ${p.year}</p>
    </header>
    <div class="story__copy">
      ${p.body.map((b) => `<p>${b}</p>`).join('\n      ')}
      <dl class="cred">
        ${p.disciplines.map((d, k) => `<div><dt>${k === 0 ? 'Disciplines' : ''}</dt><dd>${d}</dd></div>`).join('')}
        <div class="cred__gap"><dt>Year</dt><dd>${p.year}</dd></div>
      </dl>
    </div>
  </article>
  <nav class="pager" aria-label="More projects">
    ${prev ? `<a href="/work/${prev.slug}"><span class="muted">Previous</span>${prev.title}</a>` : '<span></span>'}
    ${next ? `<a href="/work/${next.slug}"><span class="muted">Next</span>${next.title}</a>` : '<span></span>'}
  </nav>
</main>
${footer()}`;
}

// ---------- Reel ----------
// A page of its own: a dark screening room with a custom player and chapter marks.
function reel() {
  const info = JSON.parse(fs.readFileSync(path.join(OUT, 'video/reel.json'), 'utf8'));
  const secs = Math.round(info.duration);
  const clock = `${Math.floor(secs / 60)}:${pad(secs % 60)}`;
  return `${head({ title: `Reel — ${site.name}`, description: `Showreel: selected work by ${site.name}, 2018 — 2023.`, pathName: '/reel', body: 'cinema' })}
<header class="cine__top"><a href="/">${site.name}</a><span>Showreel, 2018 — 2023</span><a href="/work" aria-label="Close the reel and go to the work">Close —</a></header>
<main id="content" class="cine">
  <h1 class="sr">${site.name} — showreel</h1>
  <div class="cine__stage">
    <video class="cine__video" playsinline preload="auto" poster="/video/reel-poster.jpg" aria-label="Showreel of Cherry Lee’s selected work, with music">
      <source src="/video/reel.mp4" type="video/mp4">
    </video>
    <button class="cine__start" type="button"><span class="cine__ring" aria-hidden="true"></span><span class="display">Play the reel</span><span class="cine__note">${secs} seconds, with sound</span></button>
    <div class="cine__end" hidden>
      <p class="display">Let’s work together</p>
      <p class="cine__links"><button type="button" class="cine__again">Watch again</button><a href="/work">Explore all work</a><a href="mailto:${site.email}">Email Cherry</a></p>
    </div>
  </div>
  <div class="cine__bar">
    <button type="button" class="cine__play" aria-label="Play">Play</button>
    <div class="cine__track" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="${secs}" aria-valuenow="0">
      <span class="cine__fill"></span>
      ${info.chapters.map((t) => `<i style="left:${((t / info.duration) * 100).toFixed(2)}%"></i>`).join('')}
    </div>
    <span class="cine__time"><b>0:00</b> / ${clock}</span>
    <button type="button" class="cine__mute" aria-pressed="false">Sound on</button>
    <button type="button" class="cine__full">Full screen</button>
  </div>
  <ol class="cine__chapters">
    ${projects.map((p, i) => `<li><button type="button" data-t="${info.chapters[i]}"><span>${pad(i + 1)}</span>${p.title}</button></li>`).join('\n    ')}
  </ol>
</main>
</body>
</html>`;
}

// ---------- About ----------
function aboutPage() {
  return `${head({ title: `About — ${site.name}`, description: strip(about.paragraphs[0]), pathName: '/about', body: 'sheet' })}
${nav('/about')}
<main id="content" class="page">
  <div class="sheet__bar"><p><span>About</span> <span class="muted">${site.place}</span></p><a href="/" aria-label="Close and return home">—</a></div>
  <article class="story story--about">
    <figure class="about__ph" data-reveal>${img(about.portrait, { sizes: '(min-width: 800px) 30vw, 70vw', eager: true, alt: 'Portrait of Cherry Lee holding a coffee cup' })}</figure>
    <header class="story__sum">
      <h1 class="display">${about.title} An art director and coffee enthusiast based in Vancouver, Canada.</h1>
      <p class="muted">${site.role}, ${site.place}</p>
    </header>
    <div class="story__copy">
      ${about.paragraphs.map((b) => `<p>${b}</p>`).join('\n      ')}
      <p><a class="btn" href="mailto:${site.email}">Let’s work together</a></p>
      <dl class="cred">
        <div><dt>Email</dt><dd><a href="mailto:${site.email}">${site.email}</a></dd></div>
        <div class="cred__gap"><dt>Elsewhere</dt><dd><a href="${site.linkedin}" target="_blank" rel="noopener">LinkedIn</a></dd></div>
      </dl>
    </div>
  </article>
</main>
${footer()}`;
}

const write = (file, html) => {
  const full = path.join(OUT, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html);
};

write('index.html', home());
write('work.html', work());
write('reel.html', reel());
write('about.html', aboutPage());
projects.forEach((p, i) => write(`work/${p.slug}.html`, project(p, i)));
fs.copyFileSync('src/styles.css', path.join(OUT, 'styles.css'));
fs.copyFileSync('src/site.js', path.join(OUT, 'site.js'));
console.log(`Built ${projects.length + 4} pages`);
