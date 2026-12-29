// Colour options for the About page, using the red of the name on cherryleedesign.com.
// Compare at http://localhost:4173/versions/about. Run after `node build.mjs`. Never deployed (.gitignore).
import fs from 'node:fs';

const OUT = 'public/versions';
const red = '#d64105', cream = '#fffbe8';
fs.mkdirSync(OUT, { recursive: true });
const page = fs.readFileSync('public/about.html', 'utf8');

const name = `.about .hero__word { color: ${red}; }`;
const links = `.about__copy a, .about .hero__foot a { color: ${red}; }`;
const ground = (ink) => `html, body { background: ${red}; color: ${ink}; }
.foot, .foot nav { color: ${ink}; } .foot { border-color: color-mix(in srgb, ${ink} 35%, transparent); }`;

const versions = [
  ['1', 'Red name', name],
  ['2', 'Red name and red links', name + links],
  ['3', 'Black name, red links', links],
  ['4', 'All text in red', `.about { color: ${red}; } .foot, .foot nav { color: ${red}; }`],
  ['5', 'Red background, cream text', ground(cream)],
  ['6', 'Red background, black name, cream text', `${ground(cream)}\n.about .hero__word { color: #000; }`],
];
for (const [id, , css] of versions) {
  fs.writeFileSync(`${OUT}/about-${id}.html`, page.replace('</head>', () => `<meta name="robots" content="noindex">\n<style>${css}</style>\n</head>`));
}

fs.writeFileSync(`${OUT}/about.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><title>About colour options</title><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex">
<style>body{margin:0;padding:24px;background:#e9e9e9;color:#111;font:16px/1.4 system-ui}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,500px),1fr));gap:30px 24px;max-width:1900px;margin:auto}h2{font-size:17px;font-weight:600;margin:0 0 10px}h2 a{font-weight:400;margin-left:10px;color:#0a58ca}.r{display:flex;gap:10px;align-items:flex-start}.f{overflow:hidden;position:relative}.d{flex:1440 1 0;aspect-ratio:1440/900}.p{flex:416 1 0;aspect-ratio:375/812}iframe{border:0;position:absolute;left:0;top:0;transform-origin:0 0}</style>
<main>${versions.map(([id, t]) => `<section><h2>${id}. ${t}<a href="/versions/about-${id}">Open full size</a></h2><div class="r"><div class="f d"><iframe title="${t}, desktop" src="/versions/about-${id}" data-w="1440" data-h="900"></iframe></div><div class="f p"><iframe title="${t}, phone" src="/versions/about-${id}" data-w="375" data-h="812"></iframe></div></div></section>`).join('\n')}</main>
<script>const fit=()=>document.querySelectorAll('iframe').forEach(f=>{f.width=f.dataset.w;f.height=f.dataset.h;f.style.transform='scale('+f.parentNode.clientWidth/f.dataset.w+')'});fit();addEventListener('resize',fit)</script></html>`);
console.log(`Built ${versions.length} About colour options`);
