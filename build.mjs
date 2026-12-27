// Static site generator: writes HTML into public/ from content.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { site, about, projects } from './content.mjs';

const OUT = path.resolve('public');
const meta = JSON.parse(fs.readFileSync(path.join(OUT, 'img/meta.json'), 'utf8'));
const pad = (n) => String(n).padStart(2, '0');
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

function img(name, { sizes = '100vw', eager = false, alt = '', cls = '' } = {}) {
  const m = meta[name];
  if (!m) throw new Error(`missing image ${name}`);
  return `<img class="${cls}" src="/img/${name}.webp" srcset="/img/${name}-sm.webp 1000w, /img/${name}.webp 2000w" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
}

function head({ title, description, pathName, dark = false }) {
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
<meta name="theme-color" content="${dark ? '#161412' : '#f3efe7'}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
<script src="/site.js" defer></script>
</head>
<body class="${dark ? 'is-reel' : ''}" data-path="${pathName}">
<a class="skip" href="#main">Skip to content</a>`;
}

function nav(current) {
  const link = (href, label) => `<a href="${href}"${current === href ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<header class="bar">
  <a class="bar__name" href="/">${site.name}</a>
  <p class="bar__issue label">Portfolio <span aria-hidden="true">·</span> Vol. 01</p>
  <nav class="bar__nav label" aria-label="Primary">
    ${link('/', 'Work')}
    ${link('/reel', 'Reel')}
    ${link('/about', 'About')}
  </nav>
</header>`;
}

function footer() {
  return `<footer class="colophon">
  <p class="label">Colophon</p>
  <a class="colophon__cta" href="mailto:${site.email}">Let’s work <em>together</em><span aria-hidden="true"> ↗</span></a>
  <div class="colophon__grid label">
    <p>${site.role}<br>${site.place}</p>
    <p><a href="mailto:${site.email}">${site.email}</a><br><a href="${site.linkedin}" target="_blank" rel="noopener">LinkedIn</a></p>
    <p>Always accepting new<br>design opportunities</p>
    <p class="colophon__copy">© ${site.name}</p>
  </div>
</footer>
</body>
</html>`;
}

// ---------- Home: features ----------
function feature(p, i, size) {
  const sizes = size === 'lead' ? '(min-width: 900px) 62vw, 100vw' : '(min-width: 900px) 45vw, 100vw';
  const ar = size === 'lead' ? '' : ` style="aspect-ratio:${Math.max(meta[p.cover].ar, 0.8)}"`;
  return `<article class="feature feature--${size} reveal">
  <a class="feature__media"${ar} href="/work/${p.slug}" aria-label="${strip(p.title)}">${img(p.cover, { sizes, alt: `${strip(p.title)} — ${strip(p.subtitle)}` })}</a>
  <div class="feature__text">
    <p class="label"><span class="num">№ ${pad(i + 1)}</span> <span>${p.year}</span></p>
    <h3 class="feature__title"><a href="/work/${p.slug}">${p.title}<em>${p.subtitle}</em></a></h3>
    <p class="feature__standfirst">${p.standfirst}</p>
    <p class="label feature__tags">${p.disciplines.join(' · ')}</p>
  </div>
</article>`;
}

function features() {
  // Rhythm: lead, pair, lead (flipped), pair, pair
  const layout = ['lead', 'half', 'half', 'lead', 'half', 'half', 'half', 'half'];
  let html = '';
  let leadCount = 0;
  for (let i = 0; i < projects.length; i++) {
    if (layout[i] === 'lead') {
      html += `<div class="row row--lead${leadCount++ % 2 ? ' row--flip' : ''}">${feature(projects[i], i, 'lead')}</div>`;
    } else {
      html += `<div class="row row--pair">${feature(projects[i], i, 'half')}${feature(projects[i + 1], i + 1, 'half')}</div>`;
      i++;
    }
  }
  return html;
}

function contents() {
  return `<section class="contents" aria-labelledby="contents-h">
  <div class="section-head"><h2 id="contents-h" class="label">Contents</h2><p class="label">Selected work, 2018 — 2023</p></div>
  <ol class="toc">
    ${projects.map((p, i) => `<li class="reveal"><a href="/work/${p.slug}" data-thumb="/img/${p.cover}-sm.webp">
      <span class="toc__num label">${pad(i + 1)}</span>
      <span class="toc__title">${p.title}</span>
      <span class="toc__sub">${p.subtitle}</span>
      <span class="toc__tags label">${p.disciplines.slice(0, 2).join(', ')}</span>
      <span class="toc__year label">${p.year}</span>
    </a></li>`).join('\n    ')}
  </ol>
  <div class="toc-thumb" aria-hidden="true"><img alt=""></div>
</section>`;
}

function aboutTeaser() {
  return `<section class="teaser reveal">
  <p class="label">About the designer</p>
  <p class="teaser__text">${about.paragraphs[1].split('. ')[0]}. <a href="/about">More about Cherry →</a></p>
</section>`;
}

function home() {
  const cover = projects[0];
  return `${head({ title: `${site.name} — ${site.role}, ${site.place}`, description: site.intro, pathName: '/' })}
${nav('/')}
<main id="main">
  <section class="masthead">
    <h1 class="masthead__name">${site.name}</h1>
    <div class="masthead__strip label">
      <p>${site.role}</p>
      <p>${site.place}</p>
      <p>Selected work 2018 — 2023</p>
    </div>
    <a class="masthead__cover" href="/work/${cover.slug}">
      ${img(cover.cover, { sizes: '100vw', eager: true, alt: 'Monos Sage Green campaign' })}
      <span class="label masthead__caption"><span>On the cover</span><span>${cover.title}, ${cover.subtitle} — ${cover.year}</span></span>
    </a>
  </section>
  <section class="lede reveal">
    <p class="label">Editor’s note</p>
    <p class="lede__text">Hi, I’m Cherry Lee, a <em>Graphic Designer</em> based in Vancouver, Canada.</p>
  </section>
  ${contents()}
  <section class="features" aria-labelledby="features-h">
    <div class="section-head"><h2 id="features-h" class="label">Features</h2><p class="label">${projects.length} projects</p></div>
    ${features()}
  </section>
  ${aboutTeaser()}
</main>
${footer()}`;
}

// ---------- Reel: alternate homepage ----------
function reel() {
  return `${head({ title: `${site.name} — Reel`, description: site.intro, pathName: '/reel', dark: true })}
${nav('/reel')}
<main id="main">
  <section class="reel">
    <video class="reel__video" autoplay muted loop playsinline preload="auto" poster="/video/reel-poster.jpg" aria-label="Showreel of Cherry Lee’s selected work">
      <source src="/video/reel.mp4" type="video/mp4">
    </video>
    <h1 class="visually-hidden">${site.name} — showreel</h1>
    <div class="reel__overlay">
      <div class="reel__strip label">
        <p>Showreel <span aria-hidden="true">·</span> Selected work 2018 — 2023</p>
        <p>${site.role}, ${site.place}</p>
        <button class="reel__toggle label" type="button" aria-pressed="false">Pause</button>
        <a href="#contents-h">Scroll to contents ↓</a>
      </div>
    </div>
  </section>
  <section class="lede reveal">
    <p class="label">Editor’s note</p>
    <p class="lede__text">Hi, I’m Cherry Lee, a <em>Graphic Designer</em> based in Vancouver, Canada.</p>
  </section>
  ${contents()}
  ${aboutTeaser()}
</main>
${footer()}`;
}

// ---------- Project pages ----------
function gallery(p) {
  const names = Array.from({ length: p.count }, (_, i) => `${p.src}-${pad(i)}`);
  const rows = [];
  let group = [];
  const flush = () => {
    while (group.length) {
      // rows of up to 3 narrow images; avoid a lone orphan after a row of 3
      const take = group.length === 4 ? 2 : Math.min(3, group.length);
      rows.push(group.splice(0, take));
    }
  };
  for (const n of names) {
    if (meta[n].ar >= 1.25) { flush(); rows.push([n]); } else group.push(n);
  }
  flush();
  return rows.map((row) => {
    const wide = row.length === 1 && meta[row[0]].ar >= 1.25;
    const cls = wide ? 'plate--wide' : `plate--${row.length}`;
    const sizes = wide ? '100vw' : `(min-width: 900px) ${Math.round(90 / row.length)}vw, 100vw`;
    return `<div class="plate ${cls} reveal">${row.map((n) => `<figure${wide || row.length === 1 ? '' : ` style="flex:${meta[n].ar} 1 0%"`}>${img(n, { sizes, alt: `${strip(p.title)} — ${strip(p.subtitle)}` })}</figure>`).join('')}</div>`;
  }).join('\n');
}

function project(p, i) {
  const prev = projects[i - 1];
  const next = projects[i + 1];
  const pager = (q, dir) => q
    ? `<a class="pager__link pager__link--${dir}" href="/work/${q.slug}"><span class="label">${dir === 'prev' ? '← Previous' : 'Next →'}</span><span class="pager__title">${q.title}</span></a>`
    : `<span class="pager__link pager__link--${dir} is-empty"></span>`;
  return `${head({ title: `${strip(p.title)} — ${site.name}`, description: strip(p.standfirst), pathName: `/work/${p.slug}` })}
${nav('')}
<main id="main" class="story">
  <header class="story__head">
    <p class="label story__kicker"><span class="num">№ ${pad(i + 1)}</span><span>Feature</span><span>${p.year}</span></p>
    <h1 class="story__title">${p.title}<em>${p.subtitle}</em></h1>
  </header>
  <div class="story__intro">
    <p class="story__standfirst">${p.standfirst}</p>
    <div class="story__body">
      ${p.body.map((b) => `<p>${b}</p>`).join('\n      ')}
    </div>
    <dl class="story__meta label">
      <div><dt>Year</dt><dd>${p.year}</dd></div>
      <div><dt>Disciplines</dt><dd>${p.disciplines.join('<br>')}</dd></div>
    </dl>
  </div>
  <section class="plates" aria-label="Project images">
    ${gallery(p)}
  </section>
  <nav class="pager" aria-label="More projects">
    ${pager(prev, 'prev')}
    <a class="pager__index label" href="/#contents-h">Contents</a>
    ${pager(next, 'next')}
  </nav>
</main>
${footer()}`;
}

function aboutPage() {
  return `${head({ title: `About — ${site.name}`, description: strip(about.paragraphs[0]), pathName: '/about' })}
${nav('/about')}
<main id="main" class="about">
  <header class="story__head">
    <p class="label story__kicker"><span>Profile</span><span>${site.place}</span></p>
    <h1 class="story__title">${about.title}</h1>
  </header>
  <div class="about__grid">
    <figure class="about__portrait reveal">${img(about.portrait, { sizes: '(min-width: 900px) 36vw, 100vw', eager: true, alt: 'Portrait of Cherry Lee holding a coffee cup' })}</figure>
    <div class="about__text">
      <p class="story__standfirst">${about.paragraphs[0]}</p>
      <div class="story__body story__body--single">
        <p>${about.paragraphs[1]}</p>
        <p>${about.paragraphs[2]}</p>
      </div>
      <a class="button label" href="mailto:${site.email}">Let’s work together ↗</a>
    </div>
  </div>
</main>
${footer()}`;
}

const write = (file, html) => {
  const full = path.join(OUT, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html);
};

write('index.html', home());
write('reel.html', reel());
write('about.html', aboutPage());
projects.forEach((p, i) => write(`work/${p.slug}.html`, project(p, i)));
fs.copyFileSync('src/styles.css', path.join(OUT, 'styles.css'));
fs.copyFileSync('src/site.js', path.join(OUT, 'site.js'));
console.log(`Built ${projects.length + 3} pages`);
