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
# ---- page
rep('<title>FX Pair Scanner</title>','<title>FX Scanner</title>')
s,k=re.subn(r'<meta name="description" content="[^"]*">','<meta name="description" content="Forex practice app for demo accounts, with 10 free strong signals: BUY, SELL or WAIT, steps to copy into MT5, and an honest score.">',s);assert k==1
rep('href="manifest.webmanifest"','href="../manifest.webmanifest"');rep('href="icons/icon-192.png?v=2"','href="../icons/icon-192.png"');rep('href="icons/apple-180.png?v=2"','href="../icons/apple-180.png"')
rep('content="FX Pair Scanner">','content="FX Scanner">')
cut('<section id="p-price" hidden>','<section id="p-guide" hidden>','<section id="p-price" hidden></section>\n')
cut('<div id="candbox">','<h2 style="margin-top:30px" id="g-less">')
cut('<div id="ownbox">','<p class="soft" id="ver">')
cut('<div id="cryhow">','<h2 style="margin-top:30px">Settings</h2>')
cut('<h3>Opening a strong signal</h3>','<h2 style="margin-top:30px">Settings</h2>','<h3>Your 10 free signals</h3><p>A strong Swing signal shows as <b>NEW SIGNAL</b>. Tap <b>Show this signal</b> to see the pair, the direction and the steps. That uses 1 of your 10 free signals, and it stays open on this phone. After 10, new strong signals need a paid pack.</p><p>WAIT, signals that are not strong, Scalper and Day are always free.</p>\n')
rep('<button data-j="candles">Candles</button>','')
for q in('crypto','news','price'):s,k=re.subn(rf'<button data-p="{q}">[^<]*</button>','',s);assert k==1
cut('<div id="cvbar" hidden>','<dialog id="pay"')
rep('Forex and crypto trades are saved only in this browser.','Your trades are saved only in this browser.')
rep('</header>','</header><p id="beta" style="max-width:none;margin:2px 0 0;text-align:center;font-size:14px;color:var(--soft)">10 free strong signals</p>')
rep('It is free.</p>','Your first 10 strong signals are free.</p>',2)
# ---- script
rep("'pls-'+k","'fxf-'+k",2);rep("'pls-up'","'fxf-up'",2)
cut('// ---------- Client view: chosen tabs',"const PAIRS=","""const CTAB=p=>['trade','score','guide'].includes(p),FREE=10,SHOP={open:false,packs:[{n:10,p:5,w:''},{n:30,p:12,w:''},{n:100,p:29,w:''}]};
let CR={paid:0,used:[],pop:[]};try{const c=JSON.parse(LS.get('cr')||'null');if(c&&Array.isArray(c.used)&&Array.isArray(c.pop)&&c.paid>=0)CR=c}catch{}
let psel=1;const crLeft=()=>Math.max(0,FREE+CR.paid-CR.used.length),sigKey=x=>x.n+x.next+x.s.dir;
const leftTxt=()=>{const l=crLeft();return!l?'No free signals left':`${l} ${CR.paid?'':'free '}signal${l>1?'s':''} left`},crShow=()=>{const b=document.getElementById('beta');if(b)b.textContent=leftTxt()},crSave=()=>{LS.set('cr',JSON.stringify(CR));crShow()};crShow();
""")
rep("const OPENT=typeof CVT!=='undefined'&&CVT?null:(()=>","const OPENT=(()=>")
cut("function priceDraw(){","function card(){")
rep("crSave();draw();cvDraw()}","crSave();draw()}")
cut("const f=B.querySelector('[data-fake]')","\n","}")
rep("Your 3 free signals are used","Your 10 free signals are used")
rep("Choose a pack to open the next strong signal. One payment, no monthly bill.","${SHOP.open?'Choose a pack to open the next strong signal.':'Paid packs are not open yet. This is what they will cost.'} One payment, no monthly bill. Scalper and Day stay free.")
rep('<button id="payall">See pricing</button>','');rep("$('payall').onclick=()=>{P.close();page('price')};","")
rep("For demo practice. No profit is promised. Time limits and refunds are on the Pricing page.","For demo practice. No profit is promised. The 10 and 30 packs last 12 months, and the 100 pack lasts 24. Full refund within 7 days if you have not opened a paid signal.")
cut(" if(tsig){const x="," const stale=Date.now()>nextCheckRaw(),bl=blocks()")
cut("$('cpats').innerHTML=","function news(){")
rep("if(p==='guide')cnow();if(p==='price')priceDraw();","")
rep(" is free practice.</b> It does not use your signals. It "," is always free.</b> It does not use your 10 signals. It ")
s,k=re.subn(r'Crypto keeps its own score on the Crypto page\. ?','',s);assert k==1
rep("fetch('news.json?t='","fetch('../../news.json?t='")
cut("let AL=null;","// ---------- App: install","const alLine=()=>'';\n")
rep("choch:'CHoCH',gtrend:'Gold trend'","choch:'',gtrend:''")
rep("}alerts();\n","}\n")
rep("register('sw.js')","register('../sw.js')")
cut("if(CV){$('ownbox')","$('gjump').querySelectorAll");cut("if(CVT){$('cvbar')","const toC=")
s=re.sub(r"\bCVT\b","false",s);s=re.sub(r"(?<![\w'])CV(?![\w'])","true",s)
i=s.index('<script>{')+8;j=s.index('</script></body>');js=s[i:j]
m=subprocess.run([os.environ.get('ESBUILD','esbuild'),'--minify','--target=es2020','--charset=utf8'],input=js,capture_output=True,text=True);assert m.returncode==0,m.stderr[:900]
s=s[:i]+m.stdout.strip().replace('</script','<\\/script')+s[j:]
s=re.sub(r'<!--.*?-->','',s,flags=re.S)
os.makedirs(R+'/free/app',exist_ok=True);open(R+'/free/app/index.html','w').write(s);print(len(s))
