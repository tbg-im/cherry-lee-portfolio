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
function card(p) {
  return `<a class="card" href="/work/${p.slug}" data-reveal>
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
  <p class="hero__tag">A graphic designer based in Vancouver, Canada.</p>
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
        <li><a href="/about"><span>About Cherry</span><span>Designer at Monos, Emily Carr University of Art + Design graduate</span></a></li>
        <li><a href="/reel"><span>Watch the reel</span><span>Selected work 2018 — 2023, in under a minute</span></a></li>
        <li><a href="mailto:${site.email}"><span>Let’s work together</span><span>Always accepting new design opportunities</span></a></li>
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
function work() {
  return `${head({ title: `Work — ${site.name}`, description: 'Selected work by Cherry Lee, 2018 — 2023.', pathName: '/work' })}
${nav('/work')}
<main id="content" class="page">
  <h1 class="sr">Work</h1>
  <section class="grid" aria-label="All work">
    ${projects.map(card).join('\n    ')}
  </section>
  <ol class="list" hidden>
    ${projects.map((p, i) => `<li><a href="/work/${p.slug}"><span class="list__n">${pad(i + 1, 3)}</span><span class="list__t">${p.title}</span><span class="list__s">${p.subtitle}</span><span class="list__d">${p.disciplines.slice(0, 3).join(', ')}</span><span class="list__y">${p.year}</span></a></li>`).join('\n    ')}
  </ol>
</main>
<div class="tool" role="group" aria-label="View">
  <button type="button" data-set="grid" aria-pressed="true" aria-label="Grid view"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z"/></svg></button>
  <button type="button" data-set="list" aria-pressed="false" aria-label="List view"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3h12v1.5H2zM2 7.25h12v1.5H2zM2 11.5h12V13H2z"/></svg></button>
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
function reel() {
  return `${head({ title: `Reel — ${site.name}`, description: site.intro, pathName: '/reel', body: 'home reel' })}
${nav('/reel')}
<section class="hero hero--reel">
  <video class="hero__video" autoplay muted loop playsinline preload="auto" poster="/video/reel-poster.jpg" aria-label="Showreel of Cherry Lee’s selected work">
    <source src="/video/reel.mp4" type="video/mp4">
  </video>
  <p class="hero__tag"><button class="hero__toggle" type="button" aria-pressed="false">Pause</button></p>
</section>
<main id="content">
  <h1 class="sr">${site.name} — showreel</h1>
  <section class="intro" data-reveal>
    <p class="display">${site.intro}</p>
  </section>
  <p class="more more--tight"><a class="btn" href="/work">Explore all work</a></p>
  <section class="grid" aria-label="All work">
    ${projects.map(card).join('\n    ')}
  </section>
</main>
${footer()}`;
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
      <h1 class="display">${about.title} A graphic designer and coffee enthusiast based in Vancouver, Canada.</h1>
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
