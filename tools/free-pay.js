const CONTACT={u:'mailto:choyscorpio30@gmail.com'}; // where buyers write to: mailto:name@example.com or https://m.me/page
const PUBK='BDFDAm-ZVxPug_gjNDF_HdW01u0sl5yTpz5gsl65Hb2GObFAVrNQvMJkNG6QhO2QIPzRvRrWkEBzD1CwL0qvtkk';
let AID=LS.get('id')||'';if(!/^[A-Z0-9]{8}$/.test(AID)){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';AID=[...crypto.getRandomValues(new Uint8Array(8))].map(v=>A[v%A.length]).join('');LS.set('id',AID)}
const paidUsed=()=>Math.max(0,CR.used.length-FREE),payMsg=()=>`Hello, I would like to buy ${SHOP.packs[psel].n} strong signals for $${SHOP.packs[psel].p} on FX Scanner. My App ID is ${AID}.`;
const payHref=()=>/^mailto:/.test(CONTACT.u)?CONTACT.u+'?subject='+encodeURIComponent('FX Scanner signals')+'&body='+encodeURIComponent(payMsg()):CONTACT.u;
const payBody=pop=>`${packBtns(pop)}${CONTACT.u?`<a class="solid" data-ct="1" style="display:block;text-align:center;text-decoration:none;font-weight:600;border-radius:6px;padding:12px" href="${esc(payHref())}"${/^mailto:/.test(CONTACT.u)?'':' target="_blank" rel="noopener"'}>Message us to pay $${SHOP.packs[psel].p}</a><p class="soft" style="margin:8px 0 0">${/^mailto:/.test(CONTACT.u)?`Or email <b>${esc(CONTACT.u.slice(7))}</b>. `:''}We reply with how to pay, then send a code. Your App ID is <b>${AID}</b>. <span data-cs="1">Include it in your message.</span></p>`:`<button class="solid" style="width:100%" disabled>Payment opens soon</button><p class="soft" style="margin:8px 0 0">Your App ID is <b>${AID}</b>.</p>`}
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
 const e=new Date(+x.slice(0,4),+x.slice(4,6)-1,+x.slice(6),23,59,59).getTime();if(!(e>Date.now()))return{no:'This code has expired.'};
 if(CR.exp&&Date.now()>CR.exp)CR.paid=paidUsed();CR.paid+=+n;CR.exp=Math.max(e,CR.exp&&Date.now()<=CR.exp?CR.exp:0);CR.codes=[...(CR.codes||[]),k];CR.pop=[];crSave();return{ok:+n}}
const payTerms='For demo practice. No profit is promised. The 10 and 30 packs last 12 months, and the 100 pack lasts 24. Full refund within 7 days if you have not opened a paid signal.';
function payPop(){const P=$('pay');P.innerHTML=`<h2 id="payh" style="margin-bottom:8px">${CR.paid?'You used all your signals':'Your 10 free signals are used'}</h2><p>Choose a pack to open more. One payment, no monthly bill. Scalper and Day stay free.</p>${payBody(1)}<div class="row" style="margin-top:8px"><button id="paynot">Not now</button></div><p class="soft" style="margin:12px 0 0">${payTerms}</p>`;
 payWire(P,payPop);$('paynot').onclick=()=>P.close();if(!P.open)P.showModal()}
function payGuide(){const B=$('paybox');B.innerHTML=`<p><b>${leftTxt()}.</b>${CR.paid?` Paid signals opened: ${paidUsed()}. Use the rest before ${new Date(CR.exp).toLocaleDateString([],{day:'numeric',month:'long',year:'numeric'})}.`:''}</p>${payBody()}<p class="soft" style="margin-top:10px">${payTerms}</p>`;payWire(B,payGuide)}
// ---------- Signals ready now, at the top of the Forex page ----------
let nwant=null,fwant=null;
function nowBox(){const o=$('now'),row=(n,t,b,k)=>`<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;border-top:1px solid var(--line);padding:8px 0"><span><b style="font-size:19px">${esc(n)}</b><br><span class="soft">${t}</span></span><button data-now="${esc(n)}" class="${k?'solid':''}" style="min-width:104px">${b}</button></div>`;
 let h='',L=[];const gold=MK==='gold',f=t=>`<p style="margin:4px 0 0">${t}</p>`;
 if(!LS.get('key1'))h=f('Add your price key below. Then the pairs you can use show here.');
 else if(sty==='swing'){const st=Date.now()>nextCheckRaw(),b=blocks();
  if(!D.length)h=f(busy?'Checking the pairs.':'Tap Check now below to see them.');
  else if(b)h=f(`None right now. ${esc(b)}${quiet(Date.now())?` Next chance: <b>${day(swNext())}</b>.`:''}`);
  else if(st)h=f('These results are old. Tap Check now below.');
  else{L=D.filter(x=>x.g!==0&&x.g!==null&&status(x).ok);h=L.map(x=>lockd(x)?x.g===undefined?`<p style="margin:0;border-top:1px solid var(--line);padding:10px 0"><b>${esc(x.n)}</b>: checking if it is strong.</p>`:row(x.n,'Has a strong signal',crLeft()?'Open (uses 1)':'Get more',1):row(x.n,`${x.s.dir>0?'BUY':'SELL'}, strong. ${CR.used.includes(sigKey(x))?'Already opened.':'Moves with a pair you opened, so it is included. Take only one.'}`,'Show',0)).join('')||f(`None right now. ${gold?'Gold has':'The pairs have'} no strong signal. Next check: <b>${clock(nextCheck())}</b>.`)}}
 else if(!FD.length)h=f('Checking the pairs.');else if(fblock())h=f('None right now. '+esc(fblock().t));else if(fstale())h=f('These results are old. Tap Check now below.');
 else h=fgood().map(x=>row(x.n,`${x.s.dir>0?'BUY':'SELL'}. ${FS().name} signal, free.`,'Show',0)).join('')||f('None right now. It checks again every 15 minutes.');
 o.innerHTML=`<div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><b>${sty==='swing'?'Strong signals':FS().name+' signals'} you can use now</b><span class="soft" id="beta" style="text-align:right">${sty==='swing'?leftTxt():'Always free'}</span></div>${h}`;
 o.querySelectorAll('[data-now]').forEach(b=>b.onclick=()=>{const n=b.dataset.now;if(sty!=='swing'){fwant=n;fmode=null;$('fsel').value=n;fdraw();$('fcard').scrollIntoView();return}
  const x=D.find(q=>q.n===n);if(!x)return;if(lockd(x)){if(crLeft()<1)return payPop();const k=sigKey(x);if(!CR.used.includes(k))CR.used.push(k);crSave()}nwant=n;man=1;mode=null;$('csel').value=n;draw();$('card').scrollIntoView()})}
setInterval(()=>{if(!document.hidden&&!$('p-style').hidden)nowBox()},3e4);
