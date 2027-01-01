# Builds the free public app (free/app/) from index.html. It never changes index.html.
# Run from the repository folder: python3 tools/build-free.py  (needs esbuild)
import re,subprocess,sys,os
R=os.environ.get('REPO','.');s=open(R+'/index.html').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
def cut(a,b,put=''):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]);i=s.index(a);j=s.index(b,i+len(a));s=s[:i]+put+s[j:]
NEW='https://fxpairscanner.fxpairscanner-help.workers.dev/'
# ---- page
cut('<meta http-equiv="Content-Security-Policy"','<') # the public website sends stronger rules with each page: tools/headers.mjs
rep('<meta charset="utf-8">','<meta charset="utf-8"><script>if(/github\\.io$/.test(location.hostname))location.replace("%sapp/"+location.search+location.hash)</script>'%NEW) # the old address opens the new one
s,k=re.subn(r'<meta name="description" content="[^"]*">','<meta name="description" content="Forex practice app for demo accounts, with 5 free strong signals: BUY, SELL or WAIT, steps to copy into MT5, and an honest score.">',s);assert k==1
rep('href="manifest.webmanifest"','href="../manifest.webmanifest"');rep('href="icons/icon-192.png?v=2"','href="../icons/icon-192.png"');rep('href="icons/apple-180.png?v=2"','href="../icons/apple-180.png"')
rep('content="FX Pair Scanner">','content="FX Scanner">')
cut('<section id="p-price" hidden>','<section id="p-guide" hidden>','<section id="p-price" hidden></section>\n')
cut('<section id="p-team" hidden>','<section id="p-price" hidden></section>');cut('.tm{display:grid;','</style></head><body>')
rep("if($('p-team')){$('p-team').hidden=p!=='team';if(p==='team')team();$('p-contacts').hidden=p!=='contacts';if(p==='contacts')contacts()}",'');rep("else if(h==='#team')page('team');else if(h==='#contacts')page('contacts');",'');rep("/^#(team|contacts)$/.test(location.hash)&&!CV?location.hash.slice(1):",'')
# Ace is only for the owner
cut('<div id="acesc" hidden','<div class="in" style="padding-top:12px;padding-bottom:12px"><div style="display:grid');rep("function sdraw(){aceTally();\n","function sdraw(){\n");rep("const GF={},GR={};","const GR={};");rep("${gbox(pick.g,pick.n)}${aceSay(pick)}","${gbox(pick.g,pick.n)}");rep("nbad=0;nkeep()}","nbad=0}");cut("if(!CV)GF[x.n","}catch{}\n GR[")
cut('<div id="candbox">','<h2 style="margin-top:30px" id="g-less">')
cut('<div id="ownbox">','<p class="soft" id="ver">')
cut('<div id="cryhow">','<h2 style="margin-top:30px">Settings</h2>')
cut('<h3>Opening a strong signal</h3>','<h2 style="margin-top:30px">Settings</h2>','<h3>Your free signals</h3><p>You get <b>5 strong Swing signals to start, plus 2 more every day</b>: 1 Scalper and 1 Day.</p><p><b>The 5 strong Swing signals</b> are a total, not a daily number. They stay yours until you open them. A strong one shows as <b>NEW SIGNAL</b>. Tap <b>Show this signal</b> to see the pair, the direction and the steps. That uses 1, and it stays open on this phone. When they are used, new strong signals need a pack.</p><p><b>The 2 daily signals</b> are new every day. Tap Scalper or Day at the top of the Forex page to see if there is one. If you do not use them, they do not add up. Any pack opens all of them.</p><p>WAIT, and Swing signals that are not strong, are always free.</p>\n<h3 id="g-best">Which pair is best?</h3><div id="pairs"></div>\n<h3 id="g-buy">Buy more signals</h3><div id="paybox"></div>\n')
rep('<button data-j="candles">Candles</button>','')
for q in('crypto','news','price','team','contacts'):s,k=re.subn(rf'<button data-p="{q}">[^<]*</button>','',s);assert k==1
cut('<div id="cvbar" hidden>','<dialog id="pay"')
rep('Forex and crypto trades are saved only in this browser.','Your trades are saved only in this browser.')
rep('<section id="p-style"><div class="in" style="padding-top:8px;padding-bottom:12px">','<section id="p-style"><div class="in" style="padding-top:10px;padding-bottom:12px"><div id="now" class="tr" role="status" style="margin-bottom:12px"></div><details id="bign" class="fd" style="margin-bottom:12px" hidden></details>')
rep('It is free.</p>','Your first 5 strong signals are free.</p>',2)
# the same font files, one folder up
rep('url(free/fonts/','url(../fonts/',4)
rep("The spread and an estimated fee for each night are already taken out.","Broker costs, such as the spread and an estimated charge for each night, are already subtracted from these results.")
s,k=re.subn('after costs','after broker costs',s);assert k>=3,k
# ---- the clients' words: confident, and each risk said once where it matters
rep('Demo practice only. About 3 of 10 strong signals lose, and one loss costs about two wins.','It opens the pair, the direction and the numbers for MT5.')
rep('<p class="sub">Demo only. ${CV?`Swing signal. ','<p class="sub">${CV?`Swing signal. ')
rep(" signal, demo only. ${CV?"," signal. ${CV?")
rep("`Rated strong. Strong signals on this pair won ${PREC[b.n][0]} of 100 in past tests.`","'Rated strong. The steps are below.'")
rep("% of your $${balance().toLocaleString('en-US')} demo. ${nOld()","% of your $${balance().toLocaleString('en-US')} balance. ${nOld()")
rep(" You are within your limits. <b>It can still lose</b>, so always set the stop.</p>"," Always set the stop.</p>")
cut("${CV?pick.n===GOLD?'This rule was tested on 9 years","</p>`;\n  wire(I,pick","Keep the stop where it is, and keep the size the same.")
rep("In 9 years of past ${MK==='gold'?'gold ':''}prices, this rule ${fpast()}. Use it to practise, not to make money.","In 9 years of past ${MK==='gold'?'gold ':''}prices, this style ${fpast()}. Use it to learn the steps.")
rep("so Swing is the style to follow.`","so Swing is the main style.`")
rep("'No trades yet. Practice trades do not count.'","'No trades yet.'")
rep("['Losing money','#e5484d'],['No clear profit',","['Came out behind','#e5484d'],['About even',")
rep("ADV=['Too few trades to say.','Best to skip. It slowly loses money.','Fine for demo practice. Do not expect a profit.','Promising. Keep testing it on demo.']","ADV=['','For learning the steps.','','Keep testing it.']")
rep(">Losing</text>",">Behind</text>");rep(">Just luck</text>",">About even</text>");rep(">Winning</text>",">Ahead</text>")
rep("'In the losing zone'","'Behind'");rep("'In the winning zone'","'Ahead'");rep("'In the luck zone'","'About even'")
rep("<b>Just luck:</b> a result this close to zero can easily happen by chance.","<b>About even:</b> a result this near zero can happen by chance.")
rep("${big2(n)}, so the number of wins alone does not tell you if it made money. From 8,134 first signals, 2016 to 2026. Each year was rated using only the years before it. Promising, but not proven yet.","From 8,134 first signals, 2016 to 2026. Each year was rated using only the years before it.")
rep("<li><b>Big study:</b> this site's own signals on real prices","<li><b>Big study:</b> the app's own signals on real market prices, not trades that someone placed with money. It runs")
rep(" demo balance and risks <b>"," balance and risks <b>")
cut('V.innerHTML=`<p style="margin:0 0 4px">Do ${all?',"\n const fold=","""V.innerHTML=`<h1>COUNTED, NOT GUESSED</h1><p class="sub" style="margin-bottom:0">${num(tot)} ${all?'':n+' '}signals, tested on real market prices.</p>`;""")
s,k=re.subn('Practising the steps','Learning the steps',s);assert k==2
rep('These keep each loss small. They cannot tell you which trades will win. This is for demo practice, not financial advice.','These keep each loss small. The app is for practice and learning, not financial advice.')
rep("${y==='swing'?` ${big2(n)}.`:","${y==='swing'?` ${big2(n)}.${all?' From 2005 to 2012, 63 of 100 won.':''}`:")
rep("CV?SN.map(card).join('')","CV?['swing','day','scalp'].map(card).join('')")
rep('<p class="soft" id="ver">','<p class="soft">Data provided by <a href="https://twelvedata.com" style="color:inherit">Twelve Data</a>. FX Scanner is run by Jave Virtual Assistance Services.</p><p style="display:flex;flex-wrap:wrap;gap:0 20px"><a href="../privacy.html" style="color:inherit;min-height:44px;display:inline-flex;align-items:center">Privacy</a><a href="../terms.html" style="color:inherit;min-height:44px;display:inline-flex;align-items:center">Terms</a><a href="../terms.html#refunds" style="color:inherit;min-height:44px;display:inline-flex;align-items:center">Refunds</a></p><p class="soft" id="ver">')
# ---- script
rep("'pls-'+k","'fxf-'+k",3);rep("'pls-'+q","'fxf-'+q",1);rep("'pls-up'","'fxf-up'",2)
cut('// ---------- Client view: chosen tabs',"const PAIRS=","""const CTAB=p=>['trade','score','guide'].includes(p),FREE=()=>CR.free||5,SHOP={open:false,packs:[{n:10,p:5,w:''},{n:30,p:12,w:''},{n:100,p:29,w:''}]};
let CR={paid:0,used:[],pop:[]};try{const c=JSON.parse(LS.get('cr')||'null');if(c&&Array.isArray(c.used)&&Array.isArray(c.pop)&&c.paid>=0)CR=c}catch{}
let psel=1;const crLeft=()=>Math.max(0,FREE()+(CR.exp&&Date.now()>CR.exp?0:CR.paid)-CR.used.length),sigKey=x=>x.n+x.next+x.s.dir;
const leftTxt=()=>{const l=crLeft();return!l?CR.paid?'No signals left':'No free signals left':`${l} ${CR.paid?'':'free '}signal${l>1?'s':''} left`},crSave=()=>{LS.set('cr',JSON.stringify(CR));nowBox()};
""")
rep("const OPENT=typeof CVT!=='undefined'&&CVT?null:(()=>","const OPENT=(()=>")
cut("const payBtns=()=>","function card(){",open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'free-pay.js')).read()+open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'free-more.js')).read())
rep("$('unl').onclick=()=>{if(crLeft()<1)return payPop();if(!CR.used.includes(k))CR.used.push(k);crSave();draw();cvDraw()};","$('unl').onclick=async()=>{if(await openSig(k,$('unl'))){man=0;draw();autoPick(true);$('card').scrollIntoView()}};")
rep("pick=!bl&&!stale&&ok[0]||null;","pick=!bl&&!stale&&(ok.find(x=>x.n===nwant)||ok[0])||null;")
rep("const fpick=()=>fstale()||fblock()?null:","const fpick=()=>fgood().find(x=>x.n===fwant)||fgood()[0]||null,fgood=()=>fstale()||fblock()?[]:")
rep("(a,b)=>b.s.risk/pip(b.n)-a.s.risk/pip(a.n))[0]||null;","(a,b)=>b.s.risk/pip(b.n)-a.s.risk/pip(a.n));")
rep("function flist(){","function flist(){nowBox();")
rep("function bline(){","function bline(){nowBox();")
cut(" if(tsig){const x="," const stale=Date.now()>nextCheckRaw(),bl=blocks()")
cut("$('cpats').innerHTML=","function news(){")
rep("if(p==='guide')cnow();if(p==='price')priceDraw();","if(p==='guide'){payGuide();pairTable()}")
rep("${sty==='scalp'?'Scalper':'Day'} is free practice.</b> It does not use your signals. It ","${sty==='scalp'?'Scalper':'Day'}: ${allF()?'every signal is open with your pack.':'1 free signal every day.'}</b> It ")
# Scalper and Day: 1 free signal each a day. The card asks first, and it shows the past result before the tap
rep(" const x=fpick();\n if(x){const d=x.s.dir,"," const x=fpick();\n if(x&&flockd(x)){fLock(I,x);bind();$('funl').onclick=()=>openFast(x,$('funl'));return}\n if(x){const d=x.s.dir,")
rep("sg=!t&&fpick()===x,","sg=!t&&fpick()===x&&!flockd(x),")
rep("CV?'No signal on this pair now. When there is one","flockd(x)?'This pair has a signal. Open it below to see its stop and target.':CV?'No signal on this pair now. When there is one")
rep("FD.map(x=>{const s=fstat(x),a=x.s.nlo","FD.map(x=>{const s=flockd(x)?{t:'Locked',why:'Has a signal you have not opened'}:fstat(x),a=x.s.nlo")
rep("<b>${q.n} strong signals</b><b class=\"p\">","<b>${q.n} strong signals${i&&CR.paid<10?' + 5':''}</b><b class=\"p\">")
s,k=re.subn(r'Crypto keeps its own score on the Crypto page\. ?','',s);assert k==1
rep("fetch('news.json?t='","fetch('../../news.json?t='")
# the pause switch: free/status.json can stop all new signals and show a message on every phone
rep("function blocks(now=Date.now()){\n","function blocks(now=Date.now()){\n if(PS.pause)return PS.msg;\n")
rep("function fblock(now=Date.now()){\n","function fblock(now=Date.now()){\n if(PS.pause)return{t:PS.msg};\n")
rep("const t=!navigator.onLine?","const t=PS.msg?PS.msg:!navigator.onLine?")
rep("loadNews();setInterval(loadNews,18e5);","loadNews();setInterval(loadNews,18e5);psLoad();setInterval(()=>{if(!document.hidden)psLoad()},3e5);")
cut("let AL=null;","// ---------- App: install","const alLine=()=>'';\n")
rep("choch:'CHoCH',gtrend:'Gold trend'","choch:'',gtrend:''")
rep("}alerts();\n","}\n")
rep("register('sw.js')","register('../sw.js')")
cut("if(CV){$('ownbox')","$('gjump').querySelectorAll");cut("if(CVT){$('cvbar')","const toC=")
HOW='<details open><summary style="min-height:44px;padding-top:9px"><b>1. Get your free API key</b></summary><ol style="padding-left:22px;margin:0 0 8px"><li>Open <a href="https://twelvedata.com/register" target="_blank" rel="noopener" style="color:#fff">twelvedata.com/register</a> and make a free account. No card is needed.</li><li>Confirm your email if they ask you to.</li><li>Open their <a href="https://twelvedata.com/account/api-keys" target="_blank" rel="noopener" style="color:#fff">API keys page</a>. Beside Secret key, tap Reveal or the copy button.</li></ol></details>'
WHY='<details style="margin-top:12px"><summary style="min-height:44px;padding-top:9px"><b>Why do I need this key?</b></summary><p>The app needs live prices to find signals. They come from Twelve Data, a separate price service. Your own free API key gives you your own daily share of prices, so other users never slow you down.</p><p style="margin:0">The key only reads prices. It cannot touch your money or your trading account.</p></details><p style="font-size:15px;margin:10px 0 0">The key is saved only in this browser. Do not send it to anyone, not even us.</p>'
for q in('k0','fk0'):rep('<p class="sub">Paste your free Twelve Data key to get live prices.</p><input id="'+q+'"','<p class="sub"><b>Stop guessing. Start scanning.</b> Connect the app to live prices once. It is free.</p><p><b>You get free:</b> 5 strong Swing signals to start, plus 2 more every day (1 Scalper and 1 Day).</p><p style="margin:0 0 6px"><button class="white" data-try="1">See a real signal first</button></p><p style="margin:0 0 16px">No key needed. It takes 30 seconds.</p>'+HOW+'<label for="'+q+'" style="display:block;font-weight:600;margin:8px 0 6px">2. Paste your Twelve Data key</label><input id="'+q+'"')
rep('<p style="margin-top:12px">No key yet? Get one at <a href="https://twelvedata.com/register" style="color:#fff">twelvedata.com/register</a>.</p>',WHY,2)
for x,y in(('Twelve Data key','Twelve Data API key'),('That key was not accepted','That API key was not accepted'),('paste your key again','paste your API key again'),('Add your price key below','Add your Twelve Data API key below')):
    assert x in s,x;s=s.replace(x,y)
# the Scorecard box for all pairs together: the numbers of all 8 pairs, the same as on the website
rep("const GS=n=>","const GA=n=>n===GOLD||PAST[n]?GS(n):{1:[70,.008],0:[65]},GS=n=>");rep("PREC[n]:GS(n)[g]","PREC[n]:GA(n)[g]");rep("PREC[n][0]:GS(n)[g][0]","PREC[n][0]:GA(n)[g][0]",2)
rep("100 trades ${m>0?'made':'lost'} about <b>${usd0(Math.abs(m))}</b>.</p>","${m===m?`100 trades ${m>0?'made':'lost'} about <b>${usd0(Math.abs(m))}</b>.`:'These came out behind.'}</p>")
rep("if(!$('p-news').hidden)news();","bigNews();")
# small pictures on the tabs
ICO={'trade':'<path d="M7 3v4M7 16v5M17 3v5M17 14v7"/><rect x="4" y="7" width="6" height="9" rx="1"/><rect x="14" y="8" width="6" height="6" rx="1"/>','score':'<path d="M4 20V11M12 20V4M20 20v-6"/>','guide':'<path d="M12 6c-2-1.600-5-2-8-2v14c3 0 6 .4 8 2 2-1.600 5-2 8-2V4c-3 0-6 .4-8 2zM12 6v14"/>'}
for q,w in(('trade','Forex'),('score','Scorecard'),('guide','Guide')):rep(f'<button data-p="{q}">{w}</button>',f'<button data-p="{q}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICO[q]}</svg>{w}</button>')
rep('nav button{flex:1 1 auto;','nav button{flex:1 1 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;')
rep("else if(h==='#app')page('guide');","else if(h==='#app')page('guide');else if(h==='#try')tryOut(0);")
rep("psLoad();setInterval(","psLoad();if(location.hash==='#try')tryOut(0);setInterval(")
# ---- Cora's proofreading of the clients' words, December 28, 2026
for a,b in(
("name:'Day trader'","name:'Day'"),("day:'Day trader'","day:'Day'"),("swing:'Swing trader'","swing:'Swing'"),("Choose Swing trader above","Choose Swing above"),
("Practise a trade","Practice a trade"),
("about ${Math.round(10*q[1]/q[0])} of every 10 won.","${Math.round(100*q[1]/q[0])} of 100 won."),
("so Swing is the main style.",""),
("in past tests, `:","in past tests.`:"),
("it is moving too little to cover the cost","it is moving too little to cover the cost"),
("In past prices, this rule '+fpast()","On past prices, it '+fpast()"),
("In 9 years of past ","Over 9 years of past "),
("you need to win about 70% to cover costs.","you need to win about 70% to break even."),
("It is the nearest to a signal.","It is the closest to a signal."),
("No trade right now. No pair has a strong signal.","No trade right now. No pair has a strong signal."),
("Proper trades start again after January 2.","Signals start again after January 2."),
("a result this near zero can happen by chance.","a result this close to zero can happen by chance."),
("From 8,134 first signals, 2016 to 2026. Each year was rated using only the years before it.","Based on 8,134 Swing signals, 2016 to 2026. Each year was rated using only the years before it."),
("Recent, your money over time","Recent results over time"),
("when the site holds them back","when the app holds them back"),
("moves about <b>2 times more</b> than on a normal day. A stop can be skipped, so do not open a trade just before big news.","moves about <b>twice as much</b> as on a normal day. The price can jump past a stop, so do not open a trade just before big news."),
("They usually move in opposite ways.","They usually move in opposite directions."),
("against 1.3% in 2012 to 2022","compared with 1.3% in 2012 to 2022"),
("The dollar here is rebuilt from its 5 main currencies.","The dollar is measured here against its 5 main currencies."),
("The Copy buttons save you from typing mistakes.","The Copy buttons help you avoid typing mistakes."),
("Put this site on your phone with its own icon and full screen.","Put the app on your phone, with its own icon and a full screen."),
("copy the steps straight away.","copy the steps right away."),
("so there we win more often instead.","so those trades win more often instead."),
("<th>On this site</th>","<th>In this app</th>"),
("These traders have nothing to do with this site.","These traders have nothing to do with this app."),
("Winning more when right than they lose when wrong","Winning more when right than losing when wrong"),
("In past tests, signals like this lost money. Skip them.","In past tests, signals like this came out behind or about even. Skip them."),
("What happened on old prices. It does not promise the future.","What happened on old prices. It is not a promise about the future."),
("FX Scanner is run by Jave","FX Pair Scanner is run by Jave"),
("The key is saved only in this browser. Do not send it to anyone, not even us.","The key itself stays in this browser. Do not send it to anyone, not even us."),
("It opens the pair, the direction and the numbers for MT5.","You will see the pair, the direction and the numbers for MT5."),
):
    if a not in s:print('NOT FOUND:',a);continue
    s=s.replace(a,b)
s=re.sub(r"\bCVT\b","false",s);s=re.sub(r"(?<![\w'])CV(?![\w'])","true",s)
i=s.index('<script>{')+8;j=s.index('</script></body>');js=s[i:j]
m=subprocess.run([os.environ.get('ESBUILD','esbuild'),'--minify','--target=es2020','--charset=utf8'],input=js,capture_output=True,text=True);assert m.returncode==0,m.stderr[:900]
s=s[:i]+m.stdout.strip().replace('</script','<\\/script')+s[j:]
# the moving logo at the top of the clients' app
m=subprocess.run([os.environ.get('ESBUILD','esbuild'),'--minify','--target=es2020','--charset=utf8'],input=open(R+'/logo.js').read(),capture_output=True,text=True);assert m.returncode==0,m.stderr[:900]
a='<script src="logo.js"></script>';assert s.count(a)==1;s=s.replace(a,'<script>'+m.stdout.strip()+'</script>')
open(R+'/free/logo.js','w').write(m.stdout) # the website uses the same one
s=re.sub(r'<!--.*?-->','',s,flags=re.S)
os.makedirs(R+'/free/app',exist_ok=True);open(R+'/free/app/index.html','w').write(s);print(len(s))
