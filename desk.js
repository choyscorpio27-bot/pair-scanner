// Cora's desk, only in the owner's app: what needs Joy's yes, and what Cora did alone. The key stays on this phone.
const URL_ = 'https://fxpairscanner.fxpairscanner-help.workers.dev/api/', hex = b => [...new Uint8Array(b)].map(v => v.toString(16).padStart(2, '0')).join('');
let S, D = null, bad = '', box = null, busy = 0, last = 0;
const key = () => { const k = S.get('desk') || ''; return /^[0-9a-f]{64}$/.test(k) ? k : ''; };
async function call(o) {
  const c = new AbortController, t = setTimeout(() => c.abort(), 15e3);
  try { const r = await fetch(URL_ + 'desk', { method: 'POST', body: JSON.stringify({ key: key(), ...o }), signal: c.signal }), j = await r.json(); return j && typeof j === 'object' ? j : { no: 'Try again.' }; } catch { return { no: 'No connection. Check your internet, then try again.' }; } finally { clearTimeout(t); }
}
const ago = t => { if (!t) return 'never'; const m = Math.round((Date.now() - t) / 6e4); return m < 2 ? 'just now' : m < 60 ? m + ' minutes ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'; };
const need = () => D ? D.ask.filter(x => x.state === 'ask').length : 0;
function badge() { // the alert on every page
  const n = need(); let b = document.getElementById('dkb'); if (!b) { b = document.createElement('button'); b.id = 'dkb'; b.style.cssText = 'display:block;width:calc(100% - 32px);max-width:648px;margin:8px auto;background:#ffcf5c;color:#141211;border:0;border-radius:6px;padding:12px 16px;font-weight:600;text-align:left'; b.onclick = () => { S.page('contacts'); scrollTo(0, 0); }; document.getElementById('top').after(b); }
  b.hidden = !n; b.textContent = `Cora needs your yes: ${n} waiting. Tap to answer.`; const v = document.querySelector('nav [data-p=contacts]'); if (v) { v.textContent = n ? `Contacts (${n})` : 'Contacts'; }
  try { n ? navigator.setAppBadge?.(n) : navigator.clearAppBadge?.(); } catch {}
}
export async function load(force) {
  if (!key() || busy || (!force && Date.now() - last < 4e4)) return; busy = 1; const j = await call({ act: 'list' }); busy = 0; last = Date.now();
  if (j.ok) { D = j; bad = ''; } else bad = j.no || 'Try again.'; badge(); if (box && !box.contains(document.activeElement)) paint();
}
export function watch(o) { S = o; if (!key()) return; load(1); setInterval(() => { if (!document.hidden) load(); }, 45e3); document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); }); }
const item = x => { const e = S.esc, pay = x.kind === 'pay' && x.n, note = x.kind === 'note' || x.kind === 'pay' && !x.n;
  return `<div class="tr" data-i="${x.id}" style="margin-top:12px"><b>${e(x.t)}</b><p class="soft" style="margin:4px 0 0">${x.who ? e(x.who) + ', ' : ''}${ago(x.at)}${x.state === 'wait' ? '. Cora is waiting for the buyer' : ''}</p>${x.txt ? `<p style="white-space:pre-wrap;overflow-wrap:anywhere;margin:10px 0 0">${e(x.txt)}</p>` : ''}
${pay ? `<label class="soft" style="display:block;margin-top:10px">App ID<input data-app maxlength="8" autocapitalize="characters" autocomplete="off" spellcheck="false"></label>` : note ? '' : `<label class="soft" style="display:block;margin-top:10px">Cora's answer. You can change it.<textarea data-m rows="7">${e(x.msg || '')}</textarea></label>`}
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"><button class="solid" data-y>${pay ? `Unlock ${x.n} signals` : note ? 'OK, I did it' : 'Yes, send it'}</button><button data-n>${note ? 'Hide' : pay ? 'Do nothing' : 'Do not send'}</button></div><p data-s role="status" class="soft" style="margin:8px 0 0"></p></div>`; };
function paint() {
  const e = S.esc; if (!box) return; let h = '<h2>Cora\'s desk</h2>';
  if (!key() || !D) h += `<p>${key() ? e(bad || 'Opening.') : 'Cora can answer emails and check payments by herself. Connect her once.'}</p>`;
  else {
    const W = D.ask; h += need() ? `<p><b>${need()} need${need() > 1 ? '' : 's'} your yes.</b></p>` : '<p><b>Nothing needs you now.</b></p>'; if (bad) h += `<p class="note">${e(bad)}</p>`; h += W.map(item).join('');
    h += `<p class="soft" style="margin-top:14px">Emails checked: ${ago(D.seen)}. Last news from PayPal: ${ago(D.pp)}.</p><button id="dkc" style="margin-bottom:8px">Look again</button>${D.seen && (D.ver || 1) < 2 ? '<p class="note">Cora has a new, faster script. Open <b>Connect Cora</b> below, copy it, paste it over the old one in script.google.com and run <b>start</b>.</p>' : ''}${D.seen && Date.now() - D.seen > 36e5 ? '<p class="note">Cora has not looked at the emails for more than an hour. On a computer, open script.google.com and run <b>start</b> again.</p>' : ''}
<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" id="dka"${D.auto ? ' checked' : ''} style="width:22px;height:22px;min-height:0;flex:none">Cora answers simple questions alone</label>${D.done.length ? `<details class="fd"><summary>What Cora did</summary>${D.done.map(x => `<p style="margin:8px 0 0">${e(x.t)}${x.state === 'send' ? ' (goes out in about a minute)' : x.state === 'no' ? ' (you said no)' : ''} <span class="soft">${ago(x.at)}</span></p>`).join('')}</details>` : ''}`;
  }
  h += `<details class="fd"${D ? '' : ' open'}><summary>Connect Cora</summary><ol style="padding-left:22px;margin:0"><li><b>Connection number.</b> Tap the button and paste the number to Claude. It is safe to share.<br><button data-a style="margin:8px 0 14px">Copy connection number</button></li>
<li><b>Emails.</b> Wait until Claude says the desk is open. On a computer, open <b>script.google.com</b> with the business Gmail and tap New project. Delete what is there, paste Cora's script, save it, choose <b>start</b> and tap Run. Google asks for your permission.<br><button data-b style="margin:8px 0 4px">Copy Cora's script</button><br><span class="soft">Never send this script to anyone, not even to Claude. The key is inside.</span></li>
<li style="margin-top:14px"><b>Payments.</b> Open <a href="https://www.paypal.com/merchantnotification/ipn/preference" target="_blank" rel="noopener">PayPal notifications (IPN)</a>, paste this address, choose Receive IPN messages and save.<br><button data-c style="margin:8px 0 4px">Copy the address</button></li></ol><p id="dks" role="status" class="soft"></p></details>`;
  box.innerHTML = h; const q = s => box.querySelector(s), say = t => q('#dks').textContent = t;
  const copy = async (b, t) => { const w = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; setTimeout(() => { b.textContent = w; }, 2000); return 1; } catch { say('Copying is blocked here. Open the app in Chrome and try again.'); return 0; } };
  const mk = () => { if (!key() && S.set('desk', hex(crypto.getRandomValues(new Uint8Array(32)))) === false) return ''; return key(); };
  q('[data-a]').onclick = async ev => { const b = ev.currentTarget, k = mk(); if (!k) return say('This phone could not save the key.'); await copy(b, 'Cora connection number: ' + hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('fx-desk-1:' + k)))); };
  q('[data-b]').onclick = async ev => { const b = ev.currentTarget, k = key(); if (!k) return say('Do step 1 first.'); if (!code) return say('The script is still loading. Try again in a moment.'); copy(b, code.replace('PASTE_KEY', k)); };
  q('[data-c]').onclick = ev => copy(ev.currentTarget, URL_ + 'paypal');
  const c = q('#dkc'); if (c) c.onclick = async () => { c.disabled = true; c.textContent = 'Looking'; await load(1); paint(); }; const a = q('#dka'); if (a) a.onchange = async () => { const j = await call({ act: 'set', auto: a.checked ? 1 : 0 }); if (!j.ok) { a.checked = !a.checked; say(j.no); } else D.auto = j.auto; };
  box.querySelectorAll('[data-i]').forEach(d => { const id = +d.dataset.i, st = d.querySelector('[data-s]'), Y = d.querySelector('[data-y]'), N = d.querySelector('[data-n]');
    const go = async yes => { Y.disabled = N.disabled = true; st.textContent = 'One moment.'; const j = await call({ act: 'answer', id, yes, msg: d.querySelector('[data-m]')?.value, app: d.querySelector('[data-app]')?.value }); if (j.ok) { document.activeElement?.blur(); await load(1); paint(); } else { Y.disabled = N.disabled = false; st.textContent = j.no; } };
    Y.onclick = () => go(true); let sure = 0; N.onclick = () => { if (!sure) { sure = 1; const w = N.textContent; N.textContent = 'Tap again'; setTimeout(() => { sure = 0; if (N.isConnected) N.textContent = w; }, 3000); return; } go(false); }; });
}
let code = '';
export function draw(B, o) { S = S || o; box = B; paint(); load(1); if (!code) fetch('./cora/gmail-script.txt', { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(t => { code = /PASTE_KEY/.test(t) ? t : ''; }).catch(() => {}); }
