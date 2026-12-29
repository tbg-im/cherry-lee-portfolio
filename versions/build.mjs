// Header options to compare at http://localhost:4173/versions. Run after `node build.mjs`. Never deployed (.gitignore).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { projects, site } from '../content.mjs';

const OUT = 'public/versions';
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync('versions/cutouts')) fs.copyFileSync(`versions/cutouts/${f}`, `${OUT}/${f}`);
const git = (f) => execFileSync('git', ['show', f]).toString();
const write = (name, html) => fs.writeFileSync(`${OUT}/${name}.html`, html.replace('</head>', '<meta name="robots" content="noindex">\n</head>'));

const cream = '#fffbe8'; // header text
// The line under or over the name (below the photo in example 2 and 4a); `lines` sets it on two lines, with <em> in the serif ones
const line = 'A Graphic Designer and Art Director based in Vancouver, Canada.';
const lines = (...em) => `<p>${line.replace(' based', '|based').split('|').map((l) => `<span>${em.reduce((t, e) => t.replace(e, `<em>${e}</em>`), l)}</span>`).join(' ')}</p>`;
// The old intro below the photo would repeat the line
const noIntro = '.intro { display: none; } .pairs { padding-top: clamp(60px, 8vw, 120px); }';

// ---------- Saved versions ----------
fs.writeFileSync(`${OUT}/serif.css`, git('header-serif:public/styles.css'));
fs.writeFileSync(`${OUT}/sans.css`, git('header-sans:public/styles.css') + `\n.home .hero { color: ${cream}; }\n`);
const css = (html, name) => html.replace(/href="\/styles\.css[^"]*"/, `href="/versions/${name}.css"`);
write('serif', css(git('header-serif:public/index.html'), 'serif'));
const base = css(git('header-sans:public/index.html'), 'sans').replaceAll(site.intro, line);
// The photo subjects sit in front of the name: name, then a cutout of each photo in the same place, then the links and small text.
const cuts = ['monos-00', 'vitruvi-02', 'natural-habitat-00', 'monos-01'];
const word = /<p class="hero__word"[\s\S]*?<\/p>/.exec(base)[0];
write('sans', base
  .replace(word, () => `${word}</div>
  <div class="cuts" aria-hidden="true">${cuts.map((c) => `<div class="cut" style="--m:url(/versions/${c}.webp)"><img src="/versions/${c}.webp" alt=""></div>`).join('')}</div>
  <div class="hero__name">`)
  .replace(/<ul class="hero__row">[\s\S]*?<\/ul>/, () => `<ul class="hero__row"><li>${line}</li></ul>`)
  .replace('</head>', () => `<style>
${noIntro}
.hero__row { white-space: normal; }
.cuts, .cut { position: absolute; inset: 0; pointer-events: none; }
.cut { opacity: 0; transform: scale(1.06); transition: opacity 1.6s ease, transform 7s linear; }
.cut img { width: 100%; height: 100%; object-fit: cover; }
.cut::after { content: ''; position: absolute; inset: 0; background: linear-gradient(rgba(0,0,0,.25), rgba(0,0,0,.18) 25%, transparent 45%, transparent 60%, rgba(0,0,0,.42)), rgba(0,0,0,.2); -webkit-mask: var(--m) center / cover; mask: var(--m) center / cover; }
/* These two sit lower so more of the name shows above them */
${[[3, 0], [4, 14]].map(([n, y]) => `.slide:nth-child(${n}) img, .cut:nth-child(${n}) img { object-position: 50% ${y}%; } .cut:nth-child(${n})::after { -webkit-mask-position: 50% ${y}%; mask-position: 50% ${y}%; }`).join('\n')}
${cuts.map((_, i) => `.hero:has(.slide:nth-child(${i + 1})[data-on]) .cut:nth-child(${i + 1})`).join(', ')} { opacity: 1; transform: none; }
</style>\n</head>`));

// ---------- New versions ----------
const work = '<a href="/work">Work</a>', about = '<a href="/about">About</a>';
const name = '<p class="v-name" aria-hidden="true"><span>Cherry</span> <span>Lee</span></p>';
const photos = /<div class="hero__media"[\s\S]*?<\/div><\/div>/.exec(base)[0];
const layer = (cls, srcs) => `<div class="${cls}" aria-hidden="true">${srcs.map((s, i) => `<img src="${s}" alt=""${i ? '' : ' data-on'}>`).join('')}</div>`;
const grain = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.4 -.2'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E")`;
const small = '@media (max-width: 799px) and (min-height: 501px)';

const shared = `
.home .hero { isolation: isolate; }
@media (max-height: 500px) { .home .hero { min-height: 0; } }
.v-name { position: absolute; left: var(--gutter); right: var(--gutter); white-space: nowrap; text-transform: uppercase; line-height: .8; margin: 0; }
.hero a { transition: opacity .2s; } .hero a:hover { opacity: .6; }
.v-layer { position: absolute; inset: 0; pointer-events: none; }
.v-layer img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 1.4s ease; }
.v-layer img[data-on] { opacity: 1; }
${small} { .v-name span { display: block; } }`;

const roles = [...new Set(projects.filter((p) => !p.archived).map((p) => p.homeRole))];
const list = projects.filter((p) => !p.archived).map((p) => `<li><a href="/work/${p.slug}">${p.homeTitle || p.title}</a><sup>(${p.homeRole[0]}${p.homeRole === 'Branding' ? 'r' : ''})</sup></li>`).join(' ');

const versions = {
  'example-2': {
    fonts: 'Inter+Tight:wght@400;600',
    css: `
.home .hero { color: ${cream}; }
.home .hero::before { content: ''; position: absolute; inset: 0; z-index: 1; background: ${grain}; opacity: .5; mix-blend-mode: overlay; pointer-events: none; }
.hero__scrim { background: linear-gradient(transparent 45%, rgba(0,0,0,.45)), rgba(0,0,0,.12); }
.v-foot { position: absolute; z-index: 2; left: calc(var(--gutter) * 1.6); right: calc(var(--gutter) * 1.6); bottom: calc(var(--gutter) * 1.8); }
.v-name { position: static; font-family: 'Inter Tight'; font-weight: 400; letter-spacing: -.02em; word-spacing: .12em; }
.v-cols { display: flex; justify-content: space-between; margin-top: clamp(16px, 2vw, 34px); font: 600 clamp(11px, .95vw, 17px)/1.2 'Inter Tight', sans-serif; text-transform: uppercase; }
${small} { .v-cols { font-size: 12px; flex-wrap: wrap; row-gap: 10px; } .v-cols li:first-child { width: 100%; } }`,
    html: `${photos}<div class="hero__scrim" aria-hidden="true"></div><div class="v-foot">${name}<ul class="v-cols"><li>Art Direction &amp; Design</li><li>${work}</li><li>${about}</li><li>Vancouver</li><li>©2026</li></ul></div>`,
  },
  'example-3': {
    fonts: 'Outfit:wght@300;800',
    css: `
.home .hero { color: ${cream}; }
.v-layer img { filter: brightness(.86); }
.v-name { top: calc(var(--gutter) * 1.2); font-family: Outfit; font-weight: 800; letter-spacing: -.02em; }
.home .hero::after { content: ''; position: absolute; inset: 55% 0 0; background: linear-gradient(transparent, rgba(0,0,0,.72)); pointer-events: none; }
.v-hello { position: absolute; z-index: 2; left: var(--gutter); right: var(--gutter); bottom: calc(var(--gutter) * 1.2); display: grid; grid-template-columns: 1fr auto 1fr; align-items: end; font-family: Outfit; font-weight: 300; }
.v-hello p { font-size: clamp(20px, 2.1vw, 38px); line-height: 1.2; text-align: center; }
.v-hello p span { display: block; white-space: nowrap; }
.v-hello a { font-size: clamp(20px, 2.1vw, 38px); line-height: 1.2; } .v-hello a:last-child { text-align: right; }
${small} { .v-name span + span { text-align: right; } .v-hello { grid-template-columns: 1fr 1fr; row-gap: 22px; } .v-hello p { grid-column: 1 / -1; order: -1; font-size: min(21px, 5.1vw); } }`,
    html: `${layer('v-layer', ['/img/monos-00.webp', '/img/monos-07.webp'])}${name}${layer('v-layer', ['/versions/monos-00.webp', '/versions/monos-07.webp'])}<div class="v-hello">${work}${lines()}${about}</div>`,
  },
  'example-4': {
    fonts: 'League+Spartan:wght@900&family=Instrument+Serif:ital@0;1',
    css: `
.home .hero { color: ${cream}; }
.hero__scrim { background: rgba(0,0,0,.36); }
.v-list { position: absolute; left: var(--gutter); right: var(--gutter); top: calc(var(--gutter) * 1.2); text-align: center; font: 400 clamp(27px, 3.9vw, 72px)/1.08 'Instrument Serif', serif; letter-spacing: -.02em; }
.v-list li { display: inline-block; margin: 0 .18em; white-space: nowrap; } .v-list li:nth-child(even) { font-style: italic; }
.v-list sup { font: 400 max(8px, .22em)/1 'Geist', sans-serif; letter-spacing: 0; vertical-align: 1.5em; margin-left: .3em; opacity: .85; }
.v-key { text-align: center; font: 400 clamp(11px, .8vw, 14px)/1.4 'Geist', sans-serif; margin-top: 12px; letter-spacing: 0; }
.v-links { position: absolute; left: var(--gutter); right: var(--gutter); bottom: var(--v-h, 20vw); display: flex; justify-content: space-between; font: italic 400 clamp(25px, 2.3vw, 42px)/1.3 'Instrument Serif', serif; }
.v-name { bottom: calc(var(--gutter) * .6); line-height: .74; font-family: 'League Spartan'; font-weight: 900; letter-spacing: -.055em; word-spacing: -.05em; }
${small} { .v-key { display: none; } }`,
    html: `${photos}<div class="hero__scrim" aria-hidden="true"></div><div class="v-list"><ul>${list}</ul><p class="v-key">${roles.map((r) => `(${r[0]}${r === 'Branding' ? 'r' : ''}) ${r}`).join(' &nbsp; ')}</p></div><nav class="v-links" aria-label="Pages">${work}${about}</nav>${name}`,
  },
  'example-4-intro': {
    fonts: 'League+Spartan:wght@900&family=Instrument+Serif:ital@0;1',
    css: `
.home .hero { color: ${cream}; }
.hero__scrim { background: rgba(0,0,0,.36); }
.v-list { position: absolute; left: var(--gutter); right: var(--gutter); top: calc(var(--gutter) * 1.2); text-align: center; font: 400 clamp(27px, 3.9vw, 72px)/1.08 'Instrument Serif', serif; letter-spacing: -.02em; }
.v-list p span { display: block; white-space: nowrap; }
.v-links { position: absolute; left: var(--gutter); right: var(--gutter); bottom: var(--v-h, 20vw); display: flex; justify-content: space-between; font: italic 400 clamp(25px, 2.3vw, 42px)/1.3 'Instrument Serif', serif; }
.v-name { bottom: calc(var(--gutter) * .6); line-height: .74; font-family: 'League Spartan'; font-weight: 900; letter-spacing: -.055em; word-spacing: -.05em; }
${small} { .v-list { font-size: min(27px, 6.9vw); } }`,
    html: `${photos}<div class="hero__scrim" aria-hidden="true"></div><div class="v-list">${lines('Art Director')}</div><nav class="v-links" aria-label="Pages">${work}${about}</nav>${name}`,
  },
};

// Example 3's layout in example 4's fonts
versions['example-3b'] = {
  fonts: versions['example-4'].fonts,
  css: `${versions['example-3'].css}
.v-name { font-family: 'League Spartan'; font-weight: 900; letter-spacing: -.055em; word-spacing: -.05em; line-height: .74; }
.v-hello { font-family: 'Instrument Serif', serif; font-weight: 400; letter-spacing: -.02em; }
.v-hello p { font-size: clamp(27px, 2.9vw, 54px); line-height: 1.08; }
.v-hello a { font-size: clamp(25px, 2.3vw, 42px); line-height: 1.08; font-style: italic; }
${small} { .v-hello p { font-size: min(29px, 6.9vw); } }`,
  html: versions['example-3'].html.replace(lines(), () => lines('Graphic Designer', 'Art Director')),
};

const script = `<script>
(async () => {
  const el = document.querySelector('.v-name'), hero = document.querySelector('.hero');
  await document.fonts.load(getComputedStyle(el).fontWeight + ' 100px ' + getComputedStyle(el).fontFamily, 'CHERRY');
  const fit = () => {
    el.style.fontSize = '100px';
    const r = document.createRange(); let w = 0;
    const lines = getComputedStyle(el.firstElementChild).display === 'block' ? [...el.children] : [el];
    for (const l of lines) { r.selectNodeContents(l); w = Math.max(w, r.getBoundingClientRect().width); }
    el.style.fontSize = 100 * el.clientWidth / (w + parseFloat(getComputedStyle(el).letterSpacing) * -1) + 'px';
    hero.style.setProperty('--v-h', hero.clientHeight - el.offsetTop + 10 + 'px');
  };
  fit(); addEventListener('resize', fit);
  const layers = [...document.querySelectorAll('.v-layer')]; let i = 0;
  if (layers.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
    i = (i + 1) % layers[0].children.length;
    layers.forEach((l) => [...l.children].forEach((c, n) => c.toggleAttribute('data-on', n === i)));
  }, 5000);
})();
</script>`;

const keepIntro = ['example-2', 'example-4']; // these do not have the line in the hero, so it stays below the photo
for (const [id, v] of Object.entries(versions)) {
  write(id, base
    .replace(/<section class="hero">[\s\S]*?<\/section>/, () => `<section class="hero">${v.html}</section>`)
    .replace('</head>', () => `<link href="https://fonts.googleapis.com/css2?family=${v.fonts}&display=swap" rel="stylesheet">\n<style>${keepIntro.includes(id) ? '' : noIntro}${shared}${v.css}</style>\n</head>`)
    .replace('</body>', () => `${script}\n</body>`));
}

// ---------- Side by side ----------
// The serif version stays saved, at /versions/serif and as the git tag header-serif, but is not listed
const cards = [['sans', 'Large sans serif: photo in front of the name'], ['example-2', 'Example 2: name along the bottom'], ['example-3', '3a: title behind the photo, original fonts'], ['example-3b', '3b: layout of 3a, fonts of 4a and 4b'], ['example-4', '4a: project names'], ['example-4-intro', '4b: short intro']];
fs.writeFileSync(`${OUT}/index.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><title>Header versions</title><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex">
<style>body{margin:0;padding:24px;background:#fff;color:#111;font:16px/1.4 system-ui}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,560px),1fr));gap:30px 24px;max-width:1700px;margin:auto}h2{font-size:17px;font-weight:600;margin:0 0 10px}h2 a{font-weight:400;margin-left:10px;color:#0a58ca}.r{display:grid;grid-template-columns:3.243fr 1fr;gap:10px}.f{position:relative;overflow:hidden;background:#ddd}.d{aspect-ratio:1440/900}.p{aspect-ratio:375/760}iframe{border:0;position:absolute;left:0;top:0;transform-origin:0 0}</style>
<main>${cards.map(([id, t]) => `<section><h2>${t}<a href="/versions/${id}">Open full size</a></h2><div class="r"><div class="f d"><iframe title="${t}, desktop" src="/versions/${id}" data-w="1440" data-h="900"></iframe></div><div class="f p"><iframe title="${t}, phone" src="/versions/${id}" data-w="375" data-h="760"></iframe></div></div></section>`).join('\n')}</main>
<script>const fit=()=>document.querySelectorAll('iframe').forEach(f=>{f.width=f.dataset.w;f.height=f.dataset.h;f.style.transform='scale('+f.parentNode.clientWidth/f.dataset.w+')'});fit();addEventListener('resize',fit)</script></html>`);
console.log(`Built ${cards.length} header versions`);
