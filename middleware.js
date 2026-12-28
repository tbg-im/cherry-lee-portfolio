// Password gate for /archive. Vercel runs this before serving any matching page or file.
// The password is the ARCHIVE_PASSWORD environment variable in Vercel (at least 12 characters).
// Without one, the archive stays locked for everybody.
import { createHmac, timingSafeEqual } from 'node:crypto';

export const config = { runtime: 'nodejs', matcher: ['/archive', '/archive/:path*'] };

const COOKIE = 'archive';
const DAYS = 30;

const sign = (value, key) => createHmac('sha256', key).update(value).digest('hex');
const same = (a, b) => {
  const [x, y] = [a, b].map((v) => createHmac('sha256', 'compare').update(String(v)).digest());
  return timingSafeEqual(x, y);
};
const cookie = (value, seconds) => `${COOKIE}=${value}; Path=/archive; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Lax`;

function unlocked(request, password) {
  const found = (request.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
  const [expires, signature] = (found || '').slice(COOKIE.length + 1).split('.');
  return Boolean(signature) && Number(expires) > Date.now() && same(signature, sign(expires, password));
}

function gate(status, message = '') {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Private archive — Cherry Lee</title>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=EB+Garamond:ital@0;1&family=Geist:wght@300;400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
</head>
<body class="gate">
<header class="top"><a class="top__home" href="/">Cherry Lee</a><nav aria-label="Main"><a href="/work">Work</a><a href="/about">About</a></nav></header>
<main>
  <h1 class="display">Private archive</h1>
  <form method="post">
    <label for="password">Password</label>
    <input id="password" name="password" type="password" autocomplete="current-password" required autofocus${message ? ' aria-describedby="message"' : ''}>
    <button class="btn" type="submit">Open archive</button>
    ${message ? `<p id="message" role="alert">${message}</p>` : ''}
  </form>
</main>
</body>
</html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' } });
}

const redirect = (location, setCookie) => new Response(null, { status: 303, headers: { Location: location, 'Set-Cookie': setCookie, 'Cache-Control': 'private, no-store' } });

export default async function middleware(request) {
  const password = process.env.ARCHIVE_PASSWORD || '';
  const { pathname } = new URL(request.url);
  if (password.length < 12) return gate(503, 'The archive has no password set up yet.');
  if (pathname === '/archive/lock') return redirect('/archive', cookie('', 0));

  if (request.method === 'POST') {
    const form = await request.formData().catch(() => null);
    if (!form || !same(form.get('password') || '', password)) {
      await new Promise((done) => setTimeout(done, 800)); // slows down guessing
      return gate(401, 'That password isn’t right. Please try again.');
    }
    const expires = String(Date.now() + DAYS * 864e5);
    return redirect('/archive', cookie(`${expires}.${sign(expires, password)}`, DAYS * 86400));
  }

  if (!unlocked(request, password)) return gate(401);
  return new Response(null, { headers: { 'x-middleware-next': '1' } }); // carry on to the page
}
