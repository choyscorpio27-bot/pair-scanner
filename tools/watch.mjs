// Looks at the live website and app like a visitor, once a day (.github/workflows/watch.yml).
// If something is broken it opens an issue, so GitHub emails Joy. When all is well again it closes the issue.
import { createHash } from 'node:crypto';
const S = (process.env.SITE || 'https://fxpairscanner.fxpairscanner-help.workers.dev').replace(/\/$/, ''), OWN = process.env.OWN || 'https://choyscorpio27-bot.github.io/pair-scanner/', bad = [], has = (c, m) => { if (!c) bad.push(m); };
const get = async (u, o = {}) => { for (let i = 0; ; i++) try { return await fetch(u, { ...o, signal: AbortSignal.timeout(2e4) }); } catch (e) { if (i > 1) { bad.push(`${u} does not answer`); return null; } await new Promise(r => setTimeout(r, 5e3)); } };
const pages = { '/': /Stop guessing\. Start scanning\./, '/app/': /id="top"/, '/privacy.html': /Privacy policy/, '/terms.html': /Terms and refunds/, '/thanks.html': /Thank you!/, '/test.html': /Help us test the app/, '/size.html': /Trade size calculator/ };
for (const [p, words] of Object.entries(pages)) {
  const r = await get(S + p); if (!r) continue; const t = await r.text(), csp = r.headers.get('content-security-policy') || '';
  has(r.status === 200 && words.test(t) && /<\/html>\s*$/.test(t), `${p} is broken (${r.status})`); has(/script-src 'self' 'sha256-/.test(csp) && r.headers.get('x-frame-options') === 'DENY' && r.headers.get('strict-transport-security'), `${p} has lost its security rules`);
  for (const m of t.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)) has(csp.includes(createHash('sha256').update(m[1]).digest('base64')), `${p}: the security rules block one of its own scripts`);
}
for (const f of ['/logo.js', '/screens/1-read.webp', '/sw.js', '/manifest.webmanifest', '/icons/icon-192.png', '/share.png', '/fonts/instrument-sans-latin-400-normal.woff2', '/.well-known/security.txt']) { const r = await get(S + f); if (r) { has(r.ok, `${f} is missing (${r.status})`); await r.arrayBuffer(); } }
{ const r = await get(S + '/how-it-works.mp4', { headers: { range: 'bytes=0-99' } }); if (r) { has(r.status === 206 && (await r.arrayBuffer()).byteLength === 100, 'the video does not play on iPhones'); } }
{ const r = await get(S + '/api/health'); let j = null; try { j = r && await r.json(); } catch { } has(j && j.ok, 'the signal counter does not answer'); }
{ const r = await get(S + '/api/count'); has(r && r.status === 405, 'the signal counter accepts strange requests'); }
{ const r = await get(S + '/status.json'); let j = null; try { j = r && await r.json(); } catch { } has(j && typeof j.pause === 'boolean', 'the pause switch does not answer'); has(!(j && j.pause), 'the clients\' app is PAUSED. If the problem is fixed, tell Claude to start it again'); }
{ const r = await get(S + '/news.json'); let j = null; try { j = r && await r.json(); } catch { } has(j && Date.now() - Date.parse(j.updated) < 5 * 864e5, 'the news was not updated for 5 days'); has(j && (j.events || []).some(e => Date.parse(e.t) > Date.now()), 'the news calendar has run out'); }
{ const r = await get(OWN); if (r) { const t = await r.text(); has(r.ok && /id="top"/.test(t) && /<\/html>\s*$/.test(t), "Joy's own app is broken"); } }
console.log(bad.length ? 'PROBLEMS:\n- ' + bad.join('\n- ') : 'OK: the live website and both apps look healthy');
const { GITHUB_TOKEN: K, GITHUB_REPOSITORY: R } = process.env;
if (K && R) { // tell Joy, once for each problem
  const gh = async (p, method = 'GET', body) => { const r = await fetch(`https://api.github.com/repos/${R}/${p}`, { method, headers: { authorization: `Bearer ${K}`, accept: 'application/vnd.github+json', 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); if (!r.ok) throw Error(`GitHub ${r.status}`); return r.json(); };
  const old = (await gh('issues?state=open&labels=website-check')).find(x => x.user.login === 'github-actions[bot]'), text = `@${R.split('/')[0]}\n\nThe daily check found a problem on the website or the app:\n\n- ${bad.join('\n- ')}\n\nOpen Claude and say: "The daily website check found a problem." Claude can see this page.`;
  if (bad.length && !old) await gh('issues', 'POST', { title: 'The website needs a fix', body: text, labels: ['website-check'] });
  else if (bad.length && old && old.body !== text) await gh('issues/' + old.number, 'PATCH', { body: text });
  else if (!bad.length && old) await gh('issues/' + old.number, 'PATCH', { state: 'closed' });
}
process.exit(bad.length ? 1 : 0);
