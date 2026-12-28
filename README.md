# Cherry Lee — portfolio

Static editorial portfolio. Content comes from cherryleedesign.com.

- `content.mjs` — all copy and project data
- `npm run images` — convert `source-images/` to WebP in `public/img`
- `npm run build` — generate the HTML in `public/`
- `npm run reel` — cut the showreel (`public/archive/video/reel.mp4`) with sharp + ffmpeg

`/` is the magazine homepage. The site no longer has a reel page; the script and `public/archive/video/reel.mp4` are kept in case it returns. Vercel serves `public/` as-is.

## Private archive

Projects marked `archived: true` in `content.mjs` leave the public site and move, images included, to `/archive`. `middleware.js` asks for the password, set as `ARCHIVE_PASSWORD` in Vercel's environment variables (12 characters or more; redeploy after changing it). Run `npm run images` and `npm run build` after archiving a project or bringing one back. `npm run preview` serves the site locally with the same gate, using the password in `.env.example`.
