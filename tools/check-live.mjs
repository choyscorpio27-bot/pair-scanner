// The 20 checks before a website goes live. A computer can only test some of them: this script does those and lists the rest.
// Run: node tools/check-live.mjs [folder, default free]
import{readFileSync,readdirSync,statSync}from'node:fs';
const dir=process.argv[2]||'free',files=[];(function w(d){for(const f of readdirSync(d)){const p=d+'/'+f;statSync(p).isDirectory()?w(p):/\.html$/.test(f)&&files.push(p)}})(dir);
const P=files.map(f=>({f,h:readFileSync(f,'utf8')})),all=P.map(p=>p.h).join('\n'),out=[],add=(n,t,ok,why)=>out.push({n,t,ok,why});
const text=h=>h.replace(/<(script|style)[\s\S]*?<\/\1>/g,'').replace(/<[^>]+>/g,' ');
const page=r=>P.some(p=>r.test(p.f)||[...p.h.matchAll(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/g)].some(m=>r.test(m[1])));
const hosts=[...new Set([...all.matchAll(/https?:\/\/([a-z0-9.-]+\.[a-z]{2,})/g)].map(m=>m[1]))].filter(h=>!/w3\.org|schema\.org/.test(h));
add(1,'Privacy policy',page(/privacy/i),'no privacy page');
add(2,'Terms',page(/terms/i),'no terms page');
add(3,'Cookie policy',/cookie/i.test(text(all)),'nothing says if cookies or browser storage are used');
const track=/googletagmanager|google-analytics|gtag\(|connect\.facebook|fbq\(|hotjar|clarity\.ms|plausible|doubleclick/i.test(all),cook=/document\.cookie/.test(all);
add(4,'Cookie banner',!(track||cook)||/id="cookie|cookie-banner/i.test(all),'cookies or tracking without a banner');
add(5,'Refund policy',P.some(p=>!/\/app\//.test(p.f)&&/refund/i.test(text(p.h))),'the website itself does not show the refund rule');
const forms=(all.match(/<form\b/g)||[]).length;add(6,'Consent box on every form',!forms||(all.match(/type="checkbox"/g)||[]).length>=forms,'a form has no tick box');
add(8,'Tracking scripts',!track,'tracking found');
const NAME={'t.me':'telegram','github.io':'github','pages.dev':'cloudflare','workers.dev':'cloudflare'},linkOnly=h=>!new RegExp('(src=|fetch\\(|url\\(|<link[^>]*href=)["\'`(]?https?://'+h.replace(/\./g,'\\.')).test(all)&&!/t\.me|github\.io/.test(h);
const pv=P.filter(p=>/privacy/i.test(p.f)).map(p=>text(p.h)).join(' ').toLowerCase().replace(/\s/g,''),miss=hosts.filter(h=>!linkOnly(h)&&!pv.includes(NAME[h]||NAME[h.split('.').slice(-2).join('.')]||h.split('.').slice(-2,-1)[0]));
add(9,'Things from other companies',!miss.length,'not named in the privacy page: '+miss.join(', '));
add(11,'Text for pictures',!/<img(?![^>]*\balt=)/i.test(all),'a picture has no description');
add(17,'Business name and contact details',P.some(p=>!/\/app\//.test(p.f)&&/mailto:|tel:/i.test(p.h)),'no business email, phone or address on the website');
const bad=out.filter(o=>!o.ok);
console.log(`${out.length-bad.length} of ${out.length} computer checks passed`);for(const o of out)console.log(`${o.ok?'OK  ':'FIX '} ${o.n}. ${o.t}${o.ok?'':': '+o.why}`);
console.log('\nLook at these yourself: 7 only the details you need, 10 accessible (axe), 12 colors, 13 keyboard, 14 clear buttons, 15 fake reviews, 16 claims you can prove, 18 where pictures came from, 19 which laws apply, 20 other risks');
process.exit(bad.length?1:0);
