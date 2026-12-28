// Converts the downloaded source images into web-sized WebP files in public/img
// (public/archive/img for archived projects)
// and writes public/img/meta.json with their dimensions.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { imgDir } from './content.mjs';

const SRC = process.argv[2] || path.resolve('source-images');
const OUT = path.resolve('public/img');
const DIRS = ['img', 'archive/img'].map((d) => path.resolve('public', d));
DIRS.forEach((d) => fs.mkdirSync(d, { recursive: true }));

const meta = {};
for (const file of fs.readdirSync(SRC).sort()) {
  const name = file.replace(/\.[^.]+$/, '');
  const input = path.join(SRC, file);
  const isGif = file.endsWith('.gif');
  const img = sharp(input, { animated: isGif });
  const m = await img.metadata();
  const height = m.pageHeight || m.height;
  meta[name] = { w: m.width, h: height, ar: +(m.width / height).toFixed(4) };
  for (const [suffix, width] of [['', 2000], ['-sm', 1000]]) {
    const out = path.resolve('public', imgDir(name), `${name}${suffix}.webp`);
    // Move the image if its project was archived or brought back
    const other = DIRS.map((d) => path.join(d, path.basename(out))).find((f) => f !== out && fs.existsSync(f));
    if (other) { if (fs.existsSync(out)) fs.unlinkSync(other); else fs.renameSync(other, out); }
    if (fs.existsSync(out)) continue;
    await sharp(input, { animated: isGif })
      .resize({ width: isGif ? Math.min(width, 1200) : width, withoutEnlargement: true })
      .webp({ quality: isGif ? 70 : 82, effort: 4 })
      .toFile(out);
  }
  console.log(name, meta[name].w, meta[name].h);
}
fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta, null, 1));
