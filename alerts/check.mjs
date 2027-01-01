// Checks prices with the rules in index.html and opens a GitHub issue when there is a trade.
// GitHub then emails the owner of this repository. It never places trades.
import{readFileSync}from'node:fs';
const KEY=process.env.TWELVE_DATA_KEY,TOKEN=process.env.GITHUB_TOKEN,REPO=process.env.GITHUB_REPOSITORY,API=process.env.GITHUB_API_URL||'https://api.github.com';
const TEST=process.argv.includes('--rules'); // only checks that the rules can still be read. tools/check-site.mjs runs it before every update
if(!KEY&&!TEST){console.log('Alerts are off. Add the TWELVE_DATA_KEY secret to turn them on.');process.exit(0)}
const[OWNER,NAME]=(REPO||'owner/name').split('/'),SITE=`https://${OWNER}.github.io/${NAME}/`,H4=144e5,DAY=864e5,MIN=6e4;

// ---------- The rules come straight from the site, so alerts and site cannot disagree ----------
const html=readFileSync('index.html','utf8'),cut=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);if(i<0||j<0)throw Error('Could not find the rules in index.html');return html.slice(i,j)};
const S=new Function('LS','$','esc','saved','okT','num1','CV',`${cut('const PAIRS=','\nfunction steps(')}\n${cut('const utc=','\n')}\n${cut('const COINS=','\nfunction ccard(')}
${cut('/*GLOGIC*/','/*GEND*/')}
return{TGT,PREC,pword,strong,shut,utc,PAIRS,COINS,CNAME,readFx,readCx,signal,blocks,status,past,fits,sameBet,toneLine,clean,cready,cplan,fx,cp,clock,setD:d=>{D=d},setNews:n=>{NW=n}}`)({get:()=>null,set(){}},()=>({value:'10000'}),x=>x,()=>[],()=>true,()=>true,false);
try{S.setNews(S.clean(JSON.parse(readFileSync('news.json','utf8'))))}catch{console.log('news.json could not be read')}
if(TEST){ // made-up prices through the real rules
 const k=[],j={};for(let i=0,p=1.1;i<700;i++){const o=p;p+=Math.sin(i/9)*.002+(i>690?.004:0);k.push({datetime:new Date(Date.now()-(700-i)*H4).toISOString().slice(0,19).replace('T',' '),open:o,high:Math.max(o,p)+.0005,low:Math.min(o,p)-.0005,close:p})}
 for(const n of S.PAIRS)j[n]={values:[...k].reverse()};const o=S.readFx(j).out;if(o.length!==8||!o.every(x=>x.s.dir===1&&x.s.risk>0))throw Error('The rules do not give the expected signal');S.setD(o);S.blocks();o.map(x=>S.status(x).t);
 console.log('OK: the trade alerts can read the rules');process.exit(0)}

const gh=async(path,method='GET',body)=>{const r=await fetch(`${API}/repos/${REPO}/${path}`,{method,headers:{authorization:`Bearer ${TOKEN}`,accept:'application/vnd.github+json','x-github-api-version':'2022-11-28'},body:body&&JSON.stringify(body)});if(!r.ok)throw Error(`GitHub ${method} ${path.split('?')[0]}: ${r.status}`);return r.json()};
const issue=(title,body,labels)=>gh('issues','POST',{title,body:`@${OWNER}\n\n${body}`,labels});
let used=0;
async function prices(q){ // the free plan allows 8 prices a minute
 const w=used+62e3-Date.now();if(used&&w>0)await new Promise(r=>setTimeout(r,w));used=Date.now();
 let j;try{j=await(await fetch('https://api.twelvedata.com/time_series?'+new URLSearchParams({...q,timezone:'UTC',apikey:KEY}))).json()}catch{throw Error('Could not reach the price service')}
 if(j.status==='error'){const e=Error(`Price service error ${j.code}`);e.code=j.code;throw e}return j}

// ---------- What was checked and sent before, kept in one status issue ----------
const old=(await gh('issues?state=all&labels=alert-status&per_page=5')).find(x=>x.user.login==='github-actions[bot]');
let st={fx:0,fxTry:0,fxAt:0,cx:0,cxTry:0,sent:{},good:null,fail:0,run:0,note:{}};
try{Object.assign(st,JSON.parse(/<!--state:(\{.*?\})-->/.exec(old.body)[1]))}catch{}
const before=JSON.stringify(st),t0=Date.now(),FOOT='\n\nPractice with demo money only. This is not financial advice.';
for(const[k,v]of Object.entries(st.sent))if(t0-v>7*DAY)delete st.sent[k];
let good=0,bad=null;

async function crypto(){
 const day=Math.floor((t0-5*MIN)/DAY);if(st.cx===day)return;if(st.cxDay!==day){st.cxDay=day;st.cxTry=0}
 const{out}=S.readCx(await prices({symbol:S.COINS.map(c=>c+'/USD').join(','),interval:'1day',outputsize:300}));
 if(!out.length||out[0].n!=='BTC')throw Error('Bitcoin prices did not load');good++;
 if(out[0].last<day*DAY-DAY&&++st.cxTry<4)return console.log('Crypto: the finished day is not in yet');
 const R=out.filter(x=>S.cready(x)&&!st.sent[x.n]),b=out[0].s;
 if(R.length){
  await issue(`BUY ${R.map(x=>x.n).join(', ')} (crypto, pretend money)`,`${R.length>1?'These coins':'This coin'} closed above the highest price of the last 55 days while Bitcoin is in an uptrend.\n\n| Coin | Price now | Stop | Target |\n|---|---|---|---|\n${R.map(x=>{const q=S.cplan(x);return`| **${S.CNAME[x.n]}** | $${S.cp(q.e)} | $${S.cp(q.s)} | $${S.cp(q.tg)} |`}).join('\n')}\n\n**Next step:** open ${SITE}#crypto and tap **Start pretend trade**. If the site says WAIT, do not trade.\n\nThe same coin is not sent again for 7 days.${FOOT}`,['alert']);
  for(const x of R)st.sent[x.n]=t0}
 st.cx=day;st.note.cx=R.length?`BUY ${R.map(x=>x.n).join(', ')}`:b.up?'WAIT, no new breakout':'WAIT, Bitcoin is below its 200-day average';console.log('Crypto:',st.note.cx)}

async function forex(){
 const bl=S.blocks(t0);if(bl){st.note.fx='WAIT, '+bl;return}
 if(t0<st.fxAt)return;
 const{out}=S.readFx(await prices({symbol:S.PAIRS.join(','),interval:'4h',outputsize:1500}));if(!out.length)throw Error('No forex prices came back');good++;
 const next=Math.max(...out.map(x=>x.next)),now=Date.now();
 if(now>next){if(++st.fxTry>3){st.fxAt=now+36e5;st.fxTry=0}return console.log('Forex: the newest candle is not in yet')}
 st.fxTry=0;
 S.setD(out);const sent=k=>now-(st.sent[k]||0)<12*36e5,recent=Object.keys(st.sent).filter(k=>k.includes('/')&&sent(k)).map(k=>({n:k.slice(0,7),d:k[7]==='+'?1:-1}));
 const all=out.map(x=>({x,s:S.status(x)})),ok=all.filter(q=>q.s.ok||q.s.chk).map(q=>q.x).sort((a,b)=>S.fits(b)-S.fits(a)||S.past(b)-S.past(a));
 const C=ok.filter(x=>!recent.some(t=>t.n===x.n&&t.d===x.s.dir)&&!S.sameBet(x.n,x.s.dir,recent));let x=null,g=null;
 // a strong one goes first. Some pairs give a signal only when it is strong
 for(const y of C.slice(0,4)){const u=y.next-H4;let k=null;try{const P=(await prices({symbol:y.n,interval:'15min',outputsize:5000})).values.map(v=>({u:S.utc(v.datetime),o:+v.open,h:+v.high,l:+v.low,c:+v.close})).reverse().filter(v=>v.u+9e5<=u&&!S.shut(v.u,9e5));if(P.length&&u-P[P.length-1].u<=72e5)k=S.strong(P,y.raw.filter(v=>v.u+H4<=u&&!S.shut(v.u,H4)),u,y.s.dir)}catch(z){console.log('Strength could not be checked:',z.message)}
  y.g=k;if(S.status(y).ok&&(!x||k===1)){x=y;g=k}if(k===1)break}
 if(x){const d=x.s.dir,W=d>0?'BUY':'SELL',e=x.s.close,r=x.s.risk,f=v=>S.fx(x.n,v);
  await issue(`${W} ${x.n}${g===1?', STRONG':g===0?', not strong':''} (forex demo)`,`${g===1?`**Strength: strong.** In the past test, ${S.PREC[x.n][0]} of 100 strong signals won on this pair. A loss is about twice as big as a win, so it came out ${S.pword(x.n)}.\n\n`:g===0?'**Strength: not strong.** In the past test, 66 of 100 of these won, but the losses are bigger, so they lost money. Skip it.\n\n':''}The price broke ${d>0?'above its 20-candle high':'below its 20-candle low'} on the 4-hour chart. This is a swing trade. It often closes in about a day, but it can take longer.\n\n| MT5 box | Number |\n|---|---|\n| When to enter | **Now, until ${S.clock(next)}**, Manila time |\n| Only if the MT5 price is between | ${f(e-r*.25)} and ${f(e+r*.25)} |\n| Pair | **${x.n.replace('/','')}** |\n| Set the chart to | **H4** (4 hours) |\n| Stop (SL) | **${f(e-d*r)}** |\n| Target (TP) | **${f(e+S.TGT(x.n)*d*r)}** |\n\n**Next step:** open ${SITE}#swing first. It shows the volume to copy and knows your open trades. If the site says WAIT or shows a different pair, follow the site.\n\n${S.toneLine(x.n,d).replace(/<[^>]+>/g,'')}\n\nAbout 3 of every 10 strong trades lose, and one loss is as big as two wins. Always set the stop.${FOOT}`,['alert']);
  st.sent[x.n+(d>0?'+':'-')]=now}
 // a trade held back by news can open up later in the same candle, so look again
 st.fxAt=next+2*MIN;if(!x&&all.some(q=>q.s.hold))st.fxAt=Math.min(st.fxAt,now+50*MIN);
 st.note.fx=x?`${x.s.dir>0?'BUY':'SELL'} ${x.n}`:all.some(q=>q.s.hold)?'WAIT, big news is close':'WAIT, no good signal';console.log('Forex:',st.note.fx)}

for(const f of[crypto,forex])try{await f()}catch(e){if(/^GitHub/.test(e.message))throw e;console.log(e.message);if(!bad||e.code===401)bad=e}

// ---------- Say clearly when alerts start, break or recover ----------
if(good){st.fail=0}else if(bad&&bad.code!==429)st.fail++;
const key=bad&&bad.code===401,broken=key||st.fail>=36,was=st.good;
if(good)st.good=1;else if(broken)st.good=0;
const FIX=`GitHub could not get prices, so no alerts can be sent.\n\n${key?'The Twelve Data key was not accepted. ':''}To fix it, open https://github.com/${REPO}/settings/secrets/actions, tap the pencil next to **TWELVE_DATA_KEY**, paste the right key and save.`;
const ON=`Your trade alerts are working. You do not need to do anything else.\n\n- You get an email like this one when there is a forex swing trade or a crypto trade. Scalper and day trader signals are only on the site.\n- Forex is checked after each 4-hour candle, and crypto after 8 AM Manila time.\n- No email means no trade. Expect quiet days, and sometimes quiet weeks.\n- Always open ${SITE} before you trade. If it says WAIT, do not trade.`;
const text=()=>`${st.good?ON:FIX}\n\n**Last check:** ${S.clock(st.run)}, Manila time\n**Forex:** ${st.note.fx||'not checked yet'}\n**Crypto:** ${st.note.cx||'not checked yet'}${FOOT}\n\n<!--state:${JSON.stringify(st)}-->`;
if(st.good===null){console.log('No result yet. Trying again on the next run.');process.exit(0)}
if(good||bad)st.run=t0;else if(t0-st.run>3*36e5)st.run=t0;
if(!old){const n=await issue(st.good?'Your trade alerts are on':'Your trade alerts need a fix',text(),['alert-status']);console.log('Status issue created:',n.number)}
else{if(was===1&&!st.good)await issue('Your trade alerts stopped working',FIX,['alert']);if(was===0&&st.good)await issue('Your trade alerts are working again',ON,['alert']);
 if(JSON.stringify(st)!==before)await gh('issues/'+old.number,'PATCH',{title:st.good?'Your trade alerts are on':'Your trade alerts need a fix',body:`@${OWNER}\n\n${text()}`})}
