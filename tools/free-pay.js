const CONTACT={tg:'FXPairScanner',m:''}; // tg: Telegram username for the main button. m: backup email. Empty both to close payment
const PUBK='BDFDAm-ZVxPug_gjNDF_HdW01u0sl5yTpz5gsl65Hb2GObFAVrNQvMJkNG6QhO2QIPzRvRrWkEBzD1CwL0qvtkk';
let AID=LS.get('id')||'';if(!/^[A-Z0-9]{8}$/.test(AID)){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';AID=[...crypto.getRandomValues(new Uint8Array(8))].map(v=>A[v%A.length]).join('');LS.set('id',AID)}
// ---------- The signal count, kept on our small server where there is one. It gets a one-way fingerprint of the price key, never the key itself ----------
let CSV=!/(^|\.)github\.io$/.test(location.hostname),cntKey='';
async function cnt(act,x){const H=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('fx-count-1:'+LS.get('key1')))),k=[...H].map(v=>v.toString(16).padStart(2,'0')).join('');
 const r=await fetch('../api/count',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({k,a:AID,act,...x}),signal:AbortSignal.timeout(9e3)});if([404,405,501].includes(r.status)){CSV=false;return null}if(!r.ok)throw Error();
 const j=await r.json();if(j.a){if(j.a!==AID){AID=j.a;LS.set('id',AID)}CR={...CR,used:j.used,paid:j.paid,exp:j.exp||undefined,codes:j.codes};crSave()}return j}
function cntSync(){const k=LS.get('key1')||'';if(!CSV||!k||k===cntKey||noKey())return;cntKey=k;const was=JSON.stringify(CR.used)+CR.paid;cnt('get').then(()=>{if(was!==JSON.stringify(CR.used)+CR.paid&&!mode){draw();if(!$('p-guide').hidden)payGuide()}}).catch(()=>{cntKey=''})}
async function openSig(k,b){if(CR.used.includes(k))return true;if(crLeft()<1){payPop();return false}
 if(CSV&&crypto.subtle){const t=b.textContent;b.disabled=true;b.textContent='Opening';try{const j=await cnt('open',{sig:k});if(j){if(j.ok)return true;draw();payPop();return false}}catch{toast('It could not open. Check your internet, then try again.');return false}finally{b.disabled=false;b.textContent=t}}
 CR.used.push(k);crSave();return true}
const paidUsed=()=>Math.max(0,CR.used.length-FREE),payMsg=()=>`Hello, I use the FX Scanner app. Please send me the details for the ${SHOP.packs[psel].n} pack. My App ID is ${AID}. Thank you.`;
const payHref=()=>`https://t.me/${CONTACT.tg}?text=${encodeURIComponent(payMsg())}`,payMail=()=>`mailto:${CONTACT.m}?subject=${encodeURIComponent('FX Scanner request')}&body=${encodeURIComponent(payMsg())}`;
const payBody=pop=>`${packBtns(pop)}${CONTACT.tg?`<a class="solid" data-ct="1" style="display:block;text-align:center;text-decoration:none;font-weight:600;border-radius:6px;padding:12px" href="${esc(payHref())}" target="_blank" rel="noopener">Message us on Telegram</a><p class="soft" style="margin:8px 0 0">${SHOP.open?'We reply in the same chat with how to pay, then send a code.':'<b>Paid packs are not open yet.</b> Message us and we will tell you when they are.'} Your App ID is <b>${AID}</b>. <span data-cs="1">Include it in your message.</span></p><p class="soft" style="margin:8px 0 0"><b>Stay safe:</b> we never message you first. Our only Telegram is <b>@${CONTACT.tg}</b>.</p>${CONTACT.m?`<p class="soft" style="margin:8px 0 0">No Telegram? <a data-em="1" href="${esc(payMail())}">Email us</a> at ${esc(CONTACT.m)}. No reply within a day? Check your spam folder.</p>`:''}`:`<button class="solid" style="width:100%" disabled>Payment opens soon</button><p class="soft" style="margin:8px 0 0">Your App ID is <b>${AID}</b>.</p>`}
<details style="margin-top:8px"><summary style="min-height:44px;padding-top:9px"><b>I have a code</b></summary><textarea data-cd="1" rows="3" aria-label="Your code" placeholder="Paste the whole code here" style="margin-bottom:8px"></textarea><div class="row"><button data-cu="1">Use this code</button><span data-cm="1" role="status"></span></div></details>`;
function payWire(B,re){B.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{psel=+b.dataset.pk;re()});
 const a=B.querySelector('[data-ct]');if(a)a.addEventListener('click',()=>{try{navigator.clipboard.writeText(payMsg()).then(()=>{B.querySelector('[data-cs]').textContent='Your message is copied, ready to paste.'}).catch(()=>{})}catch{}});
 B.querySelector('[data-cu]').onclick=async()=>{const r=await redeem(B.querySelector('[data-cd]').value);if(r.ok){if($('pay').open)$('pay').close();draw();payGuide();alertBox(`${r.ok} signals added. Use them before ${new Date(CR.exp).toLocaleDateString([],{day:'numeric',month:'long',year:'numeric'})}.`)}else B.querySelector('[data-cm]').textContent=r.no}}
function alertBox(t){const P=$('pay');P.innerHTML=`<h2 id="payh" style="margin-bottom:8px">Done</h2><p>${esc(t)}</p><button class="solid" id="paynot">OK</button>`;$('paynot').onclick=()=>P.close();if(!P.open)P.showModal()}
const b64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function redeem(t){const m=/FX-(\d{1,4})-(\d{8})-([A-Z0-9]{6})-([\w-]{86})/.exec(String(t).replace(/\s+/g,''));if(!m)return{no:'That is not a full code. Copy all of it and try again.'};
 const[,n,x,k,g]=m;if((CR.codes||[]).includes(k))return{no:'You already used this code.'};let ok=false;
 try{const K=await crypto.subtle.importKey('raw',b64(PUBK),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);ok=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},K,b64(g),new TextEncoder().encode([AID,n,x,k].join('|')))}catch{return{no:'The code could not be checked in this browser. Try Chrome or Safari.'}}
 if(!ok)return{no:`This code is not for this app. Your App ID here is ${AID}.`};
 if(CSV)try{const j=await cnt('code',{code:t});if(j)return j.ok?{ok:j.ok}:{no:j.no}}catch{return{no:'The code could not be checked. Check your internet, then try again.'}}
 const e=new Date(+x.slice(0,4),+x.slice(4,6)-1,+x.slice(6),23,59,59).getTime();if(!(e>Date.now()))return{no:'This code has expired.'};
 if(CR.exp&&Date.now()>CR.exp)CR.paid=paidUsed();CR.paid+=+n;CR.exp=Math.max(e,CR.exp&&Date.now()<=CR.exp?CR.exp:0);CR.codes=[...(CR.codes||[]),k];CR.pop=[];crSave();return{ok:+n}}
const payTerms='For demo practice. No profit is promised. The 10 and 30 packs last 12 months, and the 100 pack lasts 24. Full refund within 7 days if you have not opened a paid signal. <a href="../terms.html" style="color:inherit">Terms and refunds</a>';
function payPop(){const P=$('pay');P.innerHTML=`<h2 id="payh" style="margin-bottom:8px">${CR.paid?'You used all your signals':'Your 10 free signals are used'}</h2><p>Choose a pack to open more. One payment, no monthly bill. Scalper and Day stay free.</p>${payBody(1)}<div class="row" style="margin-top:8px"><button id="paynot">Not now</button></div><p class="soft" style="margin:12px 0 0">${payTerms}</p>`;
 payWire(P,payPop);$('paynot').onclick=()=>P.close();if(!P.open)P.showModal()}
function payGuide(){const B=$('paybox');B.innerHTML=`<p><b>${leftTxt()}.</b>${CR.paid?` Paid signals opened: ${paidUsed()}. Use the rest before ${new Date(CR.exp).toLocaleDateString([],{day:'numeric',month:'long',year:'numeric'})}.`:''}</p>${payBody()}<p class="soft" style="margin-top:10px">${payTerms}</p>`;payWire(B,payGuide)}
// ---------- Signals ready now, at the top of the Forex page ----------
let nwant=null,fwant=null;
function nowBox(){cntSync();const o=$('now'),row=(n,t,b,k)=>`<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;border-top:1px solid var(--line);padding:8px 0"><span><b style="font-size:19px">${esc(n)}</b><br><span class="soft">${t}</span></span><button data-now="${esc(n)}" class="${k?'solid':''}" style="min-width:104px">${b}</button></div>`;
 let h='',L=[];const gold=MK==='gold',f=t=>`<p style="margin:4px 0 0">${t}</p>`;
 if(noKey())h=f('Add your price key below. Then the pairs you can use show here.');
 else if(sty==='swing'){const st=Date.now()>nextCheckRaw(),b=blocks();
  if(!D.length)h=f(busy?'Checking the pairs.':'Tap Check now below to see them.');
  else if(b)h=f(`None right now. ${esc(b)}${quiet(Date.now())?` Next chance: <b>${day(swNext())}</b>.`:''}`);
  else if(st)h=f('These results are old. Tap Check now below.');
  else{L=D.filter(x=>x.g!==0&&x.g!==null&&status(x).ok);h=L.map(x=>lockd(x)?x.g===undefined?`<p style="margin:0;border-top:1px solid var(--line);padding:10px 0"><b>${esc(x.n)}</b>: checking if it is strong.</p>`:row(x.n,'Has a strong signal',crLeft()?'Open (uses 1)':'Get more',1):row(x.n,`${x.s.dir>0?'BUY':'SELL'}, strong. ${CR.used.includes(sigKey(x))?'Already opened.':'Moves with a pair you opened, so it is included. Take only one.'}`,'Show',0)).join('')||f(`None right now. ${gold?'Gold has':'The pairs have'} no strong signal. Next check: <b>${clock(nextCheck())}</b>.`)}}
 else if(!FD.length)h=f('Checking the pairs.');else if(fblock())h=f('None right now. '+esc(fblock().t));else if(fstale())h=f('These results are old. Tap Check now below.');
 else h=fgood().map(x=>row(x.n,`${x.s.dir>0?'BUY':'SELL'}. ${FS().name} signal, free.`,'Show',0)).join('')||f('None right now. It checks again every 15 minutes.');
 o.innerHTML=`<div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><b>${sty==='swing'?'Strong signals':FS().name+' signals'} now</b><span class="soft" id="beta" style="text-align:right">${sty==='swing'?leftTxt():'Always free'}</span></div>${h}`;
 o.querySelectorAll('[data-now]').forEach(b=>b.onclick=async()=>{const n=b.dataset.now;if(sty!=='swing'){fwant=n;fmode=null;$('fsel').value=n;fdraw();$('fcard').scrollIntoView();return}
  const x=D.find(q=>q.n===n);if(!x)return;if(lockd(x)&&!await openSig(sigKey(x),b))return;nwant=n;man=1;mode=null;$('csel').value=n;draw();$('card').scrollIntoView()})}
setInterval(()=>{if(!document.hidden&&!$('p-style').hidden)nowBox()},3e4);
// ---------- The Guide in folds: one short list instead of a very long page ----------
{const G=$('p-guide').firstElementChild,N=[...G.childNodes],F={},fold=(t,L)=>{const d=document.createElement('details');d.className='fd gf';d.innerHTML=`<summary>${t}</summary>`;d.append(...L);return F[t]=d};let cur=null,end=0;const S=[];
 for(const e of N){if(e.id==='gjump'){e.hidden=true;continue}if(e.nodeType===1&&/^Data provided/.test(e.textContent))end=1;if(end)continue;
  const t=e.id==='app'?'Get the app':/^H[23]$/.test(e.tagName||'')&&(e.tagName==='H2'||e.id==='g-buy'||/^(Your 10 free|How the app keeps)/.test(e.textContent))?e.textContent:'';
  if(t){S.push(cur=[t,[]]);if(e.id==='app'){e.querySelector('h2').remove();cur[1].push(e)}else if(e.id){const a=document.createElement('span');a.id=e.id;cur[1].push(a);e.remove()}else e.remove()}else if(cur)cur[1].push(e)}
 const O=['How to use the app','Settings','Your 10 free signals','Buy more signals','Get the app'],R=[...O.map(t=>S.find(x=>x[0]===t)).filter(Boolean),...S.filter(x=>!O.includes(x[0]))].map(([t,L])=>fold(t,L)),H=document.createElement('h2');H.textContent='Guide';G.prepend(H,...R);
 F['How to use the app'].open=F['Settings'].open=true;if(location.hash==='#app')F['Get the app'].open=true}
