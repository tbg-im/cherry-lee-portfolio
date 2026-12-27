// Cuts the showreel from Cherry's project images.
// 1) sharp composes each scene as a 3840x2160 still (full-bleed, multi-up, title cards)
// 2) ffmpeg adds a slow push/pull to each scene and concatenates them with hard cuts.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import ffmpeg from 'ffmpeg-static';

const SRC = path.resolve('source-images');
const TMP = path.resolve('.reel');
const OUT = path.resolve('public/video');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const W = 3840, H = 2160, FPS = 30;
const PAPER = '#f3efe7', INK = '#191714', ACCENT = '#a4261f';
// ffmpeg filter arguments are fragile with spaces in paths, so copy the fonts to a temp dir.
const FONTS = fs.mkdtempSync(path.join(os.tmpdir(), 'reelfonts-'));
for (const f of fs.readdirSync('fonts')) fs.copyFileSync(path.join('fonts', f), path.join(FONTS, f));
const SERIF = path.join(FONTS, 'InstrumentSerif-Regular.ttf');
const ITALIC = path.join(FONTS, 'InstrumentSerif-Italic.ttf');
const SANS = path.join(FONTS, 'Inter.ttf');

const file = (name) => {
  const f = fs.readdirSync(SRC).find((x) => x.startsWith(name + '.'));
  if (!f) throw new Error('missing ' + name);
  return path.join(SRC, f);
};
const esc = (s) => s.replace(/&/g, '&amp;');

async function full(name, position = 'centre') {
  return sharp(file(name)).resize(W, H, { fit: 'cover', position }).png().toBuffer();
}

async function multi(names, bg = PAPER, { margin = 200, marginY = margin, gap = 90 } = {}) {
  const n = names.length;
  const cellW = Math.floor((W - margin * 2 - gap * (n - 1)) / n);
  const cellH = H - marginY * 2;
  const comps = [];
  for (let i = 0; i < n; i++) {
    const input = await sharp(file(names[i])).resize(cellW, cellH, { fit: 'cover' }).png().toBuffer();
    comps.push({ input, left: margin + i * (cellW + gap), top: marginY });
  }
  return sharp({ create: { width: W, height: H, channels: 3, background: bg } }).composite(comps).png().toBuffer();
}

async function contain(name, bg = PAPER, margin = 170) {
  const input = await sharp(file(name)).resize(W - margin * 2, H - margin * 2, { fit: 'inside' }).png().toBuffer();
  return sharp({ create: { width: W, height: H, channels: 3, background: bg } }).composite([{ input, gravity: 'centre' }]).png().toBuffer();
}

// Title cards: sharp draws the paper and rules, ffmpeg sets the type (output is 1920x1080).
let textId = 0;
const hex = (c) => '0x' + c.slice(1);
function draw(str, { fontfile, px, color, x, y }) {
  const f = path.join(FONTS, `t${textId++}.txt`);
  fs.writeFileSync(f, str);
  return `drawtext=fontfile='${fontfile}':textfile='${f}':fontsize=${px}:fontcolor=${hex(color)}:x=${x}:y=${y}`;
}
const track = (s) => s.toUpperCase().split('').join('\u200a\u200a');

async function card({ num, title, sub, year, dark = false }) {
  const bg = dark ? INK : PAPER, fg = dark ? PAPER : INK;
  const M = 170;
  const rule = (y) => ({ input: { create: { width: W - M * 2, height: 3, channels: 3, background: fg } }, left: M, top: y });
  const png = await sharp({ create: { width: W, height: H, channels: 3, background: bg } }).composite([rule(280), rule(H - 280)]).png().toBuffer();
  const m = M / 2;
  const label = (str, color, x, y) => draw(track(str), { fontfile: SANS, px: 21, color, x, y });
  const px = Math.round(Math.min(330, (1920 - m * 2 - 80) / (0.4 * title.length)));
  const texts = [
    label(num, dark ? '#e7a8a1' : ACCENT, m, 100),
    label(year, fg, `w-text_w-${m}`, 100),
    label('Cherry Lee', fg, m, 962),
    label('Graphic Designer — Vancouver', fg, `w-text_w-${m}`, 962),
    draw(title, { fontfile: SERIF, px, color: fg, x: '(w-text_w)/2', y: `(h-text_h)/2-${sub ? 55 : 10}` }),
  ];
  if (sub) texts.push(draw(sub, { fontfile: ITALIC, px: 72, color: dark ? '#b9b2a6' : '#7b756b', x: '(w-text_w)/2', y: `h/2+${Math.round(px * 0.36)}` }));
  return { png, texts };
}

// ---------- Edit decision list ----------
const B = 30;      // one beat = 1s
const scenes = [];
const add = (make, frames, move = 'in') => scenes.push({ make, frames, move });
const title = (num, t, sub, year, dark) => add(() => card({ num: `№ ${num}`, title: t, sub, year, dark }), 34, 'still');

add(() => card({ num: 'Showreel', title: 'Cherry Lee', sub: 'Selected work', year: '2018 — 2023' }), 66, 'still');

title('01', 'Monos', 'Sage Green', '2023');
add(() => full('monos-00'), 40, 'in');
add(() => multi(['monos-01', 'monos-03', 'monos-06'], '#e9e6df'), 34, 'out');
add(() => full('monos-07'), 30, 'in');
add(() => multi(['monos-10', 'monos-11', 'monos-12', 'monos-13'], '#e9e6df', { margin: 150, gap: 70 }), 34, 'out');
add(() => multi(['monos-08', 'monos-09', 'monos-04'], '#e9e6df'), 30, 'in');

title('02', 'Vitruvi', 'Digital Design', '2020 — 2023', true);
add(() => full('vitruvi-00'), 38, 'in');
add(() => multi(['vitruvi-02', 'vitruvi-03', 'vitruvi-07'], '#e8e2d6'), 34, 'out');
add(() => full('vitruvi-08'), 28, 'in');
add(() => multi(['vitruvi-04', 'vitruvi-05', 'vitruvi-11', 'vitruvi-12'], '#e8e2d6', { margin: 150, gap: 70 }), 34, 'out');
add(() => full('vitruvi-10'), 28, 'in');
add(() => multi(['vitruvi-13', 'vitruvi-06', 'vitruvi-14'], '#e8e2d6'), 30, 'out');

title('03', 'Natural Habitat', 'Editorial Rebrand', '2021');
add(() => full('natural-habitat-00'), 38, 'in');
add(() => full('natural-habitat-01'), 24, 'out');
for (const n of ['08', '09', '10', '11', '12']) add(() => full(`natural-habitat-${n}`), 11, 'still');
add(() => multi(['natural-habitat-03', 'natural-habitat-02', 'natural-habitat-06'], '#d9d5c9'), 32, 'in');
add(() => multi(['natural-habitat-13', 'natural-habitat-14', 'natural-habitat-18'], '#3d4a28', { margin: 330, marginY: 580, gap: 90 }), 32, 'out');
add(() => full('natural-habitat-19'), 26, 'in');

title('04', 'Modern Classics', 'Theatre Posters', '2018', true);
add(() => full('modern-classics-00'), 36, 'in');
add(() => full('modern-classics-01'), 30, 'out');

title('05', 'Music Poster Series', 'The Way You Look Tonight', '2018');
add(() => full('music-poster-series-00'), 30, 'in');
add(() => full('music-poster-series-01'), 30, 'out');

title('06', 'T.C.K Convenient', 'Thesis Project', '2020', true);
add(() => full('tck-convenient-grad-project-01'), 26, 'in');
add(() => full('tck-convenient-grad-project-02'), 32, 'out');
add(() => full('tck-convenient-grad-project-03'), 22, 'in');
add(() => full('tck-convenient-grad-project-04'), 22, 'in');

title('07', 'Alcoholic Type', 'Pop-Up Type Museum', '2019');
add(() => full('alcoholic-type-01'), 32, 'in');
add(() => contain('alcoholic-type-00', '#17120f', 110), 30, 'out');
for (const n of ['02', '03', '04', '05']) add(() => full(`alcoholic-type-${n}`), 11, 'still');

title('08', 'Lyric & Rhythm', 'Satellite of Love', '2018', true);
add(() => full('lyric-posters-01'), 28, 'in');
add(() => full('lyric-posters-02'), 28, 'out');
add(() => multi(['lyric-posters-04', 'lyric-posters-03'], '#0f0c1c', { margin: 630, marginY: 440, gap: 180 }), 30, 'in');

add(() => card({ num: 'Let’s work together', title: 'Cherry Lee', sub: 'Graphic Designer — Vancouver, Canada', year: 'cherryleedesign.com' }), 80, 'still');

// ---------- Render ----------
if (process.env.REEL_TEST) scenes.splice(0, scenes.length, ...[scenes[0], scenes.find((x, i) => i > 30 && x.move === 'still' && x.frames === 34), scenes.at(-1)].map((x) => ({ ...x, frames: 2 })));
const list = [];
let total = 0;
for (let i = 0; i < scenes.length; i++) {
  const s = scenes[i];
  const png = path.join(TMP, `s${String(i).padStart(2, '0')}.png`);
  const mp4 = path.join(TMP, `s${String(i).padStart(2, '0')}.mp4`);
  const made = await s.make();
  const texts = made.texts ? ',' + made.texts.join(',') : '';
  fs.writeFileSync(png, made.png || made);
  const N = s.frames;
  const amt = 0.045;
  const z = s.move === 'in' ? `1+${amt}*on/${N}` : `${1 + amt}-${amt}*on/${N}`;
  const vf = s.move === 'still'
    ? `scale=1920:1080:flags=lanczos${texts},fps=${FPS},format=yuv420p`
    : `scale=5760:3240:flags=lanczos,zoompan=z='${z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${N}:s=1920x1080:fps=${FPS},format=yuv420p`;
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-loop', '1', '-framerate', String(FPS), '-i', png, '-vf', vf, '-frames:v', String(N), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-r', String(FPS), mp4]);
  list.push(`file '${mp4.replace(/'/g, "'\\''")}'`);
  total += N;
  process.stdout.write(`scene ${i + 1}/${scenes.length}\r`);
}
fs.writeFileSync(path.join(TMP, 'list.txt'), list.join('\n'));
execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(TMP, 'list.txt'),
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', '-an', path.join(OUT, 'reel.mp4')]);
// Poster: first full-bleed image of the reel
await sharp(await full('monos-00')).resize(1920, 1080).jpeg({ quality: 82 }).toFile(path.join(OUT, 'reel-poster.jpg'));
console.log(`\nreel: ${scenes.length} scenes, ${(total / FPS).toFixed(1)}s, ${(fs.statSync(path.join(OUT, 'reel.mp4')).size / 1e6).toFixed(1)} MB`);
