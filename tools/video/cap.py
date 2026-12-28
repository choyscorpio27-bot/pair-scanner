import sys,json,datetime as dt;sys.path.insert(0,'/home/claude/work')
import e2e as E
from playwright.sync_api import sync_playwright
U=dt.UTC;O='/home/claude/work/vid/';B={}
JS="q=>[...document.querySelectorAll(q)].filter(e=>e.checkVisibility()).map(e=>{const r=e.getBoundingClientRect();return[e.tagName+' '+(e.id||'')+' '+(e.innerText||'').slice(0,50).replace(/\\n/g,' | '),Math.round(r.x),Math.round(r.y+scrollY),Math.round(r.width),Math.round(r.height)]})"
with sync_playwright() as p:
    def start(when):
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome');c=b.new_context(viewport={'width':360,'height':760},color_scheme='dark',device_scale_factor=3,timezone_id='Asia/Manila',service_workers='block');g=c.new_page();cur=[when.timestamp()];g.err=[]
        g.clock.install(time=when);g.route('**/api.twelvedata.com/**',lambda r:E.api(r,cur));g.route('**/api.github.com/**',lambda r:r.fulfill(json=[]))
        g.goto('http://localhost:8765/free/app/');g.evaluate("()=>{localStorage.setItem('fxf-key1','t')}");g.reload();[E.adv(g,cur,5) for _ in range(8)];return b,g,cur
    def sh(g,n):g.add_style_tag(content='nav,#toast,.toast{visibility:hidden!important}#warn{display:none!important}');g.wait_for_timeout(200);g.screenshot(path=O+n+'.png',full_page=True);B[n]=g.evaluate(JS,'main button,main h1,main h2,#card,.steps li,nav,main .panel,main select');print(n,g.evaluate('document.documentElement.scrollHeight'))
    b,g,c=start(dt.datetime(2026,9,17,8,20,5,tzinfo=U));sh(g,'wait');b.close()
    b,g,c=start(dt.datetime(2026,9,7,9,3,tzinfo=U));sh(g,'lock');g.click('#unl');sh(g,'sig');print(g.inner_text('main')[:1800]);g.click('#placed');sh(g,'open')
    b.close()
json.dump(B,open(O+'b.json','w'));
for n in B:
    print('==',n);[print(x) for x in B[n]]
D=E.D['GBP/JPY']['m15'];t0=dt.datetime(2026,9,7,9,0,tzinfo=U).timestamp()
st,tg=[float(x) for x in (sys.argv[1:3] or (0,0))]
