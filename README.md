# Cherry Lee — portfolio

Static editorial portfolio. Content comes from cherryleedesign.com.

- `content.mjs` — all copy and project data
- `npm run images` — convert `source-images/` to WebP in `public/img`
- `npm run build` — generate the HTML in `public/`
- `npm run reel` — cut the showreel (`public/archive/video/reel.mp4`) with sharp + ffmpeg

## Homepage header

The live header is version 3b. The other designs (large sans serif, example 2, 3a, 3c, 4a, 4b and the original serif) are kept in `versions/`: run `node versions/build.mjs`, then `npm run preview` and open http://localhost:4173/versions. They are never deployed. They start from the git tags `header-serif` and `header-sans`.

`/` is the magazine homepage. The site no longer has a reel page; the script and `public/archive/video/reel.mp4` are kept in case it returns. Vercel serves `public/` as-is.

## Archive

Projects marked `archived: true` in `content.mjs` leave the public pages and move, images included, to `/archive`. Nothing links to it and search engines are told to skip it, but anyone with the address can open it. Run `npm run images` and `npm run build` after archiving a project or bringing one back. `npm run preview` serves the site locally.
