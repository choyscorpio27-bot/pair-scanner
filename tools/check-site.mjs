// A quick health check of both apps and the website. Run: node tools/check-site.mjs
import{readFileSync,existsSync}from'node:fs';import{spawnSync}from'node:child_process';
const bad=[],note=[],has=(c,m)=>{if(!c)bad.push(m)},rd=f=>readFileSync(f,'utf8');
for(const f of['index.html','free/index.html','free/app/index.html']){const h=rd(f);let n=0;
 for(const m of h.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)){n++;try{new Function(m[1])}catch(e){bad.push(`${f}: broken script, ${e.message}`)}}
 has(n>0,f+': no script found');has(/<\/html>\s*$/.test(h),f+': the page is cut off');has(!/>[^<]*\b(undefined|NaN)\b[^<]*</.test(h.replace(/<script[\s\S]*?<\/script>/g,'')),f+': shows undefined or NaN')
 for(const m of h.matchAll(/(?:href|src)="(?!https?:|#|mailto:|data:|\$)([^"?#$]+)/g)){const d=f.split('/').slice(0,-1).join('/'),q=(d?d+'/':'')+m[1];has(existsSync(q.replace(/\/$/,'/index.html')),`${f}: missing file ${m[1]}`)}}
for(const f of['manifest.webmanifest','free/manifest.webmanifest','news.json','team.json'])try{JSON.parse(rd(f))}catch{bad.push(f+': cannot be read')}
for(const f of['ace.js','team-room.js','contacts.js','desk.js','cora/gmail-script.txt','ace-past.bin'])has(existsSync(f),'missing file '+f);has(readFileSync('ace-past.bin').length%18===0,'ace-past.bin is damaged');
const A=rd('free/app/index.html');has(!/20-candle|broke out|breakout|Only you see this|client view|team\.json|ace\.js|contacts\.js|Ace says/i.test(A),'free app: shows owner-only text');has(/FX Scanner/.test(A)&&/first 5 strong signals are free/.test(A),'free app: the free signals text is missing');
{const q=spawnSync(process.execPath,['alerts/check.mjs','--rules'],{encoding:'utf8'});has(q.status===0,'the trade alerts cannot read the rules: '+((q.stderr||'').match(/\w*Error: .*/)||['unknown'])[0])}
{const g=spawnSync('git',['ls-files'],{encoding:'utf8'}),ok=/^(fxpairscanner\.help@gmail\.com|noreply@.*|.*@users\.noreply\.github\.com|.*@example\.\w+)$/i;
 for(const f of (g.stdout||'').split('\n').filter(f=>/\.(html|js|mjs|json|jsonc|md|txt|ya?ml|py|sh|svg|webmanifest)$/.test(f)&&existsSync(f)))for(const m of rd(f).matchAll(/[\w.+-]+@[\w-]+(?:\.[a-z]{2,})+/gi))has(ok.test(m[0]),`${f}: a private email address is in this file`)}
const N=JSON.parse(rd('news.json')),age=(Date.now()-Date.parse(N.updated))/36e5,wd=new Date().getUTCDay();if(age>(wd===0||wd===1||wd===6?84:36))note.push(`news is ${Math.round(age)} hours old`);
const next=(N.events||[]).filter(e=>Date.parse(e.t)>Date.now()).length;if(next<8)note.push(`only ${next} coming news events`);
console.log(bad.length?'PROBLEMS:\n- '+bad.join('\n- '):'OK: both apps and the website look healthy');if(note.length)console.log('NOTES:\n- '+note.join('\n- '));process.exit(bad.length?1:0);
