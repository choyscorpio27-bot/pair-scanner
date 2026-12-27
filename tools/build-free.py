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
rep('<meta charset="utf-8">','<meta charset="utf-8"><script>if(/github\\.io$/.test(location.hostname))location.replace("%sapp/"+location.search+location.hash)</script>'%NEW) # the old address opens the new one
rep('<title>FX Pair Scanner</title>','<title>FX Scanner</title>')
s,k=re.subn(r'<meta name="description" content="[^"]*">','<meta name="description" content="Forex practice app for demo accounts, with 10 free strong signals: BUY, SELL or WAIT, steps to copy into MT5, and an honest score.">',s);assert k==1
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
cut('<h3>Opening a strong signal</h3>','<h2 style="margin-top:30px">Settings</h2>','<h3>Your 10 free signals</h3><p>A strong Swing signal shows as <b>NEW SIGNAL</b>. Tap <b>Show this signal</b> to see the pair, the direction and the steps. That uses 1 of your 10 free signals, and it stays open on this phone. After 10, new strong signals need a paid pack.</p><p>WAIT, signals that are not strong, Scalper and Day are always free.</p>\n<h3 id="g-buy">Buy more signals</h3><div id="paybox"></div>\n')
rep('<button data-j="candles">Candles</button>','')
for q in('crypto','news','price','team','contacts'):s,k=re.subn(rf'<button data-p="{q}">[^<]*</button>','',s);assert k==1
cut('<div id="cvbar" hidden>','<dialog id="pay"')
rep('Forex and crypto trades are saved only in this browser.','Your trades are saved only in this browser.')
rep('<section id="p-style"><div class="in" style="padding-top:8px;padding-bottom:12px">','<section id="p-style"><div class="in" style="padding-top:10px;padding-bottom:12px"><div id="now" class="tr" role="status" style="margin-bottom:12px"></div>')
rep('It is free.</p>','Your first 10 strong signals are free.</p>',2)
# the same font files, one folder up
rep('url(free/fonts/','url(../fonts/',4)
# ---- the clients' words: confident, and each risk said once where it matters
rep('Demo practice only. About 3 of 10 strong signals lose, and one loss costs about two wins.','It opens the pair, the direction and the numbers for MT5.')
rep('<p class="sub">Demo only. ${CV?`Swing signal. ','<p class="sub">${CV?`Swing signal. ')
rep(" signal, demo only. ${CV?"," signal. ${CV?")
rep("`Rated strong. Strong signals won ${GS(b.n)[1][0]} of 100 in past tests.`","'Rated strong. The steps are below.'")
rep("% of your $${balance().toLocaleString('en-US')} demo. ${nOld()","% of your $${balance().toLocaleString('en-US')} balance. ${nOld()")
rep(" You are within your limits. <b>It can still lose</b>, so always set the stop.</p>"," Always set the stop.</p>")
cut("${CV?pick.n===GOLD?'This rule was tested on 9 years","</p>`;\n  wire(I,pick","Keep the stop where it is, and keep the size the same.")
rep("In 9 years of past ${MK==='gold'?'gold ':''}prices, this rule ${fpast()}. Use it to practise, not to make money.","In 9 years of past ${MK==='gold'?'gold ':''}prices, this style ${fpast()}. Use it to learn the steps.")
rep("so Swing is the style to follow.`","so Swing is the main style.`")
rep("'No trades yet. Practice trades do not count.'","'No trades yet.'")
rep("['Losing money','#e5484d'],['No clear profit',","['Came out behind','#e5484d'],['No clear profit yet',")
rep("ADV=['Too few trades to say.','Best to skip. It slowly loses money.','Fine for demo practice. Do not expect a profit.','Promising. Keep testing it on demo.']","ADV=['','For learning the steps.','','Keep testing it.']")
rep(">Losing</text>",">Behind</text>");rep(">Just luck</text>",">Too close to call</text>");rep(">Winning</text>",">Ahead</text>")
rep("'In the losing zone'","'Behind'");rep("'In the winning zone'","'Ahead'");rep("'In the luck zone'","'Too close to call'")
rep("<b>Just luck:</b> a result this close to zero can easily happen by chance.","<b>Too close to call:</b> a result this near zero can happen by chance.")
rep("${big2(n)}, so the number of wins alone does not tell you if it made money. From 8,134 first signals, 2016 to 2026. Each year was rated using only the years before it. Promising, but not proven yet.","From 8,134 first signals, 2016 to 2026. Each year was rated using only the years before it.")
rep("<li><b>Big study:</b> this site's own signals on real prices","<li><b>Big study:</b> the app's own signals on real market prices, not trades that someone placed with money. It runs")
rep(" demo balance and risks <b>"," balance and risks <b>")
rep('<p style="margin:0 0 4px">Do ${all?\'the\':n} signals make money?</p><h1>${k===3?\'YES, SO FAR\':k===2?\'NOT YET\':\'NO\'}</h1>','<p style="margin:0 0 4px">${all?\'All pairs\':n}</p><h1>THE RESULTS</h1>')
rep("""<p class="sub" style="margin-bottom:0">The big study checked ${num(tot)} past trades. ${k===3?`${win.join(' and ')} made a clear profit. Keep testing on demo.`:'No style made a clear profit after fees. Use them for demo practice only.'}</p>`;""","""<p class="sub">${num(tot)} signals, tested on real market prices with fees taken out. ${all?'Strong Swing signals came out slightly ahead from 2016 to 2026, and behind from 2005 to 2012.':k===3?`${win.join(' and ')} made a clear profit.`:k===2?'No style has a clear profit on this pair yet.':'Every style came out behind on this pair.'}</p><p>Every new signal is counted live, win or loss.</p><button class="white" id="sgo">See the signals</button>`;$('sgo').onclick=()=>document.querySelector('nav [data-p=trade]').click();""")
s,k=re.subn('Practising the steps','Learning the steps',s);assert k==2
rep('These keep each loss small. They cannot tell you which trades will win. This is for demo practice, not financial advice.','These keep each loss small. The app is for practice and learning, not financial advice.')
rep("${y==='swing'?` ${big2(n)}.`:","${y==='swing'?` ${big2(n)}.${all?' On older prices, from 2005 to 2012, 63 of 100 won, and they came out behind.':''}`:")
rep("CV?SN.map(card).join('')","CV?['swing','day','scalp'].map(card).join('')")
rep('<p class="soft" id="ver">','<p class="soft">Data provided by <a href="https://twelvedata.com" style="color:inherit">Twelve Data</a>. FX Scanner is run by Jave Virtual Assistance Services.</p><p style="display:flex;flex-wrap:wrap;gap:0 20px"><a href="../privacy.html" style="color:inherit;min-height:44px;display:inline-flex;align-items:center">Privacy</a><a href="../terms.html" style="color:inherit;min-height:44px;display:inline-flex;align-items:center">Terms</a><a href="../terms.html#refunds" style="color:inherit;min-height:44px;display:inline-flex;align-items:center">Refunds</a></p><p class="soft" id="ver">')
# ---- script
rep("'pls-'+k","'fxf-'+k",2);rep("'pls-up'","'fxf-up'",2)
cut('// ---------- Client view: chosen tabs',"const PAIRS=","""const CTAB=p=>['trade','score','guide'].includes(p),FREE=10,SHOP={open:false,packs:[{n:10,p:5,w:''},{n:30,p:12,w:''},{n:100,p:29,w:''}]};
let CR={paid:0,used:[],pop:[]};try{const c=JSON.parse(LS.get('cr')||'null');if(c&&Array.isArray(c.used)&&Array.isArray(c.pop)&&c.paid>=0)CR=c}catch{}
let psel=1;const crLeft=()=>Math.max(0,FREE+(CR.exp&&Date.now()>CR.exp?0:CR.paid)-CR.used.length),sigKey=x=>x.n+x.next+x.s.dir;
const leftTxt=()=>{const l=crLeft();return!l?CR.paid?'No signals left':'No free signals left':`${l} ${CR.paid?'':'free '}signal${l>1?'s':''} left`},crSave=()=>{LS.set('cr',JSON.stringify(CR));nowBox()};
""")
rep("const OPENT=typeof CVT!=='undefined'&&CVT?null:(()=>","const OPENT=(()=>")
cut("const payBtns=()=>","function card(){",open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'free-pay.js')).read())
rep("$('unl').onclick=()=>{if(crLeft()<1)return payPop();if(!CR.used.includes(k))CR.used.push(k);crSave();draw();cvDraw()};","$('unl').onclick=async()=>{if(await openSig(k,$('unl')))draw()};")
rep("pick=!bl&&!stale&&ok[0]||null;","pick=!bl&&!stale&&(ok.find(x=>x.n===nwant)||ok[0])||null;")
rep("const fpick=()=>fstale()||fblock()?null:","const fpick=()=>fgood().find(x=>x.n===fwant)||fgood()[0]||null,fgood=()=>fstale()||fblock()?[]:")
rep("(a,b)=>b.s.risk/pip(b.n)-a.s.risk/pip(a.n))[0]||null;","(a,b)=>b.s.risk/pip(b.n)-a.s.risk/pip(a.n));")
rep("function flist(){","function flist(){nowBox();")
rep("function bline(){","function bline(){nowBox();")
cut(" if(tsig){const x="," const stale=Date.now()>nextCheckRaw(),bl=blocks()")
cut("$('cpats').innerHTML=","function news(){")
rep("if(p==='guide')cnow();if(p==='price')priceDraw();","if(p==='guide')payGuide();")
rep(" is free practice.</b> It does not use your signals. It "," is always free.</b> It does not use your 10 signals. It ")
s,k=re.subn(r'Crypto keeps its own score on the Crypto page\. ?','',s);assert k==1
rep("fetch('news.json?t='","fetch('../../news.json?t='")
cut("let AL=null;","// ---------- App: install","const alLine=()=>'';\n")
rep("choch:'CHoCH',gtrend:'Gold trend'","choch:'',gtrend:''")
rep("}alerts();\n","}\n")
rep("register('sw.js')","register('../sw.js')")
cut("if(CV){$('ownbox')","$('gjump').querySelectorAll");cut("if(CVT){$('cvbar')","const toC=")
HOW='<details open><summary style="min-height:44px;padding-top:9px"><b>1. Get your free API key</b></summary><ol style="padding-left:22px;margin:0 0 8px"><li>Open <a href="https://twelvedata.com/register" target="_blank" rel="noopener" style="color:#fff">twelvedata.com/register</a> and make a free account. No card is needed.</li><li>Confirm your email if they ask you to.</li><li>Open their <a href="https://twelvedata.com/account/api-keys" target="_blank" rel="noopener" style="color:#fff">API keys page</a>. Beside Secret key, tap Reveal or the copy button.</li></ol></details>'
WHY='<details style="margin-top:12px"><summary style="min-height:44px;padding-top:9px"><b>Why do I need this key?</b></summary><p>The app needs live prices to find signals. They come from Twelve Data, a separate price service. Your own free API key gives you your own daily share of prices, so other users never slow you down.</p><p style="margin:0">The key only reads prices. It cannot touch your money or your trading account.</p></details><p style="font-size:15px;margin:10px 0 0">The key is saved only in this browser. Do not send it to anyone, not even us.</p>'
for q in('k0','fk0'):rep('<p class="sub">Paste your free Twelve Data key to get live prices.</p><input id="'+q+'"','<p class="sub">Connect the app to live prices. You only do this once, and it is free.</p>'+HOW+'<label for="'+q+'" style="display:block;font-weight:600;margin:8px 0 6px">2. Paste your Twelve Data key</label><input id="'+q+'"')
rep('<p style="margin-top:12px">No key yet? Get one at <a href="https://twelvedata.com/register" style="color:#fff">twelvedata.com/register</a>.</p>',WHY,2)
for x,y in(('Twelve Data key','Twelve Data API key'),('That key was not accepted','That API key was not accepted'),('paste your key again','paste your API key again'),('Add your price key below','Add your Twelve Data API key below')):
    assert x in s,x;s=s.replace(x,y)
s=re.sub(r"\bCVT\b","false",s);s=re.sub(r"(?<![\w'])CV(?![\w'])","true",s)
i=s.index('<script>{')+8;j=s.index('</script></body>');js=s[i:j]
m=subprocess.run([os.environ.get('ESBUILD','esbuild'),'--minify','--target=es2020','--charset=utf8'],input=js,capture_output=True,text=True);assert m.returncode==0,m.stderr[:900]
s=s[:i]+m.stdout.strip().replace('</script','<\\/script')+s[j:]
s=re.sub(r'<!--.*?-->','',s,flags=re.S)
os.makedirs(R+'/free/app',exist_ok=True);open(R+'/free/app/index.html','w').write(s);print(len(s))
