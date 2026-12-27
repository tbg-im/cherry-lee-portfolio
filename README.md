# Cherry Lee — portfolio

Static editorial portfolio. Content comes from cherryleedesign.com.

- `content.mjs` — all copy and project data
- `npm run images` — convert `source-images/` to WebP in `public/img`
- `npm run build` — generate the HTML in `public/`
- `npm run reel` — cut the showreel (`public/video/reel.mp4`) with sharp + ffmpeg

`/` is the magazine homepage, `/reel` the alternate homepage with the showreel. Vercel serves `public/` as-is.
