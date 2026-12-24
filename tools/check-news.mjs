// Checks news.json before it is published. Run: node tools/check-news.mjs
import{readFileSync}from'node:fs';
const html=readFileSync('index.html','utf8'),i=html.indexOf("let NW=null"),j=html.indexOf('\nasync function loadNews',i);
if(i<0||j<0)throw Error('Could not find the news rules in index.html');
const{clean}=new Function(html.slice(i,j)+'\nreturn{clean}')();
const raw=JSON.parse(readFileSync('news.json','utf8')),N=clean(raw),now=Date.now(),bad=[],DAY=864e5,has=(c,t)=>{if(!c)bad.push(t)};
has(Math.abs(now-N.at)<2*36e5,'"updated" must be the current UTC time');
has(N.ev.length===(raw.events||[]).length,'an event has a wrong currency code');
has((raw.events||[]).every(e=>/^\d{4}-\d\d-\d\dT\d\d:\d\d:00Z$/.test(e.t)),'event times must look like 2027-01-08T13:30:00Z');
const f=N.ev.filter(e=>e.t>now);has(f.length>=8,'fewer than 8 coming events');has(f.length&&f[f.length-1].t-now>35*DAY,'the last event must be more than 35 days away');
has(new Set(N.ev.map(e=>e.t+e.n)).size===N.ev.length,'an event is listed twice');
has(N.ev.every(e=>e.n.length>5),'an event has no name');has(Object.keys(N.tone).length>=3,'tone needs at least 3 currencies');
has(Object.keys(raw.tone||{}).length===Object.keys(N.tone).length,'tone has a wrong currency code or word');
for(const[k,v]of Object.entries(raw.tone||{}))has(v.why&&v.why.length<=220,`tone ${k}: 1 to 220 letters`);
for(const k of['crypto','gold'])has(N[k]&&raw[k].why&&raw[k].why.length<=260,`${k}: needs v and why, up to 260 letters`);
has(N.brief.length>40&&raw.brief.length<=900,'brief: 40 to 900 letters');has(N.src.length>=2&&raw.sources.every(x=>/^https:\/\//.test(x.u)),'at least 2 sources, all https');
has((raw.caution||[]).length===N.caution.length,'a caution has a wrong currency code');
if(bad.length){console.log('NOT READY:\n- '+bad.join('\n- '));process.exit(1)}
console.log(`OK: ${f.length} coming events, last one ${new Date(f[f.length-1].t).toISOString().slice(0,10)}`);
