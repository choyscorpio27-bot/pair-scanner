// Checks team.json before it is published. Run: node tools/check-team.mjs
import{readFileSync}from'node:fs';
const t=JSON.parse(readFileSync('team.json','utf8')),raw=JSON.stringify(t),bad=[],has=(c,m)=>{if(!c)bad.push(m)},iso=x=>/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(x||''),ids=['max','sage','finn','luna','leo','cora','rex','ace'];
has(iso(t.updated)&&Math.abs(Date.now()-Date.parse(t.updated))<2*36e5,'"updated" must be the current UTC time');
has(t.run&&iso(t.run.start)&&(!t.run.end||iso(t.run.end)),'run needs start, and end when finished');
has(t.members.map(m=>m.id).join()===ids.join(),'members must be exactly '+ids.join());
for(const m of t.members){has(['working','done','off'].includes(m.status),m.id+': status must be working, done or off');has(m.doing&&m.doing.length<=140,m.id+': doing needs 1 to 140 letters');has(m.name&&m.role&&m.job,m.id+': keep name, role and job')}
if(t.run&&t.run.end)has(!t.members.some(m=>m.status==='working'),'nobody may be left on working after the end');
const T=t.tasks;has(new Set(T.map(x=>x.id)).size===T.length,'a task id is used twice');
for(const x of T){has(/^[a-z0-9-]{3,40}$/.test(x.id),'bad task id '+x.id);has(ids.includes(x.who),x.id+': who');has(['joy','fix','team'].includes(x.kind),x.id+': kind must be joy, fix or team');has(['open','done'].includes(x.status),x.id+': status must be open or done');has(x.title&&x.title.length<=70,x.id+': title up to 70 letters');has(x.why&&x.why.length<=220,x.id+': why up to 220 letters');has(!x.due||/^\d{4}-\d\d-\d\d$/.test(x.due),x.id+': due like 2027-01-04');has(!x.url||/^https:\/\//.test(x.url),x.id+': url must start with https')}
has(T.filter(x=>x.kind==='joy'&&x.status==='open').length<=6,'at most 6 open jobs for Joy');
has(t.log.length<=30&&t.log.every(l=>iso(l.at)&&ids.includes(l.who)&&l.text&&l.text.length<=160),'log: up to 30 lines, newest first, each up to 160 letters');
// this file is public: no private details
const mail=[...raw.matchAll(/[\w.+-]+@[\w-]+\.\w+/g)].map(m=>m[0]);has(!mail.length,'no email addresses: '+mail.join());has(!/FX-\d+-\d{8}-/.test(raw),'no unlock codes');has(!/\b(20|55).candle|breakout|24-hour (high|low)|past week/i.test(raw),'do not explain how the signals are made');
if(bad.length){console.log('NOT READY:\n- '+bad.join('\n- '));process.exit(1)}
console.log(`OK: ${T.filter(x=>x.status==='open').length} open jobs, ${t.log.length} finished`);
