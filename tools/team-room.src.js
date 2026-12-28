// The miniature office in the Team tab. Built into team-room.js with esbuild (source: tools/team-room.src.js).
import{RepeatWrapping,DoubleSide,AdditiveBlending,WebGLRenderer,Scene,PerspectiveCamera,HemisphereLight,DirectionalLight,MeshStandardMaterial,MeshBasicMaterial,Mesh,Group,Color,Vector3,BoxGeometry,SphereGeometry,CapsuleGeometry,CylinderGeometry,TorusGeometry,PlaneGeometry,ConeGeometry,CanvasTexture,SRGBColorSpace,PCFSoftShadowMap,Float32BufferAttribute,Raycaster,Vector2}from'three';
import{RoundedBoxGeometry}from'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import{mergeGeometries}from'three/examples/jsm/utils/BufferGeometryUtils.js';
const PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const MAT=new MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0});
// one coloured part, moved into place; parts are joined so the phone draws few things
function P(g,c,x=0,y=0,z=0,o={}){g=g.index?g.toNonIndexed():g;if(o.s)g.scale(...o.s);if(o.rx)g.rotateX(o.rx);if(o.rz)g.rotateZ(o.rz);if(o.ry)g.rotateY(o.ry);g.translate(x,y,z);const k=new Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new Float32BufferAttribute(a,3));g.deleteAttribute('uv');return g}
const box=(w,h,d,r=.05)=>new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01)),ball=r=>new SphereGeometry(r,20,14),cap=(r,l)=>new CapsuleGeometry(r,l,4,12),cyl=(a,b,h,n=20)=>new CylinderGeometry(a,b,h,n);
const join=(L,cast=1,recv=1)=>{const m=new Mesh(mergeGeometries(L),MAT);m.castShadow=!!cast;m.receiveShadow=!!recv;return m};
const tex=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=4;return[c.getContext('2d'),t]};

// ---------- the people ----------
const LOOK={
 max:{shirt:'#5b4bb7',pants:'#26233a',skin:'#c98f64',hair:'#1f1715',cut:'short',extra:'glasses'},
 sage:{shirt:'#17855f',pants:'#3a4a45',skin:'#efc09a',hair:'#8d8f95',cut:'bun'},
 finn:{shirt:'#d06a28',pants:'#34507a',skin:'#f2c7a5',hair:'#a4532a',cut:'cap',extra:'beard'},
 luna:{shirt:'#c9457c',pants:'#4a2a4f',skin:'#a86b43',hair:'#1a1414',cut:'long'},
 leo:{shirt:'#8fbf2f',pants:'#2d3a4a',skin:'#c68a5e',hair:'#2b1a12',cut:'short',extra:'headset'},
 cora:{shirt:'#2f7fd0',pants:'#e4d9c8',skin:'#6f4429',hair:'#2a1812',cut:'curly',extra:'headset'},
 ace:{shirt:'#f7f5ef',pants:'#22304a',skin:'#d9a27c',hair:'#e9e6df',cut:'wild',extra:'glasses'},
 rex:{shirt:'#efeae2',pants:'#4b4642',skin:'#e0a982',hair:'#4a3a30',cut:'side',extra:'tie'}};
function person(id){const L=LOOK[id]||LOOK.max,R=new Group(),B=new Group(),leg=[],arm=[];R.add(B);
 const t=[P(cap(.25,.3),L.shirt,0,.9,0,{s:[1.06,1,.84]}),P(box(.46,.2,.36,.09),L.pants,0,.63,0)];
 if(L.extra==='tie')t.push(P(box(.085,.34,.03,.012),'#b52a35',0,.95,.222),P(box(.1,.07,.05,.02),'#8d1f29',0,1.13,.2));
 if(id==='max')t.push(P(box(.12,.4,.02,.01),'#f4efe8',0,.98,.214));
 if(id==='ace')t.push(P(box(.15,.44,.02,.01),'#1f6f78',0,.97,.214),P(box(.5,.34,.4,.09),'#f7f5ef',0,.6,-.02),P(box(.07,.1,.03,.01),'#e0a100',.17,1.02,.2));
 if(id==='finn')t.push(P(new TorusGeometry(.17,.06,8,18),'#b1561c',0,1.17,-.02,{rx:PI/2}));
 B.add(join(t));
 // head
 const H=new Group();H.position.y=1.24;const h=[P(cyl(.09,.1,.14),L.skin,0,0,0),P(ball(.33),L.skin,0,.33,0,{s:[1,1.02,.96]}),P(ball(.06),L.skin,.325,.31,0),P(ball(.06),L.skin,-.325,.31,0)];
 for(const s of[-1,1])h.push(P(ball(.04),'#1a1412',s*.12,.34,.302,{s:[1,1.25,.5]}),P(box(.1,.022,.02,.008),L.hair,s*.12,.44,.305,{rz:-s*.12}));
 h.push(P(new TorusGeometry(.065,.014,6,12,PI),'#7d3a30',0,.235,.302,{rz:PI}));
 const hr=L.hair;
 if(L.cut==='short')h.push(P(new SphereGeometry(.355,20,12,0,PI*2,0,PI*.46),hr,0,.36,-.03),P(box(.46,.12,.16,.05),hr,0,.6,.2));
 if(L.cut==='side')h.push(P(new SphereGeometry(.352,20,12,0,PI*2,0,PI*.45),hr,0,.36,-.035),P(box(.36,.1,.16,.05),hr,-.07,.61,.2,{rz:.22}));
 if(L.cut==='bun')h.push(P(new SphereGeometry(.355,20,12,0,PI*2,0,PI*.5),hr,0,.35,-.045),P(ball(.15),hr,0,.76,-.12));
 if(L.cut==='long')h.push(P(new SphereGeometry(.36,20,12,0,PI*2,0,PI*.5),hr,0,.35,-.04),P(box(.62,.62,.2,.1),hr,0,.12,-.24),P(new TorusGeometry(.35,.03,8,24,PI),'#f3c33c',0,.36,.02));
 if(L.cut==='wild'){h.push(P(new SphereGeometry(.35,20,12,0,PI*2,0,PI*.44),hr,0,.36,-.05));for(let i=0;i<13;i++){const a=PI*(.02+i/12*.96)+PI;h.push(P(new ConeGeometry(.1,.3,7),hr,Math.cos(a)*.33,.42+(i%3)*.09,Math.sin(a)*.3-.02,{rz:-Math.cos(a)*1.15,rx:Math.sin(a)*.9}))}for(let i=0;i<5;i++)h.push(P(new ConeGeometry(.1,.26,7),hr,(i-2)*.11,.72-Math.abs(i-2)*.035,-.02,{rz:-(i-2)*.28}));h.push(P(box(.2,.055,.05,.02),hr,0,.262,.315))}
 if(L.cut==='curly')for(let i=0;i<22;i++){const a=i*2.4,y=1-i/22*1.15,r=Math.sqrt(Math.max(0,1-y*y));const x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>.45&&y<.62)continue;h.push(P(new SphereGeometry(.15,10,8),hr,x*.31,.38+y*.31,z*.3-.05))}
 if(L.cut==='cap')h.push(P(new SphereGeometry(.355,20,10,0,PI*2,0,PI*.42),'#23303f',0,.38,-.01),P(cyl(.2,.2,.035),'#23303f',0,.51,.3,{s:[1.15,1,1]}),P(box(.6,.16,.12,.05),hr,0,.3,-.27));
 if(L.extra==='beard')h.push(P(ball(.2),hr,0,.14,.15,{s:[1.12,.62,.86]}),P(box(.13,.02,.03,.01),'#7d3a30',0,.215,.312));
 if(L.extra==='glasses')for(const s of[-1,1])h.push(P(new TorusGeometry(.085,.016,6,18),'#141211',s*.12,.34,.318));
 if(L.extra==='headset')h.push(P(new TorusGeometry(.44,.028,8,26,PI),'#f4f0ea',0,.36,-.02),P(cyl(.09,.09,.07),'#f4f0ea',.4,.32,0,{rz:PI/2}),P(cyl(.09,.09,.07),'#f4f0ea',-.4,.32,0,{rz:PI/2}));
 H.add(join(h));B.add(H);
 for(const s of[-1,1]){const T=new Group(),S=new Group();T.position.set(s*.125,.62,0);T.add(join([P(cap(.105,.17),L.pants,0,-.15,0)]));S.position.y=-.3;S.add(join([P(cap(.095,.12),L.pants,0,-.1,0),P(box(.18,.12,.3,.055),id==='finn'?'#f4f0ea':'#1d1917',0,-.26,.05)]));T.add(S);B.add(T);leg.push([T,S]);
  const A=new Group(),F=new Group();A.position.set(s*.3,1.1,0);A.add(join([P(cap(.082,.17),L.shirt,0,-.13,0)]));F.position.y=-.28;F.add(join([P(cap(.072,.12),id==='rex'||id==='max'||id==='ace'?L.shirt:L.skin,0,-.07,0),P(ball(.088),L.skin,0,-.2,0)]));A.add(F);B.add(A);arm.push([A,F])}
 // things they can hold (right hand)
 const mug=join([P(cyl(.075,.065,.14),'#fff8ee',0,0,0),P(cyl(.06,.06,.01),'#4a2c1a',0,.07,0),P(new TorusGeometry(.045,.014,6,12),'#fff8ee',.09,0,0)]),fold=join([P(box(.34,.44,.04,.015),'#e8b23a',0,0,0),P(box(.28,.36,.05,.01),'#fffaf0',.01,.02,0)]),can=join([P(cyl(.1,.12,.2),'#3aa39a',0,0,0),P(cyl(.02,.035,.24),'#3aa39a',0,.04,.17,{rx:1})]);
 for(const q of[mug,fold,can])q.visible=false;mug.position.set(0,-.27,.08);fold.position.set(.05,-.24,.12);can.position.set(0,-.3,.1);arm[1][1].add(mug,fold,can);
 const hit=new Mesh(new CylinderGeometry(.85,.85,2.6,8),new MeshBasicMaterial({visible:false}));hit.position.y=1;hit.userData.id=id;R.add(hit);
 return{id,R,B,H,leg,arm,mug,fold,can,hit,x:0,z:0,ry:0,ph:rnd(0,9),path:[],goal:null,until:0,seat:0,j:{}}}

// ---------- the trading floor ----------
const DX=[-4.5,-1.75,1,3.75],DZ=[-3.75,-.55],HOME={max:[1,1],sage:[0,0],finn:[1,0],luna:[2,0],cora:[2,1],rex:[0,1],ace:[3,0],leo:[3,1]},POD={x:6.05,z:-3.7};
const DESK=id=>{const[a,b]=HOME[id]||[0,0];return{k:'desk-'+id,x:DX[a],z:DZ[b]+.8,via:[DX[a],DZ[b]+1.6],ry:PI,pose:'type'}};
const WAIT=[[3.7,5.7],[3.7,4.5],[3.7,3.3],[2.5,5.1],[2.5,3.9],[1.4,5.6]].map(([x,z],i)=>({k:'w'+i,x,z,ry:PI/2,pose:'wait'}));
const SOFA=[3.05,4,4.95].map((z,i)=>({k:'s'+i,x:-6.72,z,via:[-5.8,z],ry:PI/2,pose:'sofa'}));
const FREE=[{k:'coffee',x:5.75,z:1.05,ry:PI/2,pose:'pour'},{k:'coffee2',x:5.65,z:2.05,ry:PI*.75,pose:'sip'},{k:'plant',x:-5.9,z:6.75,ry:-PI/2,pose:'water'},{k:'board',x:-6.4,z:-2.9,ry:-PI/2,pose:'point'},{k:'screen',x:-2.6,z:-5.6,ry:PI,pose:'point'},{k:'screen2',x:2.2,z:-5.6,ry:PI,pose:'point'},{k:'chat1',x:-1.9,z:2.9,ry:PI/2,pose:'chat'},{k:'chat2',x:-.75,z:2.9,ry:-PI/2,pose:'chat'},{k:'front',x:-1.6,z:6.2,ry:.6,pose:'stretch'},{k:'view',x:-6.3,z:.9,ry:-PI/2,pose:'sip'}];
const POD0={k:'pod',x:POD.x,z:POD.z,via:[POD.x,POD.z+1.45],ry:0,pose:'pod'};
const SOLID=[[DX[0]-1,DZ[0]-.45,DX[3]+1,DZ[0]+.45],[DX[0]-1,DZ[1]-.45,DX[2]+1,DZ[1]+.45],[POD.x-1,POD.z-1,POD.x+1,POD.z+1],[6.3,.3,7.5,2.9],[4.45,3.55,7.5,5.55],[-7.5,2.3,-6.4,5.7],[-5.05,3.5,-3.95,4.5],[-7.5,6.4,-6.5,7.5],[6.5,6.5,7.5,7.5],[-7.5,-7.5,-6.5,-6.5]];
const N=60,cell=v=>clamp(Math.floor((v+7.5)*4),0,N-1),mid=i=>(i+.5)/4-7.5,PAD=.24;
const blocked=(x,z)=>Math.abs(x)>7.2||Math.abs(z)>7.2||SOLID.some(([a,b,c,d])=>x>a-PAD&&x<c+PAD&&z>b-PAD&&z<d+PAD),GRID=Array.from({length:N*N},(_,i)=>blocked(mid(i%N),mid(i/N|0)));
const clear=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d*8);for(let i=1;i<n;i++)if(blocked(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)))return 0;return 1};
function near(x,z){let b=-1,m=1e9;for(let i=0;i<N*N;i++)if(!GRID[i]){const d=(mid(i%N)-x)**2+(mid(i/N|0)-z)**2;if(d<m){m=d;b=i}}return b}
function route(a,b){if(clear(a,b)&&!blocked(...a)&&!blocked(...b))return[b];const s=near(...a),e=near(...b),from=new Int32Array(N*N).fill(-1),q=[s];from[s]=s;for(let h=0;h<q.length&&from[e]<0;h++){const c=q[h],x=c%N,z=c/N|0;for(const[i,k]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=x+i,v=z+k,n=v*N+u;if(u<0||v<0||u>=N||v>=N||GRID[n]||from[n]>=0||(i&&k&&(GRID[z*N+u]||GRID[v*N+x])))continue;from[n]=c;q.push(n)}}
 if(from[e]<0)return[b];const p=[b];for(let c=e;c!==s;c=from[c])p.unshift([mid(c%N),mid(c/N|0)]);const o=[];let cur=a;for(let i=0;i<p.length;){let j=p.length-1;while(j>i&&!clear(cur,p[j]))j--;o.push(p[j]);cur=p[j];i=j+1}return o}

function office(S){const wall='#20283a',wall2='#1a2131',ink='#0d1119',steel='#59637a',wood='#6a4630',gold='#e2b13c',g=[],f=[],glow=[],lit=c=>new MeshBasicMaterial({color:c,toneMapped:false});
 f.push(P(box(15.7,.5,15.7,.1),'#0f131c',0,-.31,0));for(let x=0;x<10;x++)for(let z=0;z<10;z++)f.push(P(new BoxGeometry(1.485,.06,1.485),(x+z)%2?'#39435a':'#343d53',-6.75+x*1.5,-.03,-6.75+z*1.5));
 f.push(P(box(3,.03,5.2,.01),gold,3,.015,4.75),P(box(2.86,.034,5.06,.01),'#141a28',3,.016,4.75),P(box(3.4,.03,4.2,.01),'#1b2233',-5.1,.015,4));
 // walls with slim wood strips
 g.push(P(box(.3,5.3,15.3,.05),wall,-7.65,2.6,0),P(box(15.6,5.3,.3,.05),wall2,0,2.6,-7.65));for(let i=0;i<9;i++)g.push(P(box(.06,5.1,.16,.01),wood,-7.47,2.6,-7.2+i*.3));
 // trading desks: they all face the huge TV
 const own={max:'#7a68e0',sage:'#23b286',finn:'#f08a3c',luna:'#ea5f98',cora:'#4a9cf0',rex:'#c9c0b6',ace:'#25b9c6',leo:'#a4d63f'};
 for(const id in HOME){const x=DX[HOME[id][0]],z=DZ[HOME[id][1]];g.push(P(box(2.1,.08,.95,.03),'#1a1f2b',x,.88,z),P(box(1.9,.6,.05,.02),'#11151f',x,.55,z-.38));for(const a of[-.98,.98])g.push(P(box(.07,.86,.85,.02),steel,x+a,.43,z));glow.push([own[id],new BoxGeometry(2.1,.035,.03),x,.86,z+.485]);
  for(const a of[-.5,.5])g.push(P(box(.94,.58,.05,.02),ink,x+a,1.33,z-.2),P(box(.07,.24,.05,.01),steel,x+a,1.02,z-.24),P(box(.32,.02,.2,.01),steel,x+a,.93,z-.22));
  g.push(P(box(.62,.025,.2,.01),'#cfd5e0',x-.05,.935,z+.2),P(box(.1,.03,.15,.012),'#cfd5e0',x+.4,.935,z+.2),P(cyl(.055,.05,.13),own[id],x+.82,.985,z+.12),
   P(box(.56,.1,.54,.05),'#10141d',x,.52,z+.82),P(box(.54,.5,.09,.05),'#10141d',x,.92,z+1.12),P(cyl(.04,.04,.4),steel,x,.3,z+.82),P(cyl(.27,.29,.05),steel,x,.06,z+.82))}
 // coffee bar on the open side
 g.push(P(box(.8,.98,2.4,.04),'#151a26',6.95,.49,1.6),P(box(.9,.07,2.5,.03),'#d8dce4',6.95,1.0,1.6),P(box(.5,.58,.5,.05),'#b52a35',7.0,1.34,1.05),P(box(.2,.2,.34,.02),ink,6.74,1.24,1.05),P(cyl(.065,.055,.12),'#fff8ee',6.66,1.09,1.05));for(let i=0;i<3;i++)g.push(P(cyl(.065,.055,.13),['#f3c33c','#25b9c6','#fff8ee'][i],6.95,1.1,1.8+i*.24));glow.push([gold,new BoxGeometry(.03,.04,2.4),6.54,.9,1.6]);
 // leather sofa under the city window, glass table
 g.push(P(box(1,.36,3.1,.1),'#7d4a2c',-6.85,.32,4),P(box(.3,.95,3.1,.12),'#6b3e24',-7.22,.6,4),P(box(1,.6,.26,.1),'#6b3e24',-6.85,.42,2.46),P(box(1,.6,.26,.1),'#6b3e24',-6.85,.42,5.54),P(box(1.05,.06,1.05,.02),'#aebdd0',-4.5,.42,4));for(const a of[-.42,.42])for(const b of[-.42,.42])g.push(P(cyl(.03,.03,.4),gold,-4.5+a,.2,4+b));g.push(P(box(.5,.02,.36,.005),'#f2f4f8',-4.6,.46,3.9,{ry:.3}));
 // Joy's desk
 g.push(P(box(1.15,.12,2.1,.03),'#4a2c1c',5,.95,4.55),P(box(1.2,.03,2.16,.01),gold,5,.885,4.55),P(box(1,.86,.1,.02),'#3a2216',5,.45,3.62),P(box(1,.86,.1,.02),'#3a2216',5,.45,5.48),P(box(.07,.7,1.8,.02),'#3a2216',4.55,.5,4.55),P(box(.66,.12,.72,.05),'#141821',6,.58,4.55),P(box(.13,1.15,.72,.07),'#141821',6.34,1.12,4.55),P(cyl(.05,.05,.42),steel,6,.3,4.55),P(cyl(.32,.34,.05),steel,6,.06,4.55),P(box(.04,.44,.72,.015),ink,4.86,1.28,4.5),P(cyl(.12,.16,.04),steel,4.86,1.02,4.5),P(cyl(.02,.02,.5),gold,5.1,1.25,5.3),P(cyl(.1,.2,.2),gold,5.02,1.52,5.3));
 // plants in black pots
 for(const[x,z,k]of[[-7,6.95,1.1],[7,7,.85],[-7,-7,.9]]){g.push(P(cyl(.27*k+.05,.2*k+.04,.5*k),'#0f131b',x,.25*k,z));for(let i=0;i<9;i++){const a=i*.7,l=(.75+(i%3)*.22)*k;g.push(P(new SphereGeometry(.16*k,10,8),['#2f8a57','#3da068','#24724a'][i%3],x+Math.cos(a)*.26*k,.5*k+l*.62,z+Math.sin(a)*.26*k,{s:[.62,2.4,.62]}))}}
 // frames: the huge TV, the job screen and the window
 g.push(P(box(14.1,4.35,.14,.05),ink,0,2.85,-7.45),P(box(.12,2.25,3.9,.04),ink,-7.44,2.95,-2.75),P(box(.1,3.5,6.9,.03),ink,-7.46,2.75,3.2));
 S.add(join(f,0,1),join(g));
 const G0={};for(const[c,q,x,y,z]of[...glow,['#25b9c6',new BoxGeometry(.03,.05,15),-7.48,.05,0],['#25b9c6',new BoxGeometry(15,.05,.03),0,.05,-7.48]]){q.translate(x,y,z);(G0[c]=G0[c]||[]).push(q)}for(const c in G0)S.add(new Mesh(mergeGeometries(G0[c]),lit(c)));
 const pl=(t,w,h,x,y,z,ry)=>{const m=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({map:t,toneMapped:false}));m.position.set(x,y,z);m.rotation.y=ry;S.add(m);return m};
 const TW=1400,TH=370,[sc,st]=tex(TW,TH),[kc,kt]=tex(2048,64),[bc,bt]=tex(512,272),[nc,nt]=tex(256,80),[wc,wt]=tex(512,256),[mc,mt]=tex(192,120);
 pl(st,13.8,3.65,0,3.1,-7.36,0);pl(kt,13.8,.42,0,.98,-7.36,0);kt.wrapS=RepeatWrapping;kt.repeat.set(.62,1);
 pl(bt,3.7,2.05,-7.36,2.95,-2.75,PI/2);pl(wt,6.7,3.3,-7.4,2.75,3.2,PI/2);pl(nt,2.2,.7,3,.045,6.72,0).rotation.x=-PI/2;
 const mg=[];for(const id in HOME)for(const a of[-.5,.5]){const q=new PlaneGeometry(.88,.52);q.translate(DX[HOME[id][0]]+a,1.33,DZ[HOME[id][1]]-.17);mg.push(q)}mg.push(new PlaneGeometry(.66,.38).rotateY(PI/2).translate(4.885,1.28,4.5));S.add(new Mesh(mergeGeometries(mg),new MeshBasicMaterial({map:mt,toneMapped:false})));
 nc.fillStyle='#e2b13c';nc.fillRect(0,0,256,80);nc.fillStyle='#141a28';nc.font='800 62px "Sofia Sans Condensed","Arial Narrow",sans-serif';nc.textAlign='center';nc.textBaseline='middle';nc.fillText('JOY',128,44);nt.needsUpdate=true;
 // city outside
 const hr=new Date().getHours(),day=hr>=6&&hr<18,gr=wc.createLinearGradient(0,0,0,256);gr.addColorStop(0,day?'#6fb6e2':'#0a1230');gr.addColorStop(1,day?'#d6ecf5':'#2d2a55');wc.fillStyle=gr;wc.fillRect(0,0,512,256);if(!day){wc.fillStyle='#fff';for(let i=0;i<40;i++)wc.fillRect(i*97%512,i*41%110,2,2);wc.beginPath();wc.arc(410,46,20,0,7);wc.fill()}
 for(let i=0;i<17;i++){const h=70+(i*53%120),x=i*31;wc.fillStyle=day?['#7d99ad','#69879c','#8ca6b6'][i%3]:['#141a33','#10152b','#1a2140'][i%3];wc.fillRect(x,256-h,29,h);wc.fillStyle=day?'#b9d3e0':'#f3c33c';for(let y=0;y<h/14-1;y++)for(let k=0;k<3;k++)if((i*7+y*3+k*5)%4)wc.fillRect(x+4+k*8,262-h+y*14,4,7)}wc.fillStyle='#0d1119';for(const x of[126,254,382])wc.fillRect(x,0,5,256);wt.needsUpdate=true;
 // small desk screens
 mc.fillStyle='#0b1822';mc.fillRect(0,0,192,120);for(let i=0;i<13;i++){const h=18+(i*29%46),y=24+(i*37%40);mc.fillStyle=i*5%3?'#2fc08a':'#ef5a63';mc.fillRect(8+i*14,y,8,h);mc.fillRect(11+i*14,y-7,2,h+14)}mt.needsUpdate=true;
 // the huge TV: real 4-hour candles of your pairs when the app has them, one pair after the other
 let L=[],at=0,dr=1,C=[],v=90,off=0;const nextC=()=>{const o=v,c=clamp(v+rnd(-24,24),34,150);v=c;return[o,Math.max(o,c)+rnd(2,14),Math.min(o,c)-rnd(2,14),c]};for(let i=0;i<46;i++)C.push(nextC());
 const F='"Sofia Sans Condensed","Arial Narrow",sans-serif';
 const screen=()=>{const X=L[at],K=X?X.k:C,n=K.length,hi=Math.max(...K.map(k=>k[1])),lo=Math.min(...K.map(k=>k[2])),T=X?84:26,Y=p=>T+(hi-p)/(hi-lo||1)*(TH-T-26),w=(TW-(X?230:40))/n,m=Math.ceil(n*dr);
  sc.fillStyle='#071019';sc.fillRect(0,0,TW,TH);sc.strokeStyle='#15303a';sc.lineWidth=2;for(let y=T;y<TH;y+=(TH-T-26)/4){sc.beginPath();sc.moveTo(0,y);sc.lineTo(TW,y);sc.stroke()}
  for(let i=0;i<m;i++){const[o,h,l,c]=K[i],x=20+i*w;sc.fillStyle=c>=o?'#2bd394':'#ff5a66';sc.fillRect(x+w*.36,Y(h),Math.max(3,w*.12),Y(l)-Y(h));sc.fillRect(x+w*.1,Y(Math.max(o,c)),w*.66,Math.max(5,Math.abs(Y(o)-Y(c))))}
  sc.strokeStyle='#f3c33c';sc.lineWidth=6;sc.lineJoin='round';sc.beginPath();for(let i=6;i<m;i++){let a=0;for(let j=i-6;j<=i;j++)a+=K[j][3]/7;const x=20+i*w+w*.42;i===6?sc.moveTo(x,Y(a)):sc.lineTo(x,Y(a))}sc.stroke();
  if(X){const y=clamp(Y(K[n-1][3]),T+20,TH-34);sc.setLineDash([14,12]);sc.strokeStyle='#8fb3c4';sc.lineWidth=3;sc.beginPath();sc.moveTo(0,y);sc.lineTo(TW-206,y);sc.stroke();sc.setLineDash([]);sc.fillStyle=X.up?'#17a673':'#e0404c';sc.fillRect(TW-204,y-34,204,68);sc.fillStyle='#fff';sc.textAlign='center';sc.textBaseline='middle';sc.font=`800 58px ${F}`;sc.fillText(X.now,TW-102,y+3);sc.textAlign='left';sc.fillStyle='#fff';sc.font=`800 78px ${F}`;sc.fillText(X.n,22,44);const nw=sc.measureText(X.n).width;sc.fillStyle='#8fb3c4';sc.font=`600 50px ${F}`;sc.fillText('4 hours',48+nw,48)}
  st.needsUpdate=true};
 const ticker=()=>{kc.fillStyle='#04080d';kc.fillRect(0,0,2048,64);kc.font=`800 50px ${F}`;kc.textBaseline='middle';kc.textAlign='left';let x=14;const T=L.length?L:['FX PAIR SCANNER','DEMO PRACTICE','SMALL RISK','STOP FIRST'].map(n=>({n}));for(let i=0;x<2048;i++){const q=T[i%T.length];if(x+kc.measureText(q.n+(q.now?'▲  '+q.now:'')).width+14>2048)break;kc.fillStyle='#f3c33c';kc.fillText(q.n,x,35);x+=kc.measureText(q.n).width+14;if(q.now){kc.fillStyle=q.up?'#2bd394':'#ff5a66';kc.fillText((q.up?'▲ ':'▼ ')+q.now,x,35);x+=kc.measureText('▲ '+q.now).width}x+=46}kt.needsUpdate=true};
 screen();ticker();let hold=0;
 return{tick(dt){off+=dt*.035;kt.offset.x=off%1;if(L.length){if(dr<1){dr=Math.min(1,dr+dt*.9);screen()}else if((hold+=dt)>7){hold=0;at=(at+1)%L.length;dr=.15;screen()}}else if((hold+=dt)>1.1){hold=0;C.shift();C.push(nextC());screen()}},
  tv(q){q=q.filter(x=>x.k.length>9);const same=L.length===q.length;L=q;at=same?at:0;dr=same?1:.15;screen();ticker()},
  board(n){bc.fillStyle='#0a121b';bc.fillRect(0,0,512,272);[['#f0b429',n.joy],['#ff5a66',n.fix],['#2bd394',n.team]].forEach(([c,k],i)=>{const x=14+i*166;bc.fillStyle=c;bc.fillRect(x,14,152,14);for(let q=0;q<Math.min(8,k);q++){const y=40+q*28;bc.fillStyle='#182635';bc.fillRect(x,y,152,22);bc.fillStyle=c;bc.fillRect(x,y,7,22);bc.fillStyle='#7f97a8';bc.fillRect(x+16,y+8,70+(q*37%50),6)}});bt.needsUpdate=true}}}

// ---------- Ace's time machine ----------
function machine(S){const R=new Group(),cy='#35e0ee';R.position.set(POD.x,0,POD.z);S.add(R);const g=[P(cyl(1,1.08,.16,36),'#2a3246',0,.08,0),P(cyl(.82,.82,.05,36),'#0d1119',0,.18,0),P(cyl(1,.86,.22,36),'#2a3246',0,2.86,0),P(cyl(.5,.72,.2,28),'#59637a',0,3.06,0),P(ball(.16),'#e2b13c',0,3.28,0)];
 for(let i=0;i<4;i++){const a=PI/4+i*PI/2;g.push(P(cyl(.05,.05,2.6,10),'#8f9ab0',Math.cos(a)*.93,1.5,Math.sin(a)*.93))}g.push(P(box(.3,.95,.3,.04),'#2a3246',1.12,.5,.95),P(box(.36,.06,.34,.02),'#59637a',1.12,1,.95,{rx:.3}),P(cyl(.03,.03,.2,8),'#8f9ab0',1.05,1.12,.95),P(ball(.055),'#b52a35',1.05,1.24,.95));R.add(join(g));
 const lit=o=>new MeshBasicMaterial({color:cy,toneMapped:false,...o}),ring=[0,1,2].map(i=>{const m=new Mesh(new TorusGeometry(.98,.035,8,40),lit());m.rotation.x=PI/2;m.position.y=.7+i*.8;R.add(m);return m}),glass=new Mesh(new CylinderGeometry(.84,.84,2.55,32,1,true),lit({transparent:true,opacity:.14,side:DoubleSide,depthWrite:false}));glass.position.y=1.5;R.add(glass);
 const beam=new Mesh(new CylinderGeometry(.7,.7,2.5,24,1,true),lit({color:'#dffcff',transparent:true,opacity:0,side:DoubleSide,depthWrite:false,blending:AdditiveBlending}));beam.position.y=1.5;R.add(beam);
 const[c,t]=tex(256,96),sg=new Mesh(new PlaneGeometry(1.7,.64),new MeshBasicMaterial({map:t,toneMapped:false}));sg.position.set(.35,3.78,.35);sg.rotation.y=PI/4;R.add(sg);const bk=new Mesh(new BoxGeometry(1.8,.74,.06),new MeshBasicMaterial({color:'#0d1119'}));bk.position.set(.32,3.78,.32);bk.rotation.y=PI/4;R.add(bk);let shown='';
 const year=y=>{y=String(y);if(y===shown)return;shown=y;c.fillStyle='#061019';c.fillRect(0,0,256,96);c.fillStyle='#ffb52e';c.font='800 92px "Sofia Sans Condensed","Arial Narrow",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(y,128,53);t.needsUpdate=true};year(new Date().getFullYear());
 return{year,power:0,step(dt,T){const p=this.power;ring.forEach((m,i)=>{const s=1+Math.sin(T*(1.4+p*9)+i*2.1)*(.02+p*.05);m.scale.set(s,s,1);m.position.y=.7+i*.8+Math.sin(T*(1+p*7)+i*2.1)*(.04+p*.32);m.rotation.y=Math.sin(T*(1+p*6)+i)*p*.3});glass.material.opacity=.12+p*.2;beam.material.opacity=p*p*(.55+.2*Math.sin(T*22))}}}

function cat(){const R=new Group(),o='#e58a3a',w='#fff4e4',leg=[];R.add(join([P(cap(.13,.28),o,0,.3,0,{rx:PI/2}),P(ball(.15),o,0,.46,.3),P(ball(.07),w,0,.42,.42),P(new ConeGeometry(.06,.12,6),o,.09,.62,.29),P(new ConeGeometry(.06,.12,6),o,-.09,.62,.29),P(ball(.02),'#1a1412',.055,.49,.435),P(ball(.02),'#1a1412',-.055,.49,.435)]));for(const[x,z]of[[.08,.16],[-.08,.16],[.08,-.16],[-.08,-.16]]){const g=new Group();g.position.set(x,.22,z);g.add(join([P(cap(.04,.12),w,0,-.11,0)]));R.add(g);leg.push(g)}const t=new Group();t.position.set(0,.36,-.26);t.add(join([P(cap(.035,.34),o,0,.17,-.05,{rx:-.3})]));R.add(t);return{R,leg,t,x:-3,z:6,ry:0,path:[],until:0,ph:0}}

export function createRoom(el,opt={}){
 const cv=document.createElement('canvas'),lab=document.createElement('div');lab.className='tlab';lab.setAttribute('aria-hidden','true');cv.setAttribute('role','img');cv.setAttribute('aria-label','A small office with the people of the FX Scanner team');el.append(cv,lab);
 const G=new WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'low-power'});G.shadowMap.enabled=true;G.shadowMap.type=PCFSoftShadowMap;G.setPixelRatio(Math.min(2,devicePixelRatio||1));
 const S=new Scene(),cam=new PerspectiveCamera(16,1,4,220);S.add(new HemisphereLight('#e9f0ff','#5b6684',2.3));const sun=new DirectionalLight('#fff3e2',2.7);sun.position.set(8,18,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-11.5,right:11.5,top:11,bottom:-11,near:4,far:46});sun.shadow.radius=4;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;S.add(sun);
 const off=office(S),TMx=machine(S),men=new Map(),K=cat();S.add(K.R);
 let W=0,H=0,az=PI/4,tgt=new Vector3(0,.5,0),zoom=1,sel=null,seen=1,paused=!!opt.paused,raf=0,last=0,T=0,tk=0;const taken=new Map();
 const fit=()=>{W=el.clientWidth;H=el.clientHeight;if(!W||!H)return;G.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();draw(0)};
 const free=L=>{const l=L.filter(s=>!taken.has(s.k));return l[Math.random()*l.length|0]||L[0]};
 function choose(p){if(rd&&p===rd.p)return;taken.forEach((v,k)=>{if(v===p.id)taken.delete(k)});let s,d;const s0=p.goal&&p.goal.k;p.turn=(p.turn||0)+1;
  if(p.st==='working'){s=p.turn%4===0?free(FREE.filter(q=>q.pose==='point')):DESK(p.id);d=s.pose==='type'?rnd(16,28):rnd(4,7)}
  else if(p.st==='joy'){if(p.turn%3===0){s=free(FREE.filter(q=>q.k!==s0));d=rnd(3,6)}else{s=WAIT.find(q=>!taken.has(q.k))||WAIT[5];d=rnd(11,20)}}
  else if(p.st==='done'){s=free(FREE.filter(q=>q.k!==s0));d=rnd(5,9)}
  else{s=p.turn%3===0?free(FREE.filter(q=>q.pose!=='point')):free(SOFA);d=s.pose==='sofa'?rnd(14,26):rnd(4,8)}
  taken.set(s.k,p.id);const a=[p.x,p.z],o=[];let from=a;if(p.goal&&p.goal.via&&Math.hypot(p.x-p.goal.x,p.z-p.goal.z)<.3){o.push(p.goal.via);from=p.goal.via}
  if(s.k===s0){p.until=T+d;return}o.push(...route(from,s.via||[s.x,s.z]));if(s.via)o.push([s.x,s.z]);p.path=o;p.goal=s;p.dur=d;p.until=0}
 // the ride: walk in, spin up, vanish, years run back, return
 let rd=null;function trip(dt){if(!rd){TMx.power=Math.max(0,TMx.power-dt*1.5);return}const p=rd.p,Y=new Date().getFullYear();if(rd.s===0){if(!p.path.length&&p.goal===POD0){rd.s=1;rd.t=0}return}rd.t+=dt;const t=rd.t,q=rd.y;
  if(t<1.3){TMx.power=Math.min(1,t/1.3);p.fade=1}else if(t<1.7)p.fade=1-(t-1.3)/.4;else if(t<4.4){p.fade=0;TMx.power=1;TMx.year(Math.round(lerp(Y,q,clamp((t-1.7)/1.9,0,1))))}else if(t<6)TMx.year(Math.round(lerp(q,Y,clamp((t-4.4)/1.3,0,1))));else if(t<6.4){TMx.year(Y);p.fade=(t-6)/.4}else{p.fade=1;rd=null;p.until=0;choose(p)}}
 function ride(y){const p=men.get('ace');if(!p||rd)return;rd={p,y,s:0,t:0};taken.forEach((v,k)=>{if(v===p.id)taken.delete(k)});const o=[];let from=[p.x,p.z];if(p.goal&&p.goal.via&&Math.hypot(p.x-p.goal.x,p.z-p.goal.z)<.3){o.push(p.goal.via);from=p.goal.via}p.path=[...o,...route(from,POD0.via),[POD0.x,POD0.z]];p.goal=POD0;p.dur=1e9;p.until=0;p.slip=T+30;wake()}
 const turn=(a,b,t)=>{let d=(b-a+PI)%(2*PI);if(d<0)d+=2*PI;return a+(d-PI)*t};
 function step(p,dt){p.ph+=dt;let mv=0;if(p.path.length){const[x,z]=p.path[0],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),v=(rd&&rd.p===p?2.6:1.25)*dt;if(d<=v){p.x=x;p.z=z;p.path.shift();if(!p.path.length)p.until=T+p.dur}else{p.x+=dx/d*v;p.z+=dz/d*v;p.ry=turn(p.ry,Math.atan2(dx,dz),Math.min(1,dt*9))}mv=1;p.wk=(p.wk||0)+dt*8.5;
   // if two people block each other for a moment, one of them simply slips past
   p.far=(p.far||0)+dt;if(p.far>.8){if(p.mk&&Math.hypot(p.x-p.mk[0],p.z-p.mk[1])<.5)p.slip=T+2;p.mk=[p.x,p.z];p.far=0}
   if(!(p.slip>T))for(const q of men.values())if(q!==p&&!q.seat){const a=p.x-q.x,b=p.z-q.z,m=Math.hypot(a,b);if(m<.62&&m>.001&&p.path.length&&!(p.path.length===1&&p.goal.via)){const u=(.62-m)*Math.min(1,dt*7),nx=p.x+(a/m+b/m*.6)*u,nz=p.z+(b/m-a/m*.6)*u;if(!blocked(nx,nz)){p.x=nx;p.z=nz}}}}
  else{p.ry=turn(p.ry,p.goal?p.goal.ry:0,Math.min(1,dt*7));if(p.until&&T>p.until)choose(p)}
  // pose: legs [hip,knee], arms [shoulder x,shoulder z,elbow], body and head
  const o={lh:0,lk:0,rh:0,rk:0,la:.06,lz:-.12,le:-.2,ra:.06,rz:.12,re:-.2,y:Math.sin(p.ph*2.1)*.008,b:0,hx:0,hy:Math.sin(p.ph*.7)*.22,hz:0},g=mv?'walk':p.goal?p.goal.pose:'',s=Math.sin,t=p.ph;p.seat=!mv&&(g==='type'||g==='sofa');
  const mug=p.st==='done'||p.st==='off';p.fold.visible=p.st==='joy'&&(mv||g==='wait');p.mug.visible=!p.fold.visible&&(g==='sip'||g==='chat'&&mug||mv&&mug&&p.goal.pose!=='water'||g==='sofa'&&p.id.charCodeAt(0)%2===1);p.can.visible=g==='water';
  if(mv){const w=s(p.wk);o.lh=-w*.62;o.rh=w*.62;o.lk=Math.max(0,s(p.wk+1.2))*.8;o.rk=Math.max(0,-s(p.wk+1.2))*.8;o.la=w*.6;o.ra=p.mug.visible||p.fold.visible?-.55:-w*.6;o.re=p.mug.visible||p.fold.visible?-1:-.35;o.le=-.35;o.y=Math.abs(s(p.wk))*.045;o.hy=0;o.b=.05}
  else if(g==='type'){o.lh=o.rh=-1.5;o.lk=o.rk=1.45;o.y=-.06;o.la=-.95+s(t*13)*.05;o.ra=-.95+s(t*13+2)*.05;o.lz=.12;o.rz=-.12;o.le=-.62+s(t*17)*.07;o.re=-.62+s(t*15+1)*.07;o.hx=.12+s(t*.9)*.05;o.hy=s(t*.5)*.16;o.b=.07}
  else if(g==='sofa'){o.lh=o.rh=-1.5;o.lk=1.35+s(t*2.2)*.22;o.rk=1.35+s(t*2.2+PI)*.22;o.y=-.12;o.la=-.5;o.le=-.7;o.ra=p.mug.visible?-.75-Math.max(0,s(t*.6)-.6)*1.2:-.5;o.re=p.mug.visible?-1.15:-.7;o.b=-.1;o.hx=.08;o.hy=s(t*.45)*.4}
  else if(g==='wait'){const w=s(t*.55+p.ph0)>.35;o.ra=-.7;o.re=-1.15;if(w){o.la=-2.75;o.lz=-.35+s(t*8)*.3;o.le=-.35;o.hz=s(t*4)*.05;o.y=Math.abs(s(t*4))*.03}else{o.la=-.1;o.b=s(t*1.3)*.02}o.hy=s(t*.6)*.3}
  else if(g==='sip'){const w=Math.max(0,s(t*.9));o.ra=-.75-w*.75;o.re=-1.25-w*.55;o.hx=-w*.12;o.la=.1}
  else if(g==='pour'){o.ra=-1.25+s(t*2)*.12;o.re=-.5;o.la=-.95;o.le=-.7;o.hx=.15}
  else if(g==='water'){o.ra=-1.15+s(t*1.6)*.12;o.re=-.35;o.hx=.12;o.b=.06}
  else if(g==='point'){const w=s(t*.8)>-.1;o.ra=w?-2.1+s(t*3)*.12:-.4;o.re=w?-.15:-1;o.rz=.15;o.hx=-.18;o.hy=s(t*.8)*.3}
  else if(g==='chat'){o.la=-.6+s(t*2.7)*.35;o.le=-.9+s(t*3.1)*.3;o.ra=p.mug.visible?-.7:-.6+s(t*2.2+1)*.3;o.re=-1.1;o.hx=s(t*3)*.06;o.hz=s(t*1.4)*.08;o.hy=s(t*.9)*.12}
  else if(g==='pod'){o.la=o.ra=-.15;o.hx=-.1;o.y=.17+TMx.power*.1}
  else if(g==='stretch'){const w=.5+.5*s(t*1.1);o.la=o.ra=-w*3;o.lz=-.2-w*.25;o.rz=.2+w*.25;o.b=-w*.08;o.y=w*.03}
  const k=dt?1-Math.exp(-dt*(mv?16:9)):1,j=p.j;for(const n in o)j[n]=j[n]===undefined?o[n]:lerp(j[n],o[n],k);
  p.leg[0][0].rotation.x=j.lh;p.leg[0][1].rotation.x=j.lk;p.leg[1][0].rotation.x=j.rh;p.leg[1][1].rotation.x=j.rk;p.arm[0][0].rotation.set(j.la,0,j.lz);p.arm[0][1].rotation.x=j.le;p.arm[1][0].rotation.set(j.ra,0,j.rz);p.arm[1][1].rotation.x=j.re;p.B.position.y=j.y;p.B.rotation.x=j.b;p.H.rotation.set(j.hx,j.hy,j.hz);p.R.position.set(p.x,0,p.z);p.R.rotation.y=p.ry;const fd=p.fade===undefined?1:Math.max(.001,p.fade);p.R.scale.set(fd,1+(1-fd)*.35,fd);p.R.visible=fd>.02}
 function stepCat(dt){K.ph+=dt;let mv=0;if(K.path.length){const[x,z]=K.path[0],dx=x-K.x,dz=z-K.z,d=Math.hypot(dx,dz),v=.95*dt;mv=1;if(d<=v){K.path.shift();if(!K.path.length)K.until=T+rnd(3,8)}else{K.x+=dx/d*v;K.z+=dz/d*v;K.ry=turn(K.ry,Math.atan2(dx,dz),Math.min(1,dt*8))}}else if(T>K.until){let x,z;do{x=rnd(-7,7);z=rnd(-6.8,7)}while(blocked(x,z));K.path=route([K.x,K.z],[x,z])}
  K.leg.forEach((l,i)=>l.rotation.x=mv?Math.sin(K.ph*13+(i%3?PI:0))*.55:0);K.t.rotation.z=Math.sin(K.ph*2.6)*.5;K.R.position.set(K.x,0,K.z);K.R.rotation.set(mv?0:-.18,K.ry,0)}
 const v=new Vector3(),e=new Vector3(),dir=new Vector3();
 function look(dt){const p=sel&&men.get(sel),k=dt?1-Math.exp(-dt*4):1,z=p?2.7:1;zoom=lerp(zoom,z,k);v.set(p?p.x*.8:0,p?1.2:1.35,p?p.z*.8:0);tgt.lerp(v,k);const el0=.66;dir.set(Math.sin(az)*Math.cos(el0),Math.sin(el0),Math.cos(az)*Math.cos(el0));
  const t=Math.tan(cam.fov*PI/360),need=Math.max(11.55/(t*cam.aspect),10/t);cam.position.copy(tgt).addScaledVector(dir,need/zoom);cam.lookAt(tgt)}
 const tags=new Map();function labels(dt){const L=[];for(const p of men.values()){const b=tags.get(p.id);e.set(p.x,(p.seat?1.95:2.15),p.z).project(cam);L.push({b,p,out:Math.abs(e.x)>1.03||Math.abs(e.y)>1.05,x:clamp((e.x+1)/2*W,b.w/2+3,W-b.w/2-3),y:clamp((1-e.y)/2*H-5,10,H-8)})}
  L.sort((a,b)=>b.y-a.y);for(let i=0;i<L.length;i++)for(let n=0;n<6;n++){if(L[i].out)break;const h=L.slice(0,i).find(q=>!q.out&&Math.abs(q.x-L[i].x)<(q.b.w+L[i].b.w)/2+2&&Math.abs(q.y-L[i].y)<14);if(!h)break;L[i].y=h.y-14.5}
  for(const{b,p,x,y,out}of L){const on=rd&&rd.p===p;b.el.style.opacity=out||on&&p.fade===0?0:1;b.el.dataset.ts=on?'working':b.st;b.x=x;b.y=b.y===undefined||!dt?y:lerp(b.y,y,Math.min(1,dt*10));b.el.style.transform=`translate(${(b.x-b.w/2).toFixed(1)}px,${(Math.max(12,b.y)-12).toFixed(1)}px)`}}
 function draw(dt){if(!W)return;look(dt);G.render(S,cam);labels(dt)}
 function adv(dt){T+=dt;for(const p of men.values())step(p,dt);stepCat(dt);TMx.step(dt,T);trip(dt);off.tick(dt)}
 function loop(n){raf=0;if(!seen||document.hidden)return;const d=(n-last)/1e3;if(d<.03){raf=requestAnimationFrame(loop);return}last=n;const dt=Math.min(.08,d);if(!paused)adv(dt);draw(dt);if(!paused||Math.abs(zoom-(sel?2.7:1))>.002)raf=requestAnimationFrame(loop)}
 const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}};
 new ResizeObserver(fit).observe(el);new IntersectionObserver(E=>{seen=E[E.length-1].isIntersecting;if(seen)wake()}).observe(el);document.addEventListener('visibilitychange',wake);
 // drag to turn the room, tap a person to meet them
 let dn=null;cv.addEventListener('pointerdown',a=>{dn=[a.clientX,a.clientY,az,0];try{cv.setPointerCapture(a.pointerId)}catch{}});cv.addEventListener('pointermove',a=>{if(!dn)return;const d=a.clientX-dn[0];if(Math.abs(d)>6)dn[3]=1;if(dn[3]){az=clamp(dn[2]-d*.007,.12,1.45);wake();if(paused)draw(0)}});cv.addEventListener('pointercancel',()=>dn=null);
 const ray=new Raycaster();cv.addEventListener('pointerup',a=>{if(dn&&!dn[3]){const r=cv.getBoundingClientRect();ray.setFromCamera(new Vector2((a.clientX-r.left)/r.width*2-1,1-(a.clientY-r.top)/r.height*2),cam);const h=ray.intersectObjects([...men.values()].map(p=>p.hit))[0];pick(h?h.object.userData.id:null)}dn=null});
 function pick(id,quiet){sel=id&&men.has(id)&&(quiet||sel!==id)?id:null;tags.forEach((t,k)=>t.el.classList.toggle('on',k===sel));if(!quiet&&opt.onPick)opt.onPick(sel);wake()}
 const start=[[-1.6,6.2],[-3,2],[4,1.6],[.6,2],[4.6,2.2],[0,-5.6],[3.75,-2],[5.2,3]];
 return{set(M,n){M.forEach((m,i)=>{let p=men.get(m.id),t=tags.get(m.id);if(!p){p=person(m.id);p.ph0=i*1.9;[p.x,p.z]=start[i%7];men.set(m.id,p);S.add(p.R);const b=document.createElement('span');b.innerHTML='<i></i><b></b>';lab.append(b);tags.set(m.id,t={el:b,w:50})}
   t.st=m.st;t.el.dataset.ts=m.st;t.el.lastChild.textContent=m.name;t.w=t.el.offsetWidth||50;if(p.st!==m.st){p.st=m.st;p.turn=0;choose(p)}});off.board(n);fit();wake()},
  pick:id=>pick(id,1),ride,tv:q=>{off.tv(q);wake()},get riding(){return!!rd},pause(x){paused=x;wake()},get paused(){return paused},fit,wake,
  // for tests
  run(s){for(let i=0;i<s*30;i++)adv(1/30);draw(0)},state:()=>[...men.values()].map(p=>({id:p.id,st:p.st,x:+p.x.toFixed(2),z:+p.z.toFixed(2),pose:p.path.length?'walk':p.goal.pose,bad:p.path.length&&p.path.length>1&&blocked(p.x,p.z)&&!p.goal.via})),info:()=>G.info.render}}
