// Writes free/_headers: the security rules that Cloudflare sends with every page.
// Only scripts that are in our files right now may run. Anything added by someone else is blocked by the browser.
// Run it after every change to a page in free/. tools/host.sh runs it again before each update.
import { readFileSync as read, writeFileSync as write, readdirSync as list } from 'node:fs';
import { createHash } from 'node:crypto';
const pages = [...list('free').filter(f => f.endsWith('.html')).map(f => 'free/' + f), 'free/app/index.html'], sums = new Set();
for (const p of pages) {
  const t = read(p, 'utf8'); if (/ on[a-z]+="/i.test(t.replace(/<script[\s\S]*?<\/script>/g, '')) || /href="javascript:/i.test(t)) throw Error(p + ': a script inside a tag. The rules would block it');
  for (const m of t.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)) sums.add(`'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
}
const csp = ["default-src 'none'", `script-src 'self' ${[...sums].join(' ')}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "font-src 'self'", "media-src 'self'", "manifest-src 'self'", "worker-src 'self'", "connect-src 'self' https://api.twelvedata.com", "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'", 'upgrade-insecure-requests'].join('; ');
if (csp.length > 1900) throw Error('The rules are too long for one line: ' + csp.length);
write('free/_headers', `/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Cross-Origin-Opener-Policy: same-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), midi=(), display-capture=()
`);
console.log(`OK: security rules for ${pages.length} pages, ${sums.size} scripts, ${csp.length} letters`);
