// The small server behind the free app. It remembers opened signals and used codes, so clearing a browser changes nothing.
// It gets a one-way fingerprint of the user's price key, never the key. It keeps no names, no IP addresses and no trades.
import { DurableObject } from 'cloudflare:workers';
import { PACKS, idIn, think, ack, readyMail, needId, THANKS } from './cora.js';
const FREE = 5, YEARS2 = 730 * 864e5, DAY = 864e5;
const PUBK = 'BDFDAm-ZVxPug_gjNDF_HdW01u0sl5yTpz5gsl65Hb2GObFAVrNQvMJkNG6QhO2QIPzRvRrWkEBzD1CwL0qvtkk'; // checks a code. It cannot make one
// Joy's desk: only her app and her own Gmail script know the key. This is a one-way fingerprint of it, so it can be public. Empty: the desk is closed.
const OWNER = '5004e06cf8868c9111e73a4d37a23bb98c99499ce259550f24d5694d1b1d217a';
const ME = 'fxpairscanner.help@gmail.com', HOME = 'https://choyscorpio27-bot.github.io', sha = async t => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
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

// PayPal tells us here when somebody paid. We believe it only after PayPal itself says that the message is real.
async function paypal(q, env) {
  if (q.method !== 'POST') return say({ no: 'POST only.' }, 405);
  if (env.LIMIT && !(await env.LIMIT.limit({ key: 'pp' + q.headers.get('cf-connecting-ip') })).success) return say({ no: 'Too many tries. Wait a minute.' }, 429);
  if (+q.headers.get('content-length') > 20000) return say({ no: 'Bad request.' }, 413);
  const raw = new Uint8Array(await q.arrayBuffer()), pre = new TextEncoder().encode('cmd=_notify-validate&'), all = new Uint8Array(pre.length + raw.length);
  if (!raw.length || raw.length > 20000) return say({ no: 'Bad request.' }, 400); all.set(pre); all.set(raw, pre.length);
  let a; try { a = (await (await fetch(env.PAYPAL_CHECK || 'https://ipnpb.paypal.com/cgi-bin/webscr', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'fxpairscanner' }, body: all, signal: AbortSignal.timeout(12000) })).text()).trim(); } catch { return say({ no: 'Try again.' }, 503); }
  if (a !== 'VERIFIED') return a === 'INVALID' ? say({ ok: 0 }) : say({ no: 'Try again.' }, 503); // on 503 PayPal sends it again later
  const f = Object.fromEntries(new URLSearchParams(new TextDecoder().decode(raw))), low = v => String(v || '').trim().toLowerCase();
  if (low(f.receiver_email) !== ME && low(f.business) !== ME) return say({ ok: 0 }); // a real payment, but to somebody else
  const mail = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(low(f.payer_email)) ? low(f.payer_email) : '';
  const p = { txn: String(f.txn_id || f.case_id || '').slice(0, 40), type: String(f.txn_type || '').slice(0, 40), status: String(f.payment_status || '').slice(0, 40), why: String(f.pending_reason || f.reason_code || '').slice(0, 60), cur: f.mc_currency, sum: +f.mc_gross, mail, h: mail && await sha('fx-mail-1:' + mail), ids: idIn(Object.values(f).join(' ')).slice(0, 40) };
  if (!p.txn) return say({ ok: 0 });
  try { await env.BOOK.getByName('all').paid(p); return say({ ok: 1 }); } catch { return say({ no: 'Try again.' }, 503); }
}
// Joy's app and Cora's Gmail script talk to the desk here
async function desk(q, env) {
  const o = q.headers.get('origin'), out = (x, s) => { const r = say(x, s); if (o === HOME) { r.headers.set('access-control-allow-origin', HOME); r.headers.set('vary', 'origin'); } return r; };
  if (q.method !== 'POST') return say({ no: 'POST only.' }, 405); if (o && o !== HOME) return say({ no: 'Not from this site.' }, 403);
  if (env.LIMIT && !(await env.LIMIT.limit({ key: 'dk' + q.headers.get('cf-connecting-ip') })).success) return out({ no: 'Too many tries. Wait a minute.' }, 429);
  let b; try { const t = await q.text(); if (t.length > 16000) throw 0; b = JSON.parse(t); if (!b || typeof b !== 'object') throw 0; } catch { return out({ no: 'Bad request.' }, 400); }
  const own = env.OWNER || OWNER; if (!own) return out({ no: 'The desk is not connected yet.' }, 403);
  if (!/^[0-9a-f]{64}$/.test(b.key) || await sha('fx-desk-1:' + b.key) !== own) return out({ no: 'This phone is not connected to the desk.' }, 403);
  const S = (v, n) => String(v ?? '').slice(0, n), B = env.BOOK.getByName('all');
  try {
    if (b.act === 'list') return out(await B.list());
    if (b.act === 'set') return out(await B.auto(b.auto ? 1 : 0));
    if (b.act === 'answer') return out(await B.answer({ id: +b.id, yes: !!b.yes, msg: S(b.msg, 4000).trim(), app: S(b.app, 12).trim().toUpperCase() }));
    if (b.act === 'out') return out(await B.out(Math.min(99, +b.v || 1)));
    if (b.act === 'sent') return out(await B.sent(+b.id));
    if (b.act === 'mail') { const from = S(b.from, 300), at = (/<([^<>\s]+@[^<>\s]+)>/.exec(from) || /([^<>\s"]+@[^<>\s"]+)/.exec(from) || [])[1]; if (!at || !/^[\w-]{6,40}$/.test(b.mid)) return out({ no: 'Bad request.' }, 400); const mail = at.toLowerCase(); return out(await B.mail({ mid: b.mid, from: mail, name: /</.test(from) ? from.split('<')[0] : '', h: await sha('fx-mail-1:' + mail), sub: S(b.sub, 200), text: S(b.text, 3000), bulk: !!b.bulk, spam: !!b.spam, att: !!b.att })); }
  } catch { return out({ no: 'Try again in a minute.' }, 503); }
  return out({ no: 'Bad request.' }, 400);
}

export default {
  async fetch(q, env) {
    const u = new URL(q.url);
    if (u.pathname === '/api/paypal') return paypal(q, env);
    if (u.pathname === '/api/desk') return desk(q, env);
    if (u.pathname === '/api/health') return say(await env.BOOK.getByName('all').health()); // is the storage working?
    if (u.pathname === '/how-it-works.mp4') return part(q, env);
    if (u.pathname !== '/api/count') return u.pathname.startsWith('/api/') ? say({ no: 'Not here.' }, 404) : env.ASSETS.fetch(q);
    if (q.method !== 'POST') return say({ no: 'POST only.' }, 405);
    const o = q.headers.get('origin'); if (o && new URL(o).host !== u.host) return say({ no: 'Not from this site.' }, 403);
    // too many tries from one place: slow down. The address is used for this only and is never saved
    if (env.LIMIT && !(await env.LIMIT.limit({ key: q.headers.get('cf-connecting-ip') || 'none' })).success) return say({ no: 'Too many tries. Wait a minute.' }, 429);
    if (+q.headers.get('content-length') > 2000) return say({ no: 'Bad request.' }, 413);
    let b; try { const t = await q.text(); if (t.length > 2000) throw 0; b = JSON.parse(t); } catch { return say({ no: 'Bad request.' }, 400); }
    if (!b || !/^[0-9a-f]{64}$/.test(b.k) || !/^[A-HJ-NP-Z2-9]{8}$/.test(b.a) || !['get', 'open', 'day', 'code'].includes(b.act)) return say({ no: 'Bad request.' }, 400);
    if (['open', 'day'].includes(b.act) && !/^[A-Z]{3}\/[A-Z]{3}\d{13}-?1$/.test(b.sig)) return say({ no: 'Bad request.' }, 400);
    if (b.act === 'day' && !['scalp', 'day'].includes(b.y)) return say({ no: 'Bad request.' }, 400);
    if (b.t !== undefined && !/^[0-9a-f]{32}$/.test(b.t)) return say({ no: 'Bad request.' }, 400);
    const ask = { k: b.k, a: b.a, act: b.act, sig: b.sig, y: b.y, code: b.code, h: b.t ? hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('fx-app-1:' + b.t))) : '' };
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
CREATE TABLE IF NOT EXISTS app(h TEXT NOT NULL,id TEXT NOT NULL,PRIMARY KEY(id,h));
CREATE TABLE IF NOT EXISTS daily(id TEXT NOT NULL,d INTEGER NOT NULL,y TEXT NOT NULL,sig TEXT NOT NULL,PRIMARY KEY(id,d,y));
CREATE TABLE IF NOT EXISTS pay(txn TEXT PRIMARY KEY,at INTEGER NOT NULL,n INTEGER NOT NULL,id TEXT,h TEXT,item INTEGER);
CREATE TABLE IF NOT EXISTS mail(mid TEXT PRIMARY KEY,at INTEGER NOT NULL,h TEXT NOT NULL,did TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS desk(id INTEGER PRIMARY KEY AUTOINCREMENT,at INTEGER NOT NULL,kind TEXT NOT NULL,state TEXT NOT NULL,auto INTEGER NOT NULL DEFAULT 0,t TEXT NOT NULL,who TEXT,sub TEXT,txt TEXT,msg TEXT,mid TEXT,n INTEGER,app TEXT);
CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY,v INTEGER NOT NULL)`);
    // people who came before December 30, 2026 were promised 10 free signals, and they keep them
    if (!this.sql.exec('PRAGMA table_info(rec)').toArray().some(c => c.name === 'free')) { this.sql.exec(`ALTER TABLE rec ADD COLUMN free INTEGER NOT NULL DEFAULT ${FREE}`); this.sql.exec('UPDATE rec SET free=10'); }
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
    const r = this.rec(id), used = this.sql.exec('SELECT sig FROM opened WHERE id=? ORDER BY at', id).toArray().map(x => x.sig), codes = this.sql.exec('SELECT c FROM code WHERE id=?', id).toArray().map(x => x.c), paid = r ? r.paid : 0, exp = r ? r.exp : 0, free = r ? r.free : FREE, d = Math.floor(now / DAY), day = { d };
    for (const x of this.sql.exec('SELECT y,sig FROM daily WHERE id=? AND d=?', id, d).toArray()) day[x.y] = x.sig;
    // a pack (10 or more) opens every Scalper and Day signal until its time ends
    return { a: id, used, paid, exp, codes, free, day, all: paid >= 10 && !(exp && now > exp), left: Math.max(0, free + (exp && now > exp ? 0 : paid) - used.length) };
  }
  touch(b, r, now) { // makes the record on first use, and ties this key to it
    const id = r ? r.id : b.a; this.sql.exec('INSERT INTO rec(id,seen) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET seen=excluded.seen', id, now);
    this.sql.exec('INSERT INTO link(k,id) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET id=excluded.id', b.k, id);
    if (b.h) this.sql.exec('INSERT OR IGNORE INTO app(h,id) VALUES(?,?)', b.h, id); return id;
  }
  clean(now) { // two years without use: gone
    const old = this.sql.exec('SELECT id FROM rec WHERE seen<? AND exp<? LIMIT 50', now - YEARS2, now).toArray();
    for (const { id } of old) for (const t of ['rec', 'link', 'opened', 'code', 'app', 'daily']) this.sql.exec(`DELETE FROM ${t} WHERE id=?`, id);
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
    if (b.act === 'get') { if (!r && b.h && this.sql.databaseSize < 4e8) this.touch(b, null, now); // so a payment finds this App ID even before the first signal
      if (r && (now - r.seen > DAY || !this.one('SELECT 1 FROM link WHERE k=? AND id=?', b.k, r.id) || b.h && !this.one('SELECT 1 FROM app WHERE h=? AND id=?', b.h, r.id))) this.touch(b, r, now); return this.state(r ? r.id : b.a, now); }
    if (b.act === 'open') {
      const s = this.state(r ? r.id : b.a, now); if (s.used.includes(b.sig)) return { ...s, ok: 1 }; if (s.left < 1) return { ...s, full: 1 };
      const id = this.touch(b, r, now); this.sql.exec('INSERT INTO opened(id,sig,at) VALUES(?,?,?)', id, b.sig, now); if (Math.random() < .02) this.clean(now); return { ...this.state(id, now), ok: 1 };
    }
    if (b.act === 'day') { // 1 Scalper and 1 Day signal are free each day. The same one opens again as often as you like
      const s = this.state(r ? r.id : b.a, now); if (s.all || s.day[b.y] === b.sig) return { ...s, ok: 1 }; if (s.day[b.y]) return { ...s, full: 1 };
      const id = this.touch(b, r, now); this.sql.exec('DELETE FROM daily WHERE d<?', s.day.d - 7); this.sql.exec('INSERT INTO daily(id,d,y,sig) VALUES(?,?,?,?)', id, s.day.d, b.y, b.sig); return { ...this.state(id, now), ok: 1 };
    }
    if (this.one('SELECT 1 FROM code WHERE c=?', code.c)) return { ...this.state(r ? r.id : b.a, now), no: 'You already used this code.' };
    const id = this.touch(b, r, now), s = this.state(id, now), paid = (s.exp && now > s.exp ? Math.max(0, s.used.length - s.free) : s.paid) + code.n, exp = Math.max(code.exp, s.exp > now ? s.exp : 0);
    this.sql.exec('UPDATE rec SET paid=?,exp=? WHERE id=?', paid, exp, id); this.sql.exec('INSERT INTO code(c,id) VALUES(?,?)', code.c, id); return { ...this.state(id, now), ok: code.n };
  }
  // ---------- Joy's desk. States: ask = needs Joy, wait = Cora asked the buyer for something, send = goes out with the next mail run, done, no ----------
  meta(k, v) { if (v !== undefined) this.sql.exec('INSERT INTO meta VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, v); const r = this.one('SELECT v FROM meta WHERE k=?', k); return r ? r.v : null; }
  put(o) { const c = Object.keys(o); this.sql.exec(`INSERT INTO desk(at,${c.join()}) VALUES(?,${c.map(() => '?').join()})`, Date.now(), ...Object.values(o)); return this.one('SELECT last_insert_rowid() i').i; }
  // the first pack of 30 or 100 comes with 5 more. First means: this app and this PayPal address never got a pack before
  extra(id, n, h) { return PACKS[n].b && !this.one('SELECT 1 FROM pay WHERE n>0 AND id IS NOT NULL AND (id=? OR h=?)', id, h || '-') ? PACKS[n].b : 0; }
  gift(id, n, at, item) { // the thank-you for test answers, one time for each app. It adds signals, and it does not open the other styles
    if (!this.rec(id) || this.one('SELECT 1 FROM pay WHERE txn=?', 'test:' + id)) return 0;
    const s = this.state(id, at), e = new Date(at); e.setUTCMonth(e.getUTCMonth() + 12); e.setUTCHours(24, 0, 0, 0);
    this.sql.exec('UPDATE rec SET paid=?,exp=? WHERE id=?', (s.exp && at > s.exp ? Math.max(0, s.used.length - s.free) : s.paid) + n, Math.max(e.getTime(), s.exp > at ? s.exp : 0), id);
    this.sql.exec('INSERT INTO pay VALUES(?,?,0,?,NULL,?)', 'test:' + id, at, id, item); return n;
  }
  grant(id, n, plus = 0) { // the same rules as a code: signals that ran out of time are gone, and the longer time stays
    const now = Date.now(), s = this.state(id, now), e = new Date(now); e.setUTCMonth(e.getUTCMonth() + PACKS[n].m); e.setUTCHours(24, 0, 0, 0);
    this.sql.exec('INSERT INTO rec(id,seen) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET seen=excluded.seen', id, now);
    this.sql.exec('UPDATE rec SET paid=?,exp=? WHERE id=?', (s.exp && now > s.exp ? Math.max(0, s.used.length - s.free) : s.paid) + n + plus, Math.max(e.getTime(), s.exp > now ? s.exp : 0), id);
  }
  paid(p) {
    const now = Date.now(); this.meta('pp', now); this.tidy(now);
    const note = (t, txt) => { const mid = `${p.txn}:${p.status || p.type}`; if (!this.one('SELECT 1 FROM desk WHERE mid=?', mid)) this.put({ kind: 'note', state: 'ask', t, who: p.mail, txt, mid }); };
    if (p.type === 'new_case' || p.status === 'Reversed') return note('A buyer opened a dispute', 'Open PayPal, then Resolution Center, and answer it there. Refund quickly if your refund rules allow it.');
    if (p.status === 'Refunded') return note('A payment was refunded', 'PayPal sent the money back. The signals are not taken away by themselves.');
    if (p.status === 'Pending') return note('PayPal is holding a payment', `Do not unlock anything yet. PayPal gives this reason: ${p.why || 'none'}.`);
    if (p.status !== 'Completed' || !(p.sum > 0) || this.one('SELECT 1 FROM pay WHERE txn=?', p.txn)) return;
    const n = p.cur === 'USD' ? +Object.keys(PACKS).find(k => PACKS[k].p === p.sum) || 0 : 0, id = p.ids.find(x => this.rec(x)) || null; let item;
    if (n && id) { const plus = this.extra(id, n, p.h); this.grant(id, n, plus); item = this.put({ kind: 'pay', state: p.mail ? 'send' : 'done', auto: 1, t: `Paid $${PACKS[n].p}. ${n + plus} signals unlocked`, who: p.mail, sub: 'Your FX Pair Scanner signals are ready', msg: p.mail ? readyMail(n, plus) : '', n, app: id }); }
    else if (n && p.mail) { item = this.put({ kind: 'pay', state: 'wait', auto: 1, t: `Paid $${PACKS[n].p}, but the App ID is missing or wrong`, who: p.mail, txt: 'Cora asked the buyer for the App ID. If you know it, type it here.', n }); this.put({ kind: 'mail', state: 'send', auto: 1, t: 'Asked a buyer for the App ID', who: p.mail, sub: 'One more step: your App ID', msg: needId(n) }); }
    else item = this.put({ kind: 'pay', state: 'ask', t: `Money came in: ${p.sum.toFixed(2)} ${String(p.cur).slice(0, 3)}. It does not match a pack`, who: p.mail, txt: 'Look at it in PayPal, then write to the buyer.' });
    this.sql.exec('INSERT INTO pay VALUES(?,?,?,?,?,?)', p.txn, now, n, n && id ? id : null, p.h || null, item);
  }
  mail(m) {
    const now = Date.now(); if (this.one('SELECT 1 FROM mail WHERE mid=?', m.mid)) return { did: 'skip' };
    const mark = did => { this.sql.exec('INSERT INTO mail VALUES(?,?,?,?)', m.mid, now, m.h, did); return { did }; }, base = { who: m.from, sub: /^re:/i.test(m.sub) ? m.sub : 'Re: ' + (m.sub || 'FX Pair Scanner'), mid: m.mid };
    const w = this.one('SELECT p.txn,p.n,p.item FROM pay p JOIN desk d ON d.id=p.item WHERE p.h=? AND p.id IS NULL AND d.state=?', m.h, 'wait'), id = w && idIn(m.text).find(x => this.rec(x));
    if (w && id) { const plus = this.unlock(w, id); this.put({ ...base, kind: 'mail', state: 'send', auto: 1, t: `Got the App ID. ${w.n + plus} signals unlocked`, msg: readyMail(w.n, plus) }); return mark('auto'); }
    const got = !!this.one('SELECT 1 FROM pay WHERE h=? AND id IS NOT NULL AND at>?', m.h, now - 30 * DAY), r = think({ ...m, paid: got }, this.meta('auto') !== 0 && !m.spam);
    if (r.did === 'skip') return mark('skip');
    // never a long talk between two robots, and never too many mails in a day
    const mine = this.one("SELECT COUNT(*) c FROM mail WHERE h=? AND did='auto' AND at>?", m.h, now - DAY).c, all = this.one("SELECT COUNT(*) c FROM mail WHERE did!='skip' AND did!='ask' AND at>?", now - DAY).c;
    if (r.did === 'auto' && mine < 4 && all < 50 && !w) { this.put({ ...base, kind: 'mail', state: 'send', auto: 1, t: r.t, msg: r.msg, n: r.qr || null }); return mark('auto'); }
    const ta = r.k === 'tester' && !m.spam ? idIn(m.text).find(x => this.rec(x) && !this.one('SELECT 1 FROM pay WHERE txn=?', 'test:' + x)) : null; if (ta) { r.t = 'Sent test answers. Your yes adds 5 signals'; r.msg = r.msg.replace(THANKS.ask, THANKS.done); }
    this.put({ ...base, kind: 'mail', state: 'ask', app: ta || null, t: m.spam ? r.t + ' (it was in spam)' : r.t, txt: m.text.slice(0, 1500) + (m.att ? '\n(There is a file. Open Gmail to see it.)' : ''), msg: (r.msg || '').replace(/\n\nWarm regards,\nCora\n.*$/s, '\n\nWarm regards,\nFX Pair Scanner') }); 
    // a quick note, so the buyer is not left waiting: once a day for each person, never to spam, and not when Joy turned Cora off
    const note = !m.spam && this.meta('auto') !== 0 && all < 50 && !this.one("SELECT 1 FROM mail WHERE h=? AND did='ack' AND at>?", m.h, now - DAY) ? ack(r.k, m.name) : '';
    if (!note) return mark('ask'); this.put({ ...base, kind: 'mail', state: 'send', auto: 1, t: 'Told the buyer that we will write back within a day', msg: note }); mark('ack'); return { did: 'ask' };
  }
  unlock(w, id) { const p = this.one('SELECT h FROM pay WHERE txn=?', w.txn), plus = this.extra(id, w.n, p && p.h); this.grant(id, w.n, plus); this.sql.exec('UPDATE pay SET id=? WHERE txn=?', id, w.txn); this.sql.exec("UPDATE desk SET state='done',app=?,txt=NULL WHERE id=?", id, w.item); return plus; }
  list() {
    this.tidy(Date.now()); return { ok: 1, auto: this.meta('auto') !== 0, seen: this.meta('seen'), ver: this.meta('ver'), pp: this.meta('pp'), ask: this.sql.exec("SELECT id,at,kind,state,t,who,sub,txt,msg,n FROM desk WHERE state IN('ask','wait') ORDER BY state,at LIMIT 40").toArray(), done: this.sql.exec("SELECT id,at,kind,state,auto,t FROM desk WHERE state IN('done','send','no') ORDER BY id DESC LIMIT 12").toArray() };
  }
  auto(v) { this.meta('auto', v); return { ok: 1, auto: !!v }; }
  answer(a) {
    const d = this.one('SELECT * FROM desk WHERE id=?', a.id); if (!d || !['ask', 'wait'].includes(d.state)) return { no: 'This one is already answered.' };
    if (!a.yes || d.kind === 'note') { this.sql.exec('UPDATE desk SET state=?,txt=NULL,msg=NULL WHERE id=?', a.yes ? 'done' : 'no', d.id); return { ok: 1 }; }
    if (d.kind === 'pay') {
      const w = this.one('SELECT txn,n,item FROM pay WHERE item=?', d.id); if (!w || !w.n) { this.sql.exec("UPDATE desk SET state='done',txt=NULL WHERE id=?", d.id); return { ok: 1 }; }
      if (!/^[A-HJKMNP-Z2-9]{8}$/.test(a.app)) return { no: 'An App ID has 8 letters and numbers. It has no I, L, O, 0 or 1.' }; if (!this.rec(a.app)) return { no: 'No app has this App ID yet. Ask the buyer to open one free signal first, then to check the letters.' };
      const plus = this.unlock(w, a.app); if (d.who) this.put({ kind: 'mail', state: 'send', t: `${w.n + plus} signals unlocked. Told the buyer`, who: d.who, sub: 'Your FX Pair Scanner signals are ready', msg: readyMail(w.n, plus) }); return { ok: 1 };
    }
    if (a.msg.length < 2) return { no: 'Write the answer first.' }; if (d.app) this.gift(d.app, 5, Date.now(), d.id); this.sql.exec("UPDATE desk SET state='send',msg=?,txt=NULL WHERE id=?", a.msg, d.id); return { ok: 1 };
  }
  out(v) { this.meta('ver', v); this.tidy(Date.now()); this.meta('seen', Date.now()); return { ok: 1, items: this.sql.exec("SELECT id,who,sub,msg,mid,n FROM desk WHERE state='send' AND who!='' ORDER BY id LIMIT 10").toArray() }; }
  sent(id) { this.sql.exec("UPDATE desk SET state='done',msg=NULL,txt=NULL WHERE id=? AND state='send'", id); return { ok: 1 }; }
  tidy(now) { this.sql.exec("UPDATE desk SET who=NULL,sub=NULL,txt=NULL,msg=NULL WHERE at<? AND state IN('done','no') AND who IS NOT NULL", now - 30 * DAY); this.sql.exec('DELETE FROM desk WHERE at<?', now - 180 * DAY); this.sql.exec('DELETE FROM mail WHERE at<?', now - 90 * DAY); }
}
