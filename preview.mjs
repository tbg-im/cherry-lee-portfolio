// Local preview of public/ on http://localhost:4173, running the same password gate as the live site.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import middleware from './middleware.js';

const ROOT = path.resolve('public');
const PORT = 4173;
process.env.ARCHIVE_PASSWORD ||= /^ARCHIVE_PASSWORD=(.*)$/m.exec(fs.readFileSync('.env.example', 'utf8'))[1].trim();
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const pathname = path.posix.normalize(decodeURIComponent(url.pathname));
    if (/^\/archive(\/|$)/i.test(pathname)) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const body = req.method === 'POST' ? Buffer.concat(chunks) : undefined;
      const answer = await middleware(new Request(new URL(pathname, url), { method: req.method, headers: req.headers, body }));
      if (!answer.headers.has('x-middleware-next')) {
        res.writeHead(answer.status, Object.fromEntries(answer.headers));
        return res.end(Buffer.from(await answer.arrayBuffer()));
      }
    }
    const base = path.join(ROOT, pathname);
    const file = [base, `${base.replace(/\/$/, '')}.html`, path.join(base, 'index.html')].find((f) => f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile());
    if (!file) { res.writeHead(404); return res.end('Not found'); }
    const { size } = fs.statSync(file);
    const headers = { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    const start = range ? Number(range[1]) : 0;
    const end = range && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (range) headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    res.writeHead(range ? 206 : 200, { ...headers, 'Content-Length': end - start + 1 });
    fs.createReadStream(file, { start, end }).pipe(res);
  } catch {
    if (!res.headersSent) res.writeHead(400);
    res.end();
  }
}).listen(PORT, 'localhost', () => console.log(`Preview on http://localhost:${PORT}`));
