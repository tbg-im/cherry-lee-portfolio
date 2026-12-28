# Cherry Lee — portfolio

Static editorial portfolio. Content comes from cherryleedesign.com.

- `content.mjs` — all copy and project data
- `npm run images` — convert `source-images/` to WebP in `public/img`
- `npm run build` — generate the HTML in `public/`
- `npm run reel` — cut the showreel (`public/archive/video/reel.mp4`) with sharp + ffmpeg

`/` is the magazine homepage. The site no longer has a reel page; the script and `public/archive/video/reel.mp4` are kept in case it returns. Vercel serves `public/` as-is.

## Archive

Projects marked `archived: true` in `content.mjs` leave the public pages and move, images included, to `/archive`. Nothing links to it and search engines are told to skip it, but anyone with the address can open it. Run `npm run images` and `npm run build` after archiving a project or bringing one back. `npm run preview` serves the site locally.
