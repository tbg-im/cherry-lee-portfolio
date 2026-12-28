# Cherry Lee — portfolio

Static editorial portfolio. Content comes from cherryleedesign.com.

- `content.mjs` — all copy and project data
- `npm run images` — convert `source-images/` to WebP in `public/img`
- `npm run build` — generate the HTML in `public/`
- `npm run reel` — cut the showreel (`public/video/reel.mp4`) with sharp + ffmpeg

`/` is the magazine homepage. The site no longer has a reel page; the script and `public/video/reel.mp4` are kept in case it returns. Vercel serves `public/` as-is.
