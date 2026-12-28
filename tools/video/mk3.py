# film3.html and short3.html from film2.html and short.html: same pictures, but the voice sets the pace
s=open('film2.html').read()
def r(a,b,n=1):
    global s;assert s.count(a)==n,(a[:60],s.count(a));s=s.replace(a,b)
r('src="data.js"></script>','src="data.js"></script><script src="v_m.js"></script>')
# new scene between "how we get the signals" and "open the app"
new='''<div class="s" id="s11"><h2 id="n0">We test famous<br>tricks too.</h2><h2 id="n1">All 7 lost<br>money.</h2><svg class="a" id="n2" style="left:0;top:330px" width="540" height="300"></svg><div class="a" id="n3" style="left:28px;right:28px;top:690px;font:600 28px/1.3 I">7 candle patterns, counted on real prices from 2012 to 2026.</div><div id="n4"></div><div class="a" id="n5" style="left:28px;right:28px;top:806px;font:600 28px/1.3 I;color:#ffcf5c">So our signals do not use them.</div></div>
'''
r('<div class="s" id="s4">',new+'<div class="s" id="s4">')
r('.cf{position','.rw{position:absolute;left:28px;right:28px;height:62px}.rw b{position:absolute;left:0;top:0;font:600 25px/1 I}.rw i{position:absolute;left:0;bottom:0;height:30px;background:#ff6b70;border-radius:0 5px 5px 0}.rw u{position:absolute;bottom:0;font:800 32px/1 S;text-decoration:none}.cf{position')
a=s.index('const S=[');b=s.index('\n',a)
s=s[:a]+'''const VS=V_.scenes,S=VS.map((x,i)=>i?x.a:0),END=V_.D,at=(i,j)=>VS[i].s[j][0]-S[i],en=(i,j)=>VS[i].s[j][1]-S[i];
// each scene plays its picture in pieces: [when, from, to, speed]. Between pieces the picture waits for the voice.
const PL=[
 [[0,0,1.3,1],[at(0,1)-.25,1.3,4.1,.95]],
 [[at(1,0)+1.55,.3,.8,1],[at(1,0)+2.2,.8,1.25,1],[at(1,0)+2.75,1.25,1.9,1]],
 [[at(2,1)-.1,.7,1.1,1],[at(2,2)-.1,1.9,2.3,1],[at(2,3)-.1,3.1,3.5,1],[at(2,4)-.1,4.2,4.6,1]],
 [[0,0,99,1]],
 [[at(4,1),1.1,2.5,.8]],
 [[.1,.4,1.3,.8],[en(5,0)-1.2,1.45,2.4,1],[at(5,1)+1.1,3.2,4.2,.55]],
 [[.2,.2,1.2,1],[at(6,1)-.2,1.2,2.6,.9],[at(6,2)-.3,2.8,4.3,.9],[at(6,3)-.1,4.6,5.7,1]],
 [[.2,.4,3,.72],[at(7,1)+.3,3.15,3.75,1],[at(7,1)+1.35,4.0,5.2,1]],
 [[at(8,1)+1.2,.4,1.45,.7],[at(8,2),1.5,2.4,.8],[at(8,3),2.4,2.75,1],[at(8,3)+2.1,2.9,3.2,1]],
 [[at(9,0)+1.3,.35,.75,1],[at(9,1),1.1,1.5,1],[at(9,2),1.75,2.15,1],[at(9,3),2.4,2.8,1],[at(9,4),3.05,3.45,1],[at(9,5),3.9,4.3,1]],
 [[0,.1,1.2,1]]];
const warp=(i,u)=>{let v=PL[i][0][1];for(const[w,f,t,p]of PL[i])if(u>=w)v=Math.min(t,f+(u-w)*p);return v};let U=0;'''+s[b:]
r('const w=46,X=270,sh=t*70','const w=46,X=270,sh=U*34')
r('Math.sin(t*9+i*3)*7','Math.sin(U*6+i*3)*7')
a=s.index('const F=[');b=s.index("const q0=",a)
s=s[:a]+'''const BL=[['Morning and evening star',6],['Engulfing',13],['Three soldiers and crows',17],['Tweezers',19],['Inside bar',27],['Doji',29],['Hammer and shooting star',45]];
function s11(t){const sw=at(3,2)-.1,k=q(t,sw,sw+.3);op('n0',1-k);op('n1',k);op('n2',1-k);op('n3',O(q(t,at(3,1),at(3,1)+.4))*(1-k));op('n5',O(q(t,at(3,3),at(3,3)+.4)));
 $('n2').innerHTML=[0,1,2,3,4,5,6].map(i=>{const a=.35+i*.3,k=O(q(t,a,a+.5)),h=[90,150,60,120,40,8,70][i];return `<g opacity="${k}"><path d="M${54+i*72} ${150-h/2-40}V${150+h/2+50}" stroke="${i%2?'#ff6b70':'#35d39c'}" stroke-width="5"/><rect x="${32+i*72}" y="${150-h/2}" width="44" height="${h}" rx="4" fill="${i%2?'#ff6b70':'#35d39c'}"/></g>`}).join('');
 $('n4').innerHTML=BL.map(([n,v],i)=>{const a=sw+.25+i*.3,k=O(q(t,a,a+.6));return `<div class="rw" style="top:${234+i*72}px;opacity:${Math.min(1,k*3)}"><b>${n}</b><i style="width:${v/45*380*k}px"></i><u style="left:${v/45*380*k+10}px">-$${Math.round(v*k)}</u></div>`}).join('')+`<div class="a" style="left:28px;right:28px;top:746px;font-size:22px;color:#dcefe7;opacity:${k}">For every 100 trades, with $2.50 at risk on each</div>`}
const F=[s1,s2,s3,s11,s4,s5,s6,s7,s8,s9,s10],ID=[1,2,3,11,4,5,6,7,8,9,10];
function render(T){let key='';F.forEach((f,i)=>{const e=$('s'+ID[i]),a=S[i],b=S[i+1]||END+9,on=T>=a-.001&&T<b+.4;e.style.display=on?'':'none';if(on){U=T-a;const v=warp(i,U);f(v);const k=i?E(q(T,a,a+.4)):1;e.style.opacity=k;e.style.zIndex=i;e.style.background=i?'linear-gradient(#0f7552,#0a5a3f)':'';key+=i+':'+v.toFixed(4)+','+k.toFixed(3)+(i===2?U:'')+(i===0?U:'')+';'}});return key}
'''+s[b:]
r('Your first 10 strong signals are free','Free to start. Testers welcome.')
r('(1-a)*560','(1-a)*760')
r('if(x<-40||x>580)continue','if(x<-90||x>700)continue')
# ?safe=1 keeps every word away from the buttons and titles that YouTube and Facebook draw over a video
SAFE='''<script>if(/safe=1/.test(location.search)){document.head.insertAdjacentHTML('beforeend','<style>.fitz{position:absolute;left:0;top:0;width:540px;height:960px;transform-origin:0 0;transform:translate(22px,42px) scale(.8)}.fitz svg{overflow:visible}.pan{border-radius:18px}#to{bottom:130px!important}#bd{height:159px!important}</style>');document.querySelectorAll('.s').forEach(e=>{const w=document.createElement('div');w.className='fitz';[...e.children].forEach(c=>{if(c.id==='bd'||c.id==='top'||/inset:\\s?0/.test(c.getAttribute('style')||''))return;w.append(c)});e.append(w)})}</script>'''
s=s.replace('<script>\nconst $=',SAFE+'<script>\nconst $=',1);assert 'safe=1' in s
open('film3.html','w').write(s)
# short videos
s=open('short.html').read()
r('src="data.js"></script>','src="data.js"></script><script>document.write(\'<script src="v_\'+(new URLSearchParams(location.search).get("v")||1)+\'.js"><\\/script>\')</script>')
r("const V={","const VS=V_.scenes,at=(i,j)=>VS[i].s[j][0];\nconst PLS={1:()=>[[0,0,3.3,.9],[VS[1].a,3.4,4,1],[at(1,1)-.3,4,6.55,.95],[at(1,1)+1.6,6.6,6.65,1],[at(1,2)-.1,7.6,8,1],[VS[2].a,11,12.6,.38],[at(2,1),12.8,13.2,1],[VS[3].a,14.6,16,1]],2:()=>[[0,0,2.55,.5],[VS[1].a,2.6,4.3,.75],[at(1,2),4.35,8.4,1.5],[at(1,3),8.4,11.1,1.6],[at(1,4)+.9,11.1,12.4,.8],[VS[2].a,16,17.4,1]],3:()=>[[0,0,3.15,.85],[VS[1].a,3.2,3.5,1],[at(1,0)+.5,3.6,6.15,.95],[at(1,1)-.1,6.2,6.4,1],[at(1,1)+2.3,7,7.4,1],[VS[2].a,9.6,11,.42],[at(2,2),11.8,12.2,1],[VS[3].a,14.8,16.2,1]]};\nconst V={")
r('function render(t){','const PL_=PLS[W]();function render(T){let t=0;for(const[w,f,z,p]of PL_)if(T>=w)t=Math.min(z,f+(T-w)*p);')
r("if(window.LT)LT.__at(t+.6)}","if(window.LT)LT.__at(T+.6);return T<4?'x'+T:'k'+t.toFixed(4)}")
r('The hammer and its twin, the shooting star. 9 markets, 2012 to 2026.','Hammer and shooting star, on 9 markets, from 2012 to 2026.')
r('<div class="a" style="left:0;right:0;top:0;height:146px;background:#141211"></div>','<div class="a" id="bd" style="left:0;right:0;top:0;height:146px;background:#141211"></div>')
SH='''<script>if(/safe=1/.test(location.search)){document.head.insertAdjacentHTML('beforeend','<style>.fitz{position:absolute;left:0;top:0;width:540px;height:960px;transform-origin:0 0;transform:translate(22px,32px) scale(.79)}#bd{height:159px!important}</style>');const W=(p,c)=>{const w=document.createElement('div');w.className='fitz';p.append(w);w.append(...c)};const g=i=>document.getElementById(i);W(g('e'),[...g('e').children]);W(document.body,[g('st')]);document.body.append(g('e'))}</script>'''
s=s.replace('<script>\nconst $=',SH+'<script>\nconst $=',1);assert 'safe=1' in s
open('short3.html','w').write(s)
