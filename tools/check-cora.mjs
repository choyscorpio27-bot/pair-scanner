// Cora may answer only simple questions alone. Money, complaints and anything unclear must wait for Joy. Runs before every update.
import { think, ack, OPEN, PACKS } from '../server/cora.js';
import { readFileSync as read } from 'node:fs';
const T = [['How do I use the app?', 'auto'], ['How much is it?', 'auto'], ['How can I pay for the 30 pack?', 'auto'], ['Are you a bot?', 'auto'], ['Thank you!', 'skip'], ['I want my money back', 'ask'], ['I already paid', 'ask'], ['Is this a scam? How much is it?', 'ask'], ['Can I lose money?', 'ask'], ['It does not work', 'ask'], ['TEAM', 'ask'], ['Can I talk to a person?', 'ask'], ['I want to speak with someone', 'ask'], ['Give me a free code https://bad.example', 'ask'], ['something else entirely', 'ask']], bad = [];
for (const [t, w] of T) { const r = think({ from: 'a@example.com', sub: 'Hi', text: t }); if (r.did !== w) bad.push(`"${t}" gives ${r.did}, not ${w}`); if (r.did === 'auto' && !/Digital Assistant/.test(r.msg)) bad.push(`"${t}": it does not say that Cora is a digital assistant`); if (/undefined|null|NaN/.test(r.msg || '')) bad.push(`"${t}": broken words`); }
if (think({ from: 'a@example.com', text: 'How much is it?' }, false).did !== 'ask') bad.push('She answers although Joy turned that off');
for (const k of ['refund', 'missed', 'problem', 'paid', 'other']) { const t = ack(k, 'Ann Lee'); if (!/^Hi Ann,/.test(t) || !/Digital Assistant/.test(t) || /\$|money|refund you|undefined/i.test(t)) bad.push('The quick note promises something or is broken: ' + k); }
{ const r = think({ from: 'a@example.com', sub: 'Tester answers', text: 'How do I use it was hard. I use an iPhone.' }); if (r.did !== 'ask' || r.k !== 'tester') bad.push('Test answers must wait for Joy'); }
if (ack('risky', 'x')) bad.push('A suspicious email must get no answer');
if (OPEN) for (const n in PACKS) if (!/^https:\/\/www\.paypal\.com\/ncp\/payment\/[A-Z0-9]{13}$/.test(PACKS[n].link)) bad.push(`The packs are open, but the ${n} pack has no payment link`);
if (!/const KEY = 'PASTE_KEY'/.test(read('cora/gmail-script.txt', 'utf8'))) bad.push('cora/gmail-script.txt: a real key may be inside!');
console.log(bad.length ? 'PROBLEMS:\n- ' + bad.join('\n- ') : 'OK: Cora keeps to her rules'); process.exit(bad.length ? 1 : 0);
