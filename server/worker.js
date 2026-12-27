// The small server behind the free app. It remembers opened signals and used codes, so clearing a browser changes nothing.
// It gets a one-way fingerprint of the user's price key, never the key. It keeps no names, no IP addresses and no trades.
import { DurableObject } from 'cloudflare:workers';
const FREE = 10, YEARS2 = 730 * 864e5, DAY = 864e5;
const PUBK = 'BDFDAm-ZVxPug_gjNDF_HdW01u0sl5yTpz5gsl65Hb2GObFAVrNQvMJkNG6QhO2QIPzRvRrWkEBzD1CwL0qvtkk'; // checks a code. It cannot make one
const say = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'", 'strict-transport-security': 'max-age=31536000' } });
const hex = b => [...new Uint8Array(b)].map(v => v.toString(16).padStart(2, '0')).join(''), ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const b64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

// iPhones play a video only when the server can send it in parts
export async function part(q, env) {
  const r = await env.ASSETS.fetch(new Request(q.url)), m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.get('range') || ''), h = new Headers(r.headers); h.set('accept-ranges', 'bytes');
  if (!r.ok) return r; if (!m || (!m[1] && !m[2])) return new Response(q.method === 'HEAD' ? null : r.body, { status: 200, headers: h });
  const all = await r.arrayBuffer(), n = all.byteLength, a = m[1] ? +m[1] : Math.max(0, n - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (a > b) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${n}` } });
  h.set('content-range', `bytes ${a}-${b}/${n}`); h.set('content-length', b - a + 1); h.delete('etag');
  return new Response(q.method === 'HEAD' ? null : all.slice(a, b + 1), { status: 206, headers: h });
}

export default {
  async fetch(q, env) {
    const u = new URL(q.url);
    if (u.pathname === '/api/health') return say(await env.BOOK.getByName('all').health()); // is the storage working?
    if (u.pathname === '/how-it-works.mp4') return part(q, env);
    if (u.pathname !== '/api/count') return u.pathname.startsWith('/api/') ? say({ no: 'Not here.' }, 404) : env.ASSETS.fetch(q);
    if (q.method !== 'POST') return say({ no: 'POST only.' }, 405);
    const o = q.headers.get('origin'); if (o && new URL(o).host !== u.host) return say({ no: 'Not from this site.' }, 403);
    // too many tries from one place: slow down. The address is used for this only and is never saved
    if (env.LIMIT && !(await env.LIMIT.limit({ key: q.headers.get('cf-connecting-ip') || 'none' })).success) return say({ no: 'Too many tries. Wait a minute.' }, 429);
    if (+q.headers.get('content-length') > 2000) return say({ no: 'Bad request.' }, 413);
    let b; try { const t = await q.text(); if (t.length > 2000) throw 0; b = JSON.parse(t); } catch { return say({ no: 'Bad request.' }, 400); }
    if (!b || !/^[0-9a-f]{64}$/.test(b.k) || !/^[A-HJ-NP-Z2-9]{8}$/.test(b.a) || !['get', 'open', 'code'].includes(b.act)) return say({ no: 'Bad request.' }, 400);
    if (b.act === 'open' && !/^[A-Z]{3}\/[A-Z]{3}\d{13}-?1$/.test(b.sig)) return say({ no: 'Bad request.' }, 400);
    if (b.t !== undefined && !/^[0-9a-f]{32}$/.test(b.t)) return say({ no: 'Bad request.' }, 400);
    const ask = { k: b.k, a: b.a, act: b.act, sig: b.sig, code: b.code, h: b.t ? hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('fx-app-1:' + b.t))) : '' };
    try { return say(await env.BOOK.getByName('all').run(ask)); } catch { return say({ no: 'Try again in a minute.' }, 503); }
  }
};

export class Book extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS rec(id TEXT PRIMARY KEY,paid INTEGER NOT NULL DEFAULT 0,exp INTEGER NOT NULL DEFAULT 0,seen INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS link(k TEXT PRIMARY KEY,id TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS opened(id TEXT NOT NULL,sig TEXT NOT NULL,at INTEGER NOT NULL,PRIMARY KEY(id,sig));
CREATE TABLE IF NOT EXISTS code(c TEXT PRIMARY KEY,id TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS app(h TEXT NOT NULL,id TEXT NOT NULL,PRIMARY KEY(id,h))`);
  }
  health() { // writes one line at most every 10 seconds and reads it back
    const now = Date.now(); this.sql.exec('CREATE TABLE IF NOT EXISTS ping(id INTEGER PRIMARY KEY,first INTEGER,last INTEGER,n INTEGER)');
    this.sql.exec('INSERT INTO ping VALUES(1,?,?,1) ON CONFLICT(id) DO UPDATE SET last=excluded.last,n=n+1 WHERE excluded.last-last>10000', now, now);
    const p = this.one('SELECT * FROM ping'); return { ok: 1, first: new Date(p.first).toISOString(), checks: p.n };
  }
  one(s, ...p) { return this.sql.exec(s, ...p).toArray()[0]; }
  rec(id) { return this.one('SELECT * FROM rec WHERE id=?', id); }
  mine(b) { // an App ID is not a secret, so it opens a record only together with the secret number of that app
    return !!this.one('SELECT 1 FROM app WHERE id=? AND h=?', b.a, b.h) || !this.one('SELECT 1 FROM app WHERE id=?', b.a);
  }
  find(b) { // the same key always gives the same record. A changed key in the same app keeps its record too
    let l = this.one('SELECT id FROM link WHERE k=?', b.k), A = l && this.rec(l.id), B = this.rec(b.a);
    if (B && !(A && A.id === B.id) && !this.mine(b)) { B = null; do b.a = [...crypto.getRandomValues(new Uint8Array(8))].map(v => ABC[v % ABC.length]).join(''); while (this.rec(b.a)); } // someone else's App ID: this app gets a new one
    return A && B && B.paid > A.paid ? B : A || B;
  }
  state(id, now) {
    const r = this.rec(id), used = this.sql.exec('SELECT sig FROM opened WHERE id=? ORDER BY at', id).toArray().map(x => x.sig), codes = this.sql.exec('SELECT c FROM code WHERE id=?', id).toArray().map(x => x.c), paid = r ? r.paid : 0, exp = r ? r.exp : 0;
    return { a: id, used, paid, exp, codes, left: Math.max(0, FREE + (exp && now > exp ? 0 : paid) - used.length) };
  }
  touch(b, r, now) { // makes the record on first use, and ties this key to it
    const id = r ? r.id : b.a; this.sql.exec('INSERT INTO rec(id,seen) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET seen=excluded.seen', id, now);
    this.sql.exec('INSERT INTO link(k,id) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET id=excluded.id', b.k, id);
    if (b.h) this.sql.exec('INSERT OR IGNORE INTO app(h,id) VALUES(?,?)', b.h, id); return id;
  }
  clean(now) { // two years without use: gone
    const old = this.sql.exec('SELECT id FROM rec WHERE seen<? AND exp<? LIMIT 50', now - YEARS2, now).toArray();
    for (const { id } of old) for (const t of ['rec', 'link', 'opened', 'code', 'app']) this.sql.exec(`DELETE FROM ${t} WHERE id=?`, id);
  }
  async run(b) {
    const now = Date.now(); let code = null;
    if (b.act === 'code') {
      const m = /FX-(\d{1,4})-(\d{8})-([A-Z0-9]{6})-([\w-]{86})/.exec(String(b.code).replace(/\s+/g, '')); if (!m) return { no: 'That is not a full code. Copy all of it and try again.' };
      const id = (this.find(b) || { id: b.a }).id, K = await crypto.subtle.importKey('raw', b64(PUBK), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, K, b64(m[4]), new TextEncoder().encode([id, m[1], m[2], m[3]].join('|')))) return { ...this.state(id, now), no: `This code is not for this app. Your App ID here is ${id}.` };
      const x = m[2], exp = Date.UTC(+x.slice(0, 4), +x.slice(4, 6) - 1, +x.slice(6) + 1); if (exp < now) return { no: 'This code has expired.' }; code = { n: +m[1], c: m[3], exp };
    }
    // no waiting below this line, so two taps at once cannot both count
    const r = this.find(b); if (!r && b.act !== 'get' && this.sql.databaseSize > 4e8) return { no: 'Try again later.' };
    if (b.act === 'get') { if (r && (now - r.seen > DAY || !this.one('SELECT 1 FROM link WHERE k=? AND id=?', b.k, r.id) || b.h && !this.one('SELECT 1 FROM app WHERE h=? AND id=?', b.h, r.id))) this.touch(b, r, now); return this.state(r ? r.id : b.a, now); }
    if (b.act === 'open') {
      const s = this.state(r ? r.id : b.a, now); if (s.used.includes(b.sig)) return { ...s, ok: 1 }; if (s.left < 1) return { ...s, full: 1 };
      const id = this.touch(b, r, now); this.sql.exec('INSERT INTO opened(id,sig,at) VALUES(?,?,?)', id, b.sig, now); if (Math.random() < .02) this.clean(now); return { ...this.state(id, now), ok: 1 };
    }
    if (this.one('SELECT 1 FROM code WHERE c=?', code.c)) return { ...this.state(r ? r.id : b.a, now), no: 'You already used this code.' };
    const id = this.touch(b, r, now), s = this.state(id, now), paid = (s.exp && now > s.exp ? Math.max(0, s.used.length - FREE) : s.paid) + code.n, exp = Math.max(code.exp, s.exp > now ? s.exp : 0);
    this.sql.exec('UPDATE rec SET paid=?,exp=? WHERE id=?', paid, exp, id); this.sql.exec('INSERT INTO code(c,id) VALUES(?,?)', code.c, id); return { ...this.state(id, now), ok: code.n };
  }
}
