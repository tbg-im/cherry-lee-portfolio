// Cuts the showreel from Cherry's project images.
// 1) sharp composes each scene as a 3840x2160 still (full-bleed, multi-up, title cards)
// 2) ffmpeg adds a slow push/pull to each scene, joins them on a beat grid with cuts and
//    transitions, lays film grain over the top, and muxes the soundtrack from audio.mjs.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import ffmpeg from 'ffmpeg-static';
import { renderAudio } from './audio.mjs';

const SRC = path.resolve('source-images');
const TMP = path.resolve('.reel');
const OUT = path.resolve('public/archive/video');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const W = 3840, H = 2160, FPS = 30;
const PAPER = '#fbf9f1', INK = '#000000', ACCENT = '#c8783e';
// ffmpeg filter arguments are fragile with spaces in paths, so copy the fonts to a temp dir.
const FONTS = fs.mkdtempSync(path.join(os.tmpdir(), 'reelfonts-'));
for (const f of fs.readdirSync('fonts')) fs.copyFileSync(path.join('fonts', f), path.join(FONTS, f));
const SERIF = path.join(FONTS, 'AlegreyaSans-Medium.ttf');
const ITALIC = path.join(FONTS, 'Geist.ttf');
const SANS = path.join(FONTS, 'Geist.ttf');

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
function draw(str, { fontfile, px, color, x, y, alpha }) {
  const f = path.join(FONTS, `t${textId++}.txt`);
  fs.writeFileSync(f, str);
  return `drawtext=fontfile='${fontfile}':textfile='${f}':fontsize=${px}:fontcolor=${hex(color)}:x='${x}':y='${y}'${alpha ? `:alpha='${alpha}'` : ''}`;
}
const track = (s) => s.toUpperCase();

async function card({ num, title, sub, year, dark = false }) {
  const bg = dark ? '#5b7680' : PAPER, fg = dark ? '#ffffff' : INK;
  const M = 170;
  const rule = (y) => ({ input: { create: { width: W - M * 2, height: 2, channels: 3, background: dark ? '#4d646d' : '#e7e3d7' } }, left: M, top: y });
  const png = await sharp({ create: { width: W, height: H, channels: 3, background: bg } }).composite([rule(280), rule(H - 280)]).png().toBuffer();
  const m = M / 2;
  const label = (str, color, x, y) => draw(track(str), { fontfile: SANS, px: 17, color, x, y });
  title = title.toUpperCase();
  const px = Math.round(Math.min(150, (1920 - m * 2 - 200) / (0.62 * title.length)));
  const texts = [
    label(num, dark ? '#ffffff' : ACCENT, m, 100),
    label(year, fg, `w-text_w-${m}`, 100),
    label('Cherry Lee', fg, m, 962),
    label('Art Director — Vancouver', fg, `w-text_w-${m}`, 962),
    draw(title, { fontfile: SERIF, px, color: fg, x: '(w-text_w)/2', y: `(h-text_h)/2-${sub ? 20 : 0}+44*pow(max(0,1-t/0.5),3)`, alpha: 'min(1,t/0.3)' }),
  ];
  if (sub) texts.push(draw(sub, { fontfile: ITALIC, px: 28, color: dark ? '#c3ced2' : '#8c8c8a', x: '(w-text_w)/2', y: `h/2+${Math.round(px * 0.5)}`, alpha: 'clip((t-0.25)/0.3,0,1)' }));
  return { png, texts };
}

// ---------- Edit decision list ----------
// Everything sits on a beat grid (16 frames = one beat at 112.5 bpm) so cuts land on the music.
const B = 16;
const scenes = [];
const CARD_IN = ['smoothup', 'horzclose', 'smoothleft', 'vertclose', 'smoothdown', 'circleclose', 'smoothright', 'horzclose'];
const FIRST_IN = ['circleopen', 'wipeleft', 'horzopen', 'slideup', 'radial', 'vertopen', 'wipedown', 'diagtl'];
const MID_IN = ['slideleft', 'slideup', 'slideright', 'slidedown'];
let proj = -1, inProj = 0, mid = 0;
// beats: length in beats. move: in | out | still. Scenes of half a beat are flash cuts.
function add(make, beats, move = 'in') {
  const flash = beats < 1;
  let trans = null;
  if (!flash && proj >= 0) {
    if (inProj === 0) trans = { name: FIRST_IN[proj % FIRST_IN.length], n: 10 };
    else if (inProj % 2 === 0) trans = { name: MID_IN[mid++ % MID_IN.length], n: 6 };
  }
  scenes.push({ make, frames: Math.round(beats * B), move, type: flash ? 'flash' : 'scene', trans });
  inProj++;
}
function title(num, t, sub, year, dark) {
  proj++; inProj = 0;
  scenes.push({ make: () => card({ num: `№ ${num}`, title: t, sub, year, dark }), frames: 2 * B, move: 'still', type: 'card', trans: { name: CARD_IN[proj % CARD_IN.length], n: 10 } });
}

scenes.push({ make: () => card({ num: 'Showreel', title: 'Cherry Lee', sub: 'Selected work', year: '2018 — 2023' }), frames: 4 * B, move: 'still', type: 'card', trans: null });

title('01', 'Monos', 'Sage Green', '2023');
add(() => full('monos-00'), 3, 'in');
add(() => multi(['monos-01', 'monos-03', 'monos-06'], PAPER), 2, 'out');
add(() => full('monos-07'), 2, 'in');
add(() => multi(['monos-10', 'monos-11', 'monos-12', 'monos-13'], PAPER, { margin: 150, gap: 70 }), 2, 'out');
add(() => multi(['monos-08', 'monos-09', 'monos-04'], PAPER), 2, 'in');

title('02', 'Vitruvi', 'Digital Design', '2020 — 2023', true);
add(() => full('vitruvi-00'), 3, 'in');
add(() => multi(['vitruvi-02', 'vitruvi-03', 'vitruvi-07'], PAPER), 2, 'out');
add(() => full('vitruvi-08'), 2, 'in');
add(() => multi(['vitruvi-04', 'vitruvi-05', 'vitruvi-11', 'vitruvi-12'], PAPER, { margin: 150, gap: 70 }), 2, 'out');
add(() => full('vitruvi-10'), 2, 'in');
add(() => multi(['vitruvi-13', 'vitruvi-06', 'vitruvi-14'], PAPER), 2, 'out');

title('03', 'Natural Habitat', 'Editorial Rebrand', '2021');
add(() => full('natural-habitat-00'), 3, 'in');
add(() => full('natural-habitat-01'), 2, 'out');
for (const n of ['08', '09', '10', '11']) add(() => full(`natural-habitat-${n}`), 0.5, 'still');
add(() => multi(['natural-habitat-03', 'natural-habitat-02', 'natural-habitat-06'], PAPER), 2, 'in');
add(() => multi(['natural-habitat-13', 'natural-habitat-14', 'natural-habitat-18'], '#3d4a28', { margin: 330, marginY: 580, gap: 90 }), 2, 'out');
add(() => full('natural-habitat-19'), 2, 'in');

title('04', 'Modern Classics', 'Theatre Posters', '2018', true);
add(() => full('modern-classics-00'), 3, 'in');
add(() => full('modern-classics-01'), 2, 'out');

title('05', 'Music Poster Series', 'The Way You Look Tonight', '2018');
add(() => full('music-poster-series-00'), 2, 'in');
add(() => full('music-poster-series-01'), 2, 'out');

title('06', 'T.C.K Convenient', 'Thesis Project', '2020', true);
add(() => full('tck-convenient-grad-project-01'), 2, 'in');
add(() => full('tck-convenient-grad-project-02'), 2, 'out');
add(() => full('tck-convenient-grad-project-03'), 1, 'in');
add(() => full('tck-convenient-grad-project-04'), 1, 'in');

title('07', 'Alcoholic Type', 'Pop-Up Type Museum', '2019');
add(() => full('alcoholic-type-01'), 2, 'in');
add(() => contain('alcoholic-type-00', '#17120f', 110), 2, 'out');
for (const n of ['02', '03', '04', '05']) add(() => full(`alcoholic-type-${n}`), 0.5, 'still');

title('08', 'Lyric & Rhythm', 'Satellite of Love', '2018', true);
add(() => full('lyric-posters-01'), 2, 'in');
add(() => full('lyric-posters-02'), 2, 'out');
add(() => multi(['lyric-posters-04', 'lyric-posters-03'], '#0f0c1c', { margin: 630, marginY: 440, gap: 180 }), 2, 'in');

scenes.push({ make: () => card({ num: 'Let’s work together', title: 'Cherry Lee', sub: 'Art Director — Vancouver, Canada', year: 'cherryleedesign.com' }), frames: 6 * B, move: 'still', type: 'card', trans: { name: 'fadewhite', n: 12 } });

// ---------- Render ----------
if (process.env.REEL_TEST) scenes.splice(0, scenes.length, ...[scenes[0], scenes.find((x, i) => i > 30 && x.type === 'card'), scenes.at(-1)].map((x) => ({ ...x, frames: 2, trans: null })));
let total = 0;
for (const s of scenes) { s.start = total; total += s.frames; }
const timeline = { fps: FPS, beat: B, total, events: scenes.map((s) => ({ f: s.start, n: s.frames, type: s.type, trans: s.trans?.name || null })) };
fs.writeFileSync(path.join(TMP, 'timeline.json'), JSON.stringify(timeline));
// Chapter start times for the reel page's player.
if (!process.env.REEL_TEST) fs.writeFileSync(path.join(OUT, 'reel.json'), JSON.stringify({ duration: total / FPS, chapters: scenes.filter((x) => x.type === 'card').slice(1, -1).map((x) => +(x.start / FPS).toFixed(3)) }));
const wav = path.join(TMP, 'reel.wav');
renderAudio(timeline, wav);

const inputs = [];
for (let i = 0; i < scenes.length; i++) {
  const s = scenes[i];
  const png = path.join(TMP, `s${String(i).padStart(2, '0')}.png`);
  const mp4 = path.join(TMP, `s${String(i).padStart(2, '0')}.mp4`);
  const made = await s.make();
  const texts = made.texts ? ',' + made.texts.join(',') : '';
  fs.writeFileSync(png, made.png || made);
  // A scene that is transitioned out of runs a little longer, so the overlap never eats the grid.
  const N = s.frames + (scenes[i + 1]?.trans?.n || 0);
  const amt = 0.05;
  const z = s.move === 'in' ? `1+${amt}*on/${N}` : `${1 + amt}-${amt}*on/${N}`;
  const vf = s.move === 'still'
    ? `scale=1920:1080:flags=lanczos${texts},fps=${FPS},format=yuv420p`
    : `scale=5760:3240:flags=lanczos,zoompan=z='${z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${N}:s=1920x1080:fps=${FPS},format=yuv420p`;
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-loop', '1', '-framerate', String(FPS), '-i', png, '-vf', vf, '-frames:v', String(N), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-r', String(FPS), mp4]);
  inputs.push('-i', mp4);
  process.stdout.write(`scene ${i + 1}/${scenes.length}\r`);
}
// Hard cuts are concatenated into runs; runs are joined with xfade transitions.
const runs = [];
scenes.forEach((s, i) => { if (i === 0 || s.trans) runs.push({ ids: [], s }); runs.at(-1).ids.push(i); });
const norm = `fps=${FPS},settb=AVTB,format=yuv420p`;
const graph = runs.map((r, k) => (r.ids.length === 1 ? `[${r.ids[0]}:v]${norm}[r${k}]` : `${r.ids.map((i) => `[${i}:v]`).join('')}concat=n=${r.ids.length}:v=1:a=0,${norm}[r${k}]`));
let prev = 'r0';
for (let k = 1; k < runs.length; k++) {
  const { name, n } = runs[k].s.trans;
  graph.push(`[${prev}][r${k}]xfade=transition=${name}:duration=${(n / FPS).toFixed(5)}:offset=${(runs[k].s.start / FPS).toFixed(5)}[x${k}]`);
  prev = `x${k}`;
}
graph.push(`[${prev}]noise=alls=4:allf=t,format=yuv420p[v]`);
fs.writeFileSync(path.join(TMP, 'graph.txt'), graph.join(';\n'));
execFileSync(ffmpeg, ['-y', '-loglevel', 'error', ...inputs, '-i', wav, '-filter_complex_script', path.join(TMP, 'graph.txt'), '-map', '[v]', '-map', `${scenes.length}:a`,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-maxrate', '3200k', '-bufsize', '6400k', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-t', String(total / FPS), path.join(OUT, 'reel.mp4')]);
// Poster: first full-bleed image of the reel
await sharp(await full('monos-00')).resize(1920, 1080).jpeg({ quality: 82 }).toFile(path.join(OUT, 'reel-poster.jpg'));
console.log(`\nreel: ${scenes.length} scenes, ${(total / FPS).toFixed(1)}s, ${(fs.statSync(path.join(OUT, 'reel.mp4')).size / 1e6).toFixed(1)} MB`);
