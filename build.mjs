// Static site generator: writes HTML into public/ from content.mjs.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { site, about, projects as allProjects, campaigns, imgDir } from './content.mjs';

const OUT = path.resolve('public');
const projects = allProjects.filter((p) => !p.archived);
const archived = allProjects.filter((p) => p.archived);
const urlOf = (p) => `/${p.archived ? 'archive' : 'work'}/${p.slug}`;
const meta = JSON.parse(fs.readFileSync(path.join(OUT, 'img/meta.json'), 'utf8'));
// Images are cached for a year, so the address carries a fingerprint that changes when the image does.
const imgUrl = (file) => {
  const hash = createHash('sha1').update(fs.readFileSync(path.join(OUT, `${imgDir(file)}/${file}.webp`))).digest('hex').slice(0, 8);
  return `/${imgDir(file)}/${file}.webp?v=${hash}`;
};
const pad = (n, l = 2) => String(n).padStart(l, '0');
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

function img(name, { sizes = '100vw', eager = false, alt = '' } = {}) {
  const m = meta[name];
  if (!m) throw new Error(`missing image ${name}`);
  return `<img src="${imgUrl(name)}" srcset="${imgUrl(`${name}-sm`)} 1000w, ${imgUrl(name)} 2000w" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
}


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
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=EB+Garamond:ital@0;1&family=Geist:wght@300;400&family=Instrument+Serif:ital@0;1&family=League+Spartan:wght@900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
<script src="/site.js" defer></script>
</head>
<body class="${body}" data-path="${pathName}">
<a class="skip" href="#content">Skip to content</a>`;
}

function nav(current) {
  const link = (href, label) => `<a href="${href}"${current === href ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<header class="top"><a class="top__home" href="/"${current === '/' ? ' aria-current="page"' : ''}>${site.name}</a><nav aria-label="Main">${link('/work', 'Work')}${link('/about', 'About')}</nav></header>`;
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

// Image with title and details below: the homepage grid and two of the Work views.
function card(p, reveal = true, sizes = '(min-width: 800px) 22vw, 46vw', title = p.title, line = sub(p)) {
  return `<a class="card" href="${urlOf(p)}"${reveal ? ' data-reveal' : ''} draggable="false">
  <span class="card__ph">${img(p.cover, { sizes })}</span>
  <span class="card__t">${title}</span>
  <span class="card__s">${line}</span>
</a>`;
}

// The same card for an art directed project, which may still have placeholders.
function campaignCard(c, sizes) {
  const mark = (v) => (v?.todo ? `<span class="todo">${v.todo}</span>` : v);
  return `<a class="card" href="/work/${c.slug}" data-reveal draggable="false">
  ${c.cover.todo ? `<span class="card__ph slot"><span>${c.cover.todo}</span></span>` : `<span class="card__ph">${img(c.cover, { sizes })}</span>`}
  <span class="card__t">${mark(c.title)}</span>
  <span class="card__s">${c.homeRole}</span>
</a>`;
}

// The large name on the homepage and About: one line, or two on phones
const nameWords = site.name.split(' ').map((w) => `<span>${w}</span>`).join(' ');
// Work and About in the bottom corners of the first screen: the homepage and About
const footLinks = (current, line = '') => `<div class="hero__foot">
    ${line}
    <nav aria-label="Pages">${[['/work', 'Work'], ['/about', 'About']].map(([href, label]) => `<a href="${href}"${current === href ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
  </div>`;

// ---------- Home ----------
function home() {
  const layer = (cls, image) => `<div class="hero__media" aria-hidden="true">${site.heroPhotos.map((n, i) => `<div class="${cls}"${i === 0 ? ' data-on' : ''}>${image(n, i)}</div>`).join('')}</div>`;
  return `${head({ title: `${site.name} — ${site.role}, ${site.place}`, description: site.intro, pathName: '/', body: 'home over' })}
${nav('/')}
<section class="hero">
  ${layer('slide', (n, i) => img(n, { eager: i === 0 }))}
  <div class="hero__name"><p class="hero__word" aria-hidden="true">${nameWords}</p></div>
  ${layer('cutout', (n) => `<img src="${imgUrl(`${n}-cut`)}" width="${meta[n].w}" height="${meta[n].h}" alt="">`)}
  ${footLinks('/', `<p>${site.heroLine.map((l) => `<span>${l}</span>`).join(' ')}</p>`)}
</section>
<main id="content">
  <h1 class="sr">${site.name}</h1>
  <section class="pairs" aria-label="All work">
    ${[...campaigns.filter((c) => c.home).map((c) => campaignCard(c, '(min-width: 800px) 41vw, 45vw')), ...projects.map((p) => card(p, true, '(min-width: 800px) 41vw, 45vw', p.homeTitle, p.homeRole))].join('\n    ')}
  </section>
</main>
${footer()}`;
}

// ---------- Work index ----------
// Three ways through the work: a shelf of book spines that open as you pass over them,
// a plain grid, and a table of loose prints you can drag around.
function work() {
  // Art directed projects that are on the homepage come first here too, with the client as their subtitle
  const shown = [...campaigns.filter((c) => c.home).map((c) => ({ ...c, subtitle: c.client })), ...projects];
  const icon = {
    index: '<path d="M2 3h12v1.5H2zM2 7.25h12v1.5H2zM2 11.5h12V13H2z"/>',
    grid: '<path d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z"/>',
    board: '<circle cx="4" cy="4" r="1.8"/><circle cx="12" cy="5.5" r="1.8"/><circle cx="6.5" cy="12" r="1.8"/><circle cx="12.5" cy="11.5" r="1.2"/>',
  };
  const button = (key, label, on) => `<button type="button" data-set="${key}" aria-pressed="${on}" aria-label="${label}" title="${label}"><svg viewBox="0 0 16 16" aria-hidden="true">${icon[key]}</svg></button>`;
  return `${head({ title: `Work — ${site.name}`, description: 'Selected work by Cherry Lee, 2018 — 2026.', pathName: '/work', body: 'works' })}
${nav('/work')}
<main id="content" class="page">
  <h1 class="sr">Work</h1>
  <section class="index" data-view="index" aria-label="Index of work">
    <ol class="index__list">
      ${shown.map((p, i) => `<li><a href="/work/${p.slug}"><span class="index__ph">${img(p.cover, { sizes: '(min-width: 800px) 45vw, 70vw' }).replace('<img', p.spinePos ? `<img style="object-position:${p.spinePos}"` : '<img')}</span><span class="index__n">${pad(i + 1, 3)}</span><span class="index__t">${p.title}</span><span class="index__s">${sub(p)}</span></a></li>`).join('\n      ')}
    </ol>
  </section>
  <section class="grid" data-view="grid" aria-label="All work" hidden>
    ${shown.map((p) => card(p, false)).join('\n    ')}
  </section>
  <section class="board" data-view="board" aria-label="Loose prints of all work" hidden>
    <p class="board__hint">Drag the work around. Click one to open it.</p>
    ${shown.map((p) => card(p, false)).join('\n    ')}
  </section>
</main>
<div class="cursor" aria-hidden="true">View</div>
<div class="tool" role="group" aria-label="View">
  ${button('index', 'Spines view', true)}${button('grid', 'Grid view', false)}${button('board', 'Loose prints view', false)}
  <span class="tool__n">${pad(shown.length)}</span>
</div>
${footer()}`;
}

// ---------- Project ----------
// Placeholders for material still to come (see `todo` in content.mjs).
const text = (v) => (v?.todo ? `<span class="todo">${v.todo}</span>` : v);
const plain = (v) => strip(v?.todo || v);

// The text at the top of every project page, so art direction and design projects read the same way:
// title and year, a large opening line, the story, then a tan line with the role, team or disciplines.
// `lead` puts a tan line above the story instead.
function brief({ title, meta: line, summary, lead, story, tags }) {
  return `<article class="brief">
    <h1 class="display brief__t">${title}<span class="brief__y">${line}</span></h1>
    <div class="brief__copy">
      <h2 class="display brief__s">${summary}</h2>
      ${lead ? `<p class="brief__r">${lead}</p>\n      ` : ''}${story.map((b) => `<p>${b}</p>`).join('\n      ')}
      <p class="brief__d">${tags}</p>
    </div>
  </article>`;
}

// Opening photo, title and text, then the blocks listed in the project's `layout`.
function block(b, p) {
  const shot = (n, sizes) => {
    if (n.todo) return `<figure class="slot"><span>${n.todo}</span></figure>`;
    const alt = `${strip(p.title)} — image ${n + 1} of ${p.count}`;
    const pos = b.pos?.[n] ? ` style="object-position:${b.pos[n]}"` : '';
    return `<figure>${img(`${p.src}-${pad(n)}`, { sizes, alt }).replace('<img', `<img${pos}`)}</figure>`;
  };
  const ar = `--ar:${b.ar}`;
  if (b.kind === 'video') {
    return `<div class="show show--video" style="${ar}" data-reveal><video controls playsinline preload="none"${b.loop ? ' loop' : ''} poster="/video/${b.file}-poster.jpg" aria-label="${b.label}"><source src="/video/${b.file}.mp4" type="video/mp4"></video></div>`;
  }
  if (b.kind === 'collage') {
    // Height of each image, and so of each column, for a width of 1. Placeholders count as 2:3 portraits.
    const tall = (k) => (k.todo ? 1.5 : 1 / meta[`${p.src}-${pad(k)}`].ar);
    const widths = b.columns.map((c) => 1 / c.reduce((a, k) => a + tall(k), 0));
    const total = widths.reduce((a, w) => a + w, 0);
    return `<div class="show show--collage" style="--ar:${total.toFixed(4)};grid-template-columns:${widths.map((w) => `${(w / total).toFixed(4)}fr`).join(' ')}" data-reveal>${b.columns.map((c, i) => `<div>${c.map((k) => shot(k, `${Math.round((84 * widths[i]) / total)}vw`).replace('<figure', `<figure style="flex-grow:${tall(k).toFixed(4)}"`)).join('')}</div>`).join('')}</div>`;
  }
  if (b.kind === 'mosaic') {
    return `<div class="show show--mosaic" data-reveal>${b.images.map((n) => shot(n, '42vw')).join('')}</div>`;
  }
  if (b.kind === 'split') {
    const total = b.ars.reduce((a, r) => a + r, 0);
    return `<div class="show show--split" style="grid-template-columns:${b.ars.map((r) => `${r}fr`).join(' ')}" data-reveal>${b.images.map((k, i) => shot(k, `${Math.round((84 * b.ars[i]) / total)}vw`).replace('<figure', `<figure style="aspect-ratio:${b.ars[i]}"`)).join('')}</div>`;
  }
  const n = b.per || b.images.length;
  if (b.kind === 'carousel') {
    return `<div class="show show--carousel" style="${ar};--n:${n}" role="group" aria-label="${strip(p.title)} image carousel" data-reveal>
      <div class="track" tabindex="0">${b.images.map((k) => shot(k, `${Math.round(84 / n)}vw`)).join('')}</div>
      <button type="button" class="arrow arrow--prev" aria-label="Previous images">←</button><button type="button" class="arrow arrow--next" aria-label="Next images">→</button>
    </div>`;
  }
  const across = b.bleed ? 100 : (84 * (b.width || 100)) / 100;
  return `<div class="show show--row${b.wide ? ' show--wide' : ''}${b.bleed ? ' show--bleed' : ''}${b.width ? ' show--solo' : ''}" style="${ar};--n:${n}${b.width ? `;--w:${b.width}%` : ''}" data-reveal>${b.images.map((k) => shot(k, `${Math.round(across / n)}vw`)).join('')}</div>`;
}

function project(p, i, list) {
  const prev = list[i - 1];
  const next = list[i + 1];
  return `${head({ title: `${strip(p.title)} — ${site.name}`, description: strip(p.standfirst), pathName: urlOf(p), body: 'project over' })}
${nav('/work')}
<section class="hero">
  <div class="hero__still"${p.hero ? ` style="--pos:${p.hero}"` : ''}>${img(`${p.src}-00`, { eager: true, alt: `${strip(p.title)} — image 1 of ${p.count}` })}</div>
</section>
<main id="content">
  ${brief({
    title: p.heading || p.title,
    meta: p.heading ? `${p.title}, ${p.year}` : sub(p),
    summary: p.standfirst,
    story: p.body,
    tags: p.disciplines.join(', '),
  })}
  <section class="gallery" aria-label="Project images">
    ${p.layout.map((b) => block(b, p)).join('\n    ')}
  </section>
  <nav class="pager" aria-label="More projects">
    ${prev ? `<a href="${urlOf(prev)}"><span class="muted">Previous</span>${prev.title}</a>` : '<span></span>'}
    ${next ? `<a href="${urlOf(next)}"><span class="muted">Next</span>${next.title}</a>` : '<span></span>'}
  </nav>
</main>
${footer()}`;
}

// ---------- Art directed projects ----------
// The shared text, then the project's `sections` in order.
function campaign(c) {
  const name = `${plain(c.client)} ${plain(c.title)}`;
  const p = { ...c, title: name };
  const role = `Role: ${Array.isArray(c.role) ? c.role.join(', ') : text(c.role)}`;
  const frame = (v, ar, sizes) => (v.todo
    ? `<div class="slot" style="aspect-ratio:${ar}"><span>${v.todo}</span></div>`
    : `<div class="case__ph" style="aspect-ratio:${ar}">${img(`${c.src}-${pad(v)}`, { sizes, alt: `${name} — image ${v + 1} of ${c.count}` })}</div>`);
  const blocks = (list) => list.map((b) => block(b, p)).join('\n    ');
  const deckPair = (d) => `<div class="case__deck" style="grid-template-columns:${(16 / 9).toFixed(4)}fr ${d.shotAr}fr" data-reveal>
      <figure>${frame(d.page, '16/9', '58vw')}<figcaption>Deck</figcaption></figure>
      <figure>${frame(d.shot, d.shotAr, '26vw')}<figcaption>Final</figcaption></figure>
    </div>`;
  const section = (x) => {
    if (x.kind === 'notes') {
      return `<section class="case__notes">
    <h2 class="label">${x.title}</h2>
    <dl>${x.rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${text(v)}</dd></div>`).join('')}</dl>
  </section>`;
    }
    if (x.kind === 'result') {
      return `<section class="case__notes">
    <h2 class="label">${x.title}</h2>
    <p class="display case__result">${text(x.text)}</p>
  </section>`;
    }
    if (!x.title) {
      return `<section class="gallery" aria-label="Campaign images">
    ${blocks(x.blocks)}
  </section>`;
    }
    const inside = x.kind === 'pairs' ? x.pairs.map(deckPair).join('\n    ') : `<div class="gallery">
    ${blocks(x.blocks)}
    </div>`;
    return `<section class="case__part" aria-labelledby="${x.id}">
    <h2 class="label" id="${x.id}">${x.title}</h2>
    ${inside}
  </section>`;
  };
  const hero = c.heroPair ? `<div class="hero__still hero__still--pair">${c.heroPair.map(([n, pos]) => `<div style="--pos:${pos}">${img(`${c.src}-${pad(n)}`, { eager: true, sizes: '(max-aspect-ratio: 4/5) 100vw, 50vw', alt: `${name} — image ${n + 1} of ${c.count}` })}</div>`).join('')}</div>`
    : c.hero?.todo
    ? `<div class="hero__still hero__still--todo"><span>${c.hero.todo}</span></div>`
    : `<div class="hero__still"${c.hero ? ` style="--pos:${c.hero}"` : ''}>${img(`${c.src}-00`, { eager: true, alt: `${name} — image 1 of ${c.count}` })}</div>`;
  return `${head({ title: `${name} — ${site.name}`, description: plain(c.summary), pathName: `/work/${c.slug}`, body: 'project over' }).replace('<title>', c.home ? '<title>' : '<meta name="robots" content="noindex">\n<title>')}
${nav('/work')}
<section class="hero">
  ${hero}
</section>
<main id="content">
  ${brief({
    title: text(c.title),
    meta: `${text(c.client)}, ${text(c.year)}`,
    summary: text(c.summary),
    story: c.idea ? [text(c.idea)] : [],
    lead: c.team && role,
    tags: c.team ? `Credits: ${text(c.team)}` : role,
  })}
  ${c.sections.map(section).join('\n  ')}
</main>
${footer()}`;
}

// ---------- About ----------
// One screen: the name, Work and About exactly where they are on the homepage, with a photobooth portrait
// hanging from the name and the bio under it.
function aboutPage() {
  return `${head({ title: `About — ${site.name}`, description: strip(about.paragraphs[0]), pathName: '/about', body: 'bio' })}
<main id="content" class="about">
  <div class="hero__name"><h1 class="hero__word"><a href="/">${nameWords}</a></h1></div>
  <figure class="about__ph">${img(about.portrait, { sizes: '(min-width: 800px) 20vw, 50vw', eager: true, alt: 'Photobooth portrait of Cherry Lee, winking with a finger to the lips' })}</figure>
  <div class="about__copy">
    ${about.paragraphs.map((b) => `<p>${b}</p>`).join('\n    ')}
  </div>
  ${footLinks('/about')}
</main>
${footer()}`;
}

// ---------- Archive ----------
// Projects taken off the public site. Unlisted: nothing public links here (vercel.json adds noindex).
function archivePage() {
  return `${head({ title: `Archive — ${site.name}`, description: 'Archived work.', pathName: '/archive', body: 'archive' })}
${nav('/archive')}
<main id="content" class="archive__main">
  <h1 class="display archive__top">Archive</h1>
  <section class="pairs" aria-label="Archived work">
    ${archived.map((p) => card(p, true, '(min-width: 800px) 41vw, 45vw')).join('\n    ')}
  </section>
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
write('about.html', aboutPage());
[projects, archived].forEach((list) => list.forEach((p, i) => write(`${urlOf(p)}.html`, project(p, i, list))));
write('archive/index.html', archivePage());
campaigns.forEach((c) => write(`work/${c.slug}.html`, campaign(c)));
fs.copyFileSync('src/styles.css', path.join(OUT, 'styles.css'));
fs.copyFileSync('src/site.js', path.join(OUT, 'site.js'));
console.log(`Built ${allProjects.length + campaigns.length + 4} pages`);
