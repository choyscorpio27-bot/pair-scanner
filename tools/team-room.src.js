// The miniature office in the Team tab. Built into team-room.js with esbuild (source: tools/team-room.src.js).
import{WebGLRenderer,Scene,PerspectiveCamera,HemisphereLight,DirectionalLight,MeshStandardMaterial,MeshBasicMaterial,Mesh,Group,Color,Vector3,BoxGeometry,SphereGeometry,CapsuleGeometry,CylinderGeometry,TorusGeometry,PlaneGeometry,ConeGeometry,CanvasTexture,SRGBColorSpace,PCFSoftShadowMap,Float32BufferAttribute,Raycaster,Vector2}from'three';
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

// ---------- the office ----------
const DX=[-3.7,-1,1.7,4.4],DZ=[-3.6,-.5],HOME={max:[1,1],sage:[0,0],finn:[1,0],luna:[2,0],cora:[2,1],rex:[0,1],ace:[3,0]};
const DESK=id=>{const[a,b]=HOME[id]||[0,0];return{k:'desk-'+id,x:DX[a],z:DZ[b]-.78,via:[DX[a],DZ[b]-1.55],ry:0,pose:'type'}};
const WAIT=[[3.7,5.7],[3.7,4.5],[3.7,3.3],[2.5,5.1],[2.5,3.9],[1.4,5.6]].map(([x,z],i)=>({k:'w'+i,x,z,ry:PI/2,pose:'wait'}));
const SOFA=[3.05,4,4.95].map((z,i)=>({k:'s'+i,x:-6.78,z,via:[-5.85,z],ry:PI/2,pose:'sofa'}));
const FREE=[{k:'coffee',x:5.4,z:-6.05,ry:PI,pose:'pour'},{k:'coffee2',x:4.6,z:-1.9,ry:.5,pose:'sip'},{k:'plant',x:6.15,z:-.6,ry:PI/2,pose:'water'},{k:'board',x:-6.5,z:-1.9,ry:-PI/2,pose:'point'},{k:'screen',x:-.6,z:-6.4,ry:PI,pose:'point'},{k:'chat1',x:-1.8,z:2.5,ry:PI/2,pose:'chat'},{k:'chat2',x:-.65,z:2.5,ry:-PI/2,pose:'chat'},{k:'front',x:-1.6,z:6.2,ry:.6,pose:'stretch'},{k:'view',x:6.1,z:1.7,ry:.7,pose:'sip'},{k:'mid',x:4,z:.6,ry:.4,pose:'sip'}];
const SOLID=[[DX[0]-.86,DZ[0]-.45,DX[3]+.86,DZ[0]+.43],[DX[0]-.86,DZ[1]-.45,DX[2]+.86,DZ[1]+.43],[5.75,-3.75,6.95,-3.05],[4.6,-7.5,7.5,-6.6],[6.6,-1.05,7.5,-.15],[4.45,3.55,7.5,5.55],[-7.5,2.3,-6.4,5.7],[-5.05,3.5,-3.95,4.5],[-7.5,-7.5,-6.9,-6],[-7.5,.9,-6.6,1.7],[6.5,6.5,7.5,7.5]];
const N=60,cell=v=>clamp(Math.floor((v+7.5)*4),0,N-1),mid=i=>(i+.5)/4-7.5,PAD=.24;
const blocked=(x,z)=>Math.abs(x)>7.2||Math.abs(z)>7.2||SOLID.some(([a,b,c,d])=>x>a-PAD&&x<c+PAD&&z>b-PAD&&z<d+PAD),GRID=Array.from({length:N*N},(_,i)=>blocked(mid(i%N),mid(i/N|0)));
const clear=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d*8);for(let i=1;i<n;i++)if(blocked(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)))return 0;return 1};
function near(x,z){let b=-1,m=1e9;for(let i=0;i<N*N;i++)if(!GRID[i]){const d=(mid(i%N)-x)**2+(mid(i/N|0)-z)**2;if(d<m){m=d;b=i}}return b}
function route(a,b){if(clear(a,b)&&!blocked(...a)&&!blocked(...b))return[b];const s=near(...a),e=near(...b),from=new Int32Array(N*N).fill(-1),q=[s];from[s]=s;for(let h=0;h<q.length&&from[e]<0;h++){const c=q[h],x=c%N,z=c/N|0;for(const[i,k]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=x+i,v=z+k,n=v*N+u;if(u<0||v<0||u>=N||v>=N||GRID[n]||from[n]>=0||(i&&k&&(GRID[z*N+u]||GRID[v*N+x])))continue;from[n]=c;q.push(n)}}
 if(from[e]<0)return[b];const p=[b];for(let c=e;c!==s;c=from[c])p.unshift([mid(c%N),mid(c/N|0)]);const o=[];let cur=a;for(let i=0;i<p.length;){let j=p.length-1;while(j>i&&!clear(cur,p[j]))j--;o.push(p[j]);cur=p[j];i=j+1}return o}

const by=(L,x,z)=>L.map(q=>q.translate(x,0,z));
function office(S){const W='#2f6b5d',W2='#efe4d3',oak='#dcb98c',top='#f7f1e8',ink='#2a2522',g=[],f=[];
 f.push(P(box(15.7,.5,15.7,.14),'#3a302b',0,-.31,0));for(let i=0;i<15;i++)f.push(P(new BoxGeometry(.985,.06,15),['#d9b688','#d3ae7e','#dfbf94','#d6b283'][i*7%4],-7+i,-.03,0));
 f.push(P(cyl(1.75,1.75,.03,40),'#c7594f',-4.4,.015,4),P(cyl(1.5,1.5,.034,40),'#e9d3bd',-4.4,.016,4),P(box(3,.03,5.2,.01),'#38657d',3,.015,4.75),P(box(2.8,.034,5,.01),'#5b8ba4',3,.016,4.75));
 g.push(P(box(.3,3.7,15.3,.06),W,-7.65,1.8,0),P(box(15.6,3.7,.3,.06),W2,0,1.8,-7.65),P(box(.08,.22,15,.02),'#24544a',-7.47,.1,0),P(box(15,.22,.08,.02),'#d4c3ab',0,.1,-7.47));
 for(const z of DZ)for(const x of DX){if(x===DX[3]&&z===DZ[1])continue;g.push(P(box(1.72,.09,.86,.035),top,x,.9,z));for(const a of[-.76,.76])g.push(P(box(.09,.86,.72,.03),oak,x+a,.44,z));g.push(P(box(1.4,.34,.05,.02),oak,x,.68,z+.3),
  P(box(.5,.03,.34,.012),'#8f9499',x,.96,z-.12),P(box(.5,.34,.03,.012),'#b9bec3',x,1.12,z+.09,{rx:.22}),P(ball(.035),'#fff',x,1.13,z+.118),
  P(box(.52,.09,.5,.04),ink,x,.52,z-.78),P(box(.52,.56,.09,.04),ink,x,.9,z-1.05),P(cyl(.04,.04,.4),'#77706b',x,.3,z-.78),P(cyl(.26,.28,.05),'#77706b',x,.06,z-.78))}
 const own={max:'#5b4bb7',sage:'#17855f',finn:'#d06a28',luna:'#c9457c',cora:'#2f7fd0',rex:'#8a817c',ace:'#1f8a94'};for(const id in HOME){const[a,b]=HOME[id];g.push(P(cyl(.06,.05,.13),own[id],DX[a]+.58,1.01,DZ[b]-.1),P(box(.26,.05,.34,.02),own[id],DX[a]-.56,.97,DZ[b]-.05,{ry:.2}))}
 // coffee corner
{const G0=g.length;
 g.push(P(box(2.1,.95,.75,.05),'#7b4f35',3.75,.48,-4.55),P(box(2.2,.08,.84,.03),top,3.75,.98,-4.55),P(box(.5,.6,.45,.07),'#b52a35',3.4,1.32,-4.6),P(box(.34,.2,.3,.03),'#241c1a',3.4,1.22,-4.42),P(cyl(.07,.06,.12),'#fff8ee',3.4,1.09,-4.3));for(let i=0;i<3;i++)g.push(P(cyl(.07,.06,.13),['#f3c33c','#3aa39a','#c9457c'][i],4.05+i*.24,1.09,-4.5));
 by(g.slice(G0),2,-2.5)}
 // sofa, low table, shelf
 {const G1=g.length;
 g.push(P(box(1,.42,3.1,.12),'#e0a13a',-4.4,.3,3),P(box(.32,1.05,3.1,.13),'#d4922b',-4.8,.62,3),P(box(1,.68,.28,.11),'#d4922b',-4.4,.45,1.45),P(box(1,.68,.28,.11),'#d4922b',-4.4,.45,4.55),P(box(.16,.42,.46,.08),'#2f6b5d',-4.55,.72,4.2,{rz:-.25}),...by([P(cyl(.52,.52,.07,28),oak,-2.6,.42,3),P(cyl(.06,.2,.4),ink,-2.6,.2,3),P(box(.4,.04,.28,.01),'#2f7fd0',-2.7,.48,2.9,{ry:.4}),P(cyl(.07,.06,.12),'#fff8ee',-2.4,.52,3.2)],.6,0));
 by(g.slice(G1),-2.5,1)}{const G2=g.length;
 g.push(P(box(.5,2,1.3,.03),'#7b4f35',-4.72,1,-4.3));for(let r=0;r<3;r++){g.push(P(box(.5,.5,1.16,.01),'#4a2f20',-4.7,.42+r*.62,-4.3));for(let i=0;i<7;i++)g.push(P(box(.3,.34+(i*5%3)*.04,.11,.01),['#b52a35','#efe4d3','#17855f','#e0a13a','#2f7fd0'][(i+r*2)%5],-4.56,.38+r*.62,-4.75+i*.15))}
 by(g.slice(G2),-2.5,-2.4)}
 // Joy's desk
{const G0=g.length;
 g.push(P(box(1,.1,1.95,.04),'#7b4f35',3.4,.94,2.95));for(const s of[-.84,.84])g.push(P(box(.8,.9,.1,.03),'#5f3b27',3.4,.45,2.95+s));g.push(P(box(.06,.55,1.6,.02),'#5f3b27',3.02,.6,2.95),P(box(.62,.11,.66,.05),'#c7594f',4.4,.56,2.95),P(box(.12,.95,.66,.06),'#c7594f',4.72,1.0,2.95),P(cyl(.05,.05,.42),'#77706b',4.4,.3,2.95),P(cyl(.3,.32,.05),'#77706b',4.4,.06,2.95),P(cyl(.12,.14,.04),'#e0a13a',3.5,1.01,3.6),P(cyl(.02,.02,.5),'#e0a13a',3.5,1.25,3.6),P(cyl(.1,.2,.2),'#e0a13a',3.42,1.52,3.6),P(cyl(.1,.08,.18),'#efe4d3',3.4,1.08,2.2));for(let i=0;i<5;i++)g.push(P(ball(.07),['#c9457c','#f3c33c','#fff'][i%3],3.4+Math.cos(i*1.3)*.09,1.3+(i%2)*.09,2.2+Math.sin(i*1.3)*.09));
 by(g.slice(G0),1.6,1.6)}
 // the strategist's board and idea lamp
 for(const a of[-.42,.42])g.push(P(box(.06,1.75,.06,.02),oak,6.35+a,.87,-3.45,{rz:-a*.12}));g.push(P(box(1.15,.95,.06,.02),oak,6.35,1.45,-3.4),P(ball(.1),'#f3c33c',DX[3]-.5,1.22,DZ[0]-.2),P(cyl(.05,.07,.12),'#8f9499',DX[3]-.5,1.06,DZ[0]-.2));
 // plants
 for(const[x,z,k]of[[7,-.6,1.15],[-7,1.3,.95],[7,7,.8],[3.7,-7,.85]]){g.push(P(cyl(.27*k+.05,.2*k+.04,.45*k),'#efe4d3',x,.23*k,z));for(let i=0;i<9;i++){const a=i*.7,l=(.75+(i%3)*.22)*k;g.push(P(new SphereGeometry(.16*k,10,8),['#2f8a57','#3da068','#24724a'][i%3],x+Math.cos(a)*.26*k,.45*k+l*.62,z+Math.sin(a)*.26*k,{s:[.62,2.4,.62]}))}}
 // window over the coffee corner
 g.push(P(box(2.1,1.35,.08,.03),'#fffaf2',5.75,2.5,-7.48),P(box(5.9,2.2,.1,.05),ink,-1.2,2.25,-7.45),P(box(.1,2.35,4.45,.05),oak,-7.45,2.2,-1.9));
 S.add(join(f,0,1),join(g.filter(Boolean)));
 const pl=(t,w,h,x,y,z,ry)=>{const m=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({map:t,toneMapped:false}));m.position.set(x,y,z);m.rotation.y=ry;S.add(m);return m};
 const[sc,st]=tex(512,184),[bc,bt]=tex(512,272),[nc,nt]=tex(256,80),[wc,wt]=tex(256,160),[ec,et]=tex(256,208);
 pl(st,5.7,2.03,-1.2,2.25,-7.39,0);pl(bt,4.25,2.17,-7.39,2.2,-1.9,PI/2);pl(wt,1.9,1.15,5.75,2.5,-7.43,0);pl(nt,2.2,.7,3,.045,6.72,0).rotation.x=-PI/2;
 nc.fillStyle='#f3c33c';nc.fillRect(0,0,256,80);nc.fillStyle='#2a1c10';nc.font='800 62px "Sofia Sans Condensed","Arial Narrow",sans-serif';nc.textAlign='center';nc.textBaseline='middle';nc.fillText('JOY',128,44);nt.needsUpdate=true;
 ec.fillStyle='#143c42';ec.fillRect(0,0,256,208);ec.lineWidth=9;ec.lineJoin=ec.lineCap='round';ec.strokeStyle='#f3c33c';ec.beginPath();[[24,160],[70,104],[104,138],[158,62],[190,92],[228,36]].forEach(([x,y],i)=>i?ec.lineTo(x,y):ec.moveTo(x,y));ec.stroke();ec.strokeStyle='#e9f3f3';ec.lineWidth=5;ec.beginPath();ec.moveTo(24,186);ec.lineTo(232,186);ec.stroke();et.needsUpdate=true;pl(et,1.02,.83,6.35,1.45,-3.36,0);
 const hr=new Date().getHours(),day=hr>=6&&hr<18,gr=wc.createLinearGradient(0,0,0,160);gr.addColorStop(0,day?'#7fc4e8':'#101a38');gr.addColorStop(1,day?'#dff1f7':'#3a3560');wc.fillStyle=gr;wc.fillRect(0,0,256,160);if(day){wc.fillStyle='#fff';for(const[x,y,r]of[[60,52,18],[84,46,24],[110,54,17],[190,84,15],[208,78,19]]){wc.beginPath();wc.arc(x,y,r,0,7);wc.fill()}}else{wc.fillStyle='#fff';for(let i=0;i<26;i++)wc.fillRect(i*97%256,i*41%90,2,2);wc.beginPath();wc.arc(200,38,15,0,7);wc.fill()}
 wc.fillStyle=day?'#6f9b8a':'#1a1a2e';for(let i=0;i<9;i++){const h=34+(i*37%46);wc.fillRect(i*30,160-h,26,h);if(!day){wc.fillStyle='#f3c33c';for(let k=0;k<4;k++)wc.fillRect(i*30+5+k%2*10,166-h+(k>>1)*12,5,6);wc.fillStyle='#1a1a2e'}}wc.fillStyle='#fffaf2';wc.fillRect(125,0,6,160);wt.needsUpdate=true;
 // moving candles, only for decoration
 let C=[],v=90;const nextC=()=>{const o=v,c=clamp(v+rnd(-22,22),34,150);v=c;return[o,c,Math.min(o,c)-rnd(2,12),Math.max(o,c)+rnd(2,12)]};for(let i=0;i<27;i++)C.push(nextC());
 const screen=()=>{sc.fillStyle='#10201c';sc.fillRect(0,0,512,184);sc.strokeStyle='#1f3a33';sc.lineWidth=2;for(let y=37;y<184;y+=37){sc.beginPath();sc.moveTo(0,y);sc.lineTo(512,y);sc.stroke()}C.forEach(([o,c,l,h],i)=>{const x=12+i*18.5;sc.fillStyle=sc.strokeStyle=c>=o?'#2fc08a':'#ef5a63';sc.beginPath();sc.moveTo(x+6,184-h);sc.lineTo(x+6,184-l);sc.stroke();sc.fillRect(x,184-Math.max(o,c),12,Math.max(4,Math.abs(o-c)))});st.needsUpdate=true};screen();
 return{tick(){C.shift();C.push(nextC());screen()},
  board(n){bc.fillStyle='#fffaf2';bc.fillRect(0,0,512,272);[['#e0a100',n.joy],['#d1424d',n.fix],['#17a673',n.team]].forEach(([c,k],i)=>{const x=14+i*166;bc.fillStyle=c;bc.fillRect(x,14,152,16);for(let q=0;q<Math.min(6,k);q++){const a=x+(q%2)*78,b=44+(q>>1)*74;bc.globalAlpha=.34;bc.fillRect(a,b,72,64);bc.globalAlpha=1;bc.fillRect(a,b,72,9);bc.globalAlpha=.55;bc.fillRect(a+9,b+22,50,6);bc.fillRect(a+9,b+36,36,6);bc.globalAlpha=1}});bt.needsUpdate=true}}}

function cat(){const R=new Group(),o='#e58a3a',w='#fff4e4',leg=[];R.add(join([P(cap(.13,.28),o,0,.3,0,{rx:PI/2}),P(ball(.15),o,0,.46,.3),P(ball(.07),w,0,.42,.42),P(new ConeGeometry(.06,.12,6),o,.09,.62,.29),P(new ConeGeometry(.06,.12,6),o,-.09,.62,.29),P(ball(.02),'#1a1412',.055,.49,.435),P(ball(.02),'#1a1412',-.055,.49,.435)]));for(const[x,z]of[[.08,.16],[-.08,.16],[.08,-.16],[-.08,-.16]]){const g=new Group();g.position.set(x,.22,z);g.add(join([P(cap(.04,.12),w,0,-.11,0)]));R.add(g);leg.push(g)}const t=new Group();t.position.set(0,.36,-.26);t.add(join([P(cap(.035,.34),o,0,.17,-.05,{rx:-.3})]));R.add(t);return{R,leg,t,x:-3,z:6,ry:0,path:[],until:0,ph:0}}

export function createRoom(el,opt={}){
 const cv=document.createElement('canvas'),lab=document.createElement('div');lab.className='tlab';lab.setAttribute('aria-hidden','true');cv.setAttribute('role','img');cv.setAttribute('aria-label','A small office with the people of the FX Scanner team');el.append(cv,lab);
 const G=new WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'low-power'});G.shadowMap.enabled=true;G.shadowMap.type=PCFSoftShadowMap;G.setPixelRatio(Math.min(2,devicePixelRatio||1));
 const S=new Scene(),cam=new PerspectiveCamera(16,1,4,220);S.add(new HemisphereLight('#fff6ea','#a58d7c',1.75));const sun=new DirectionalLight('#fff0d8',2.5);sun.position.set(8,18,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-11.5,right:11.5,top:11,bottom:-11,near:4,far:46});sun.shadow.radius=4;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;S.add(sun);
 const off=office(S),men=new Map(),K=cat();S.add(K.R);
 let W=0,H=0,az=PI/4,tgt=new Vector3(0,.5,0),zoom=1,sel=null,seen=1,paused=!!opt.paused,raf=0,last=0,T=0,tk=0;const taken=new Map();
 const fit=()=>{W=el.clientWidth;H=el.clientHeight;if(!W||!H)return;G.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();draw(0)};
 const free=L=>{const l=L.filter(s=>!taken.has(s.k));return l[Math.random()*l.length|0]||L[0]};
 function choose(p){taken.forEach((v,k)=>{if(v===p.id)taken.delete(k)});let s,d;const s0=p.goal&&p.goal.k;p.turn=(p.turn||0)+1;
  if(p.st==='working'){s=p.turn%4===0?free(FREE.filter(q=>q.k==='board'||q.k==='screen')):DESK(p.id);d=s.pose==='type'?rnd(16,28):rnd(4,7)}
  else if(p.st==='joy'){if(p.turn%3===0){s=free(FREE.filter(q=>q.k!==s0));d=rnd(3,6)}else{s=WAIT.find(q=>!taken.has(q.k))||WAIT[5];d=rnd(11,20)}}
  else if(p.st==='done'){s=free(FREE.filter(q=>q.k!==s0));d=rnd(5,9)}
  else{s=p.turn%3===0?free(FREE.filter(q=>q.pose!=='point')):free(SOFA);d=s.pose==='sofa'?rnd(14,26):rnd(4,8)}
  taken.set(s.k,p.id);const a=[p.x,p.z],o=[];let from=a;if(p.goal&&p.goal.via&&Math.hypot(p.x-p.goal.x,p.z-p.goal.z)<.3){o.push(p.goal.via);from=p.goal.via}
  if(s.k===s0){p.until=T+d;return}o.push(...route(from,s.via||[s.x,s.z]));if(s.via)o.push([s.x,s.z]);p.path=o;p.goal=s;p.dur=d;p.until=0}
 const turn=(a,b,t)=>{let d=(b-a+PI)%(2*PI);if(d<0)d+=2*PI;return a+(d-PI)*t};
 function step(p,dt){p.ph+=dt;let mv=0;if(p.path.length){const[x,z]=p.path[0],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),v=1.25*dt;if(d<=v){p.x=x;p.z=z;p.path.shift();if(!p.path.length)p.until=T+p.dur}else{p.x+=dx/d*v;p.z+=dz/d*v;p.ry=turn(p.ry,Math.atan2(dx,dz),Math.min(1,dt*9))}mv=1;p.wk=(p.wk||0)+dt*8.5;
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
  else if(g==='stretch'){const w=.5+.5*s(t*1.1);o.la=o.ra=-w*3;o.lz=-.2-w*.25;o.rz=.2+w*.25;o.b=-w*.08;o.y=w*.03}
  const k=dt?1-Math.exp(-dt*(mv?16:9)):1,j=p.j;for(const n in o)j[n]=j[n]===undefined?o[n]:lerp(j[n],o[n],k);
  p.leg[0][0].rotation.x=j.lh;p.leg[0][1].rotation.x=j.lk;p.leg[1][0].rotation.x=j.rh;p.leg[1][1].rotation.x=j.rk;p.arm[0][0].rotation.set(j.la,0,j.lz);p.arm[0][1].rotation.x=j.le;p.arm[1][0].rotation.set(j.ra,0,j.rz);p.arm[1][1].rotation.x=j.re;p.B.position.y=j.y;p.B.rotation.x=j.b;p.H.rotation.set(j.hx,j.hy,j.hz);p.R.position.set(p.x,0,p.z);p.R.rotation.y=p.ry;p.R.scale.setScalar(1)}
 function stepCat(dt){K.ph+=dt;let mv=0;if(K.path.length){const[x,z]=K.path[0],dx=x-K.x,dz=z-K.z,d=Math.hypot(dx,dz),v=.95*dt;mv=1;if(d<=v){K.path.shift();if(!K.path.length)K.until=T+rnd(3,8)}else{K.x+=dx/d*v;K.z+=dz/d*v;K.ry=turn(K.ry,Math.atan2(dx,dz),Math.min(1,dt*8))}}else if(T>K.until){let x,z;do{x=rnd(-7,7);z=rnd(-6.8,7)}while(blocked(x,z));K.path=route([K.x,K.z],[x,z])}
  K.leg.forEach((l,i)=>l.rotation.x=mv?Math.sin(K.ph*13+(i%3?PI:0))*.55:0);K.t.rotation.z=Math.sin(K.ph*2.6)*.5;K.R.position.set(K.x,0,K.z);K.R.rotation.set(mv?0:-.18,K.ry,0)}
 const v=new Vector3(),e=new Vector3(),dir=new Vector3();
 function look(dt){const p=sel&&men.get(sel),k=dt?1-Math.exp(-dt*4):1,z=p?2.7:1;zoom=lerp(zoom,z,k);v.set(p?p.x*.8:0,p?1.1:.72,p?p.z*.8:0);tgt.lerp(v,k);const el0=.66;dir.set(Math.sin(az)*Math.cos(el0),Math.sin(el0),Math.cos(az)*Math.cos(el0));
  const t=Math.tan(cam.fov*PI/360),need=Math.max(11.55/(t*cam.aspect),8.9/t);cam.position.copy(tgt).addScaledVector(dir,need/zoom);cam.lookAt(tgt)}
 const tags=new Map();function labels(dt){const L=[];for(const p of men.values()){const b=tags.get(p.id);e.set(p.x,(p.seat?1.95:2.15),p.z).project(cam);L.push({b,p,x:clamp((e.x+1)/2*W,b.w/2+3,W-b.w/2-3),y:clamp((1-e.y)/2*H-5,10,H-8)})}
  L.sort((a,b)=>b.y-a.y);for(let i=0;i<L.length;i++)for(let n=0;n<6;n++){const h=L.slice(0,i).find(q=>Math.abs(q.x-L[i].x)<(q.b.w+L[i].b.w)/2+2&&Math.abs(q.y-L[i].y)<14);if(!h)break;L[i].y=h.y-14.5}
  for(const{b,x,y}of L){b.x=x;b.y=b.y===undefined||!dt?y:lerp(b.y,y,Math.min(1,dt*10));b.el.style.transform=`translate(${(b.x-b.w/2).toFixed(1)}px,${(Math.max(12,b.y)-12).toFixed(1)}px)`}}
 function draw(dt){if(!W)return;look(dt);G.render(S,cam);labels(dt)}
 function adv(dt){T+=dt;for(const p of men.values())step(p,dt);stepCat(dt);if(T-tk>1.6){tk=T;off.tick()}}
 function loop(n){raf=0;if(!seen||document.hidden)return;const d=(n-last)/1e3;if(d<.03){raf=requestAnimationFrame(loop);return}last=n;const dt=Math.min(.08,d);if(!paused)adv(dt);draw(dt);if(!paused||Math.abs(zoom-(sel?2.7:1))>.002)raf=requestAnimationFrame(loop)}
 const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}};
 new ResizeObserver(fit).observe(el);new IntersectionObserver(E=>{seen=E[E.length-1].isIntersecting;if(seen)wake()}).observe(el);document.addEventListener('visibilitychange',wake);
 // drag to turn the room, tap a person to meet them
 let dn=null;cv.addEventListener('pointerdown',a=>{dn=[a.clientX,a.clientY,az,0];try{cv.setPointerCapture(a.pointerId)}catch{}});cv.addEventListener('pointermove',a=>{if(!dn)return;const d=a.clientX-dn[0];if(Math.abs(d)>6)dn[3]=1;if(dn[3]){az=clamp(dn[2]-d*.007,.12,1.45);wake();if(paused)draw(0)}});cv.addEventListener('pointercancel',()=>dn=null);
 const ray=new Raycaster();cv.addEventListener('pointerup',a=>{if(dn&&!dn[3]){const r=cv.getBoundingClientRect();ray.setFromCamera(new Vector2((a.clientX-r.left)/r.width*2-1,1-(a.clientY-r.top)/r.height*2),cam);const h=ray.intersectObjects([...men.values()].map(p=>p.hit))[0];pick(h?h.object.userData.id:null)}dn=null});
 function pick(id,quiet){sel=id&&men.has(id)&&(quiet||sel!==id)?id:null;tags.forEach((t,k)=>t.el.classList.toggle('on',k===sel));if(!quiet&&opt.onPick)opt.onPick(sel);wake()}
 const start=[[-1.6,6.2],[-3,2],[4,-2],[.6,2],[5.5,1.6],[4,-4.9],[4.6,-1.9]];
 return{set(M,n){M.forEach((m,i)=>{let p=men.get(m.id),t=tags.get(m.id);if(!p){p=person(m.id);p.ph0=i*1.9;[p.x,p.z]=start[i%7];men.set(m.id,p);S.add(p.R);const b=document.createElement('span');b.innerHTML='<i></i><b></b>';lab.append(b);tags.set(m.id,t={el:b,w:50})}
   t.el.dataset.ts=m.st;t.el.lastChild.textContent=m.name;t.w=t.el.offsetWidth||50;if(p.st!==m.st){p.st=m.st;p.turn=0;choose(p)}});off.board(n);fit();wake()},
  pick:id=>pick(id,1),pause(x){paused=x;wake()},get paused(){return paused},fit,wake,
  // for tests
  run(s){for(let i=0;i<s*30;i++)adv(1/30);draw(0)},state:()=>[...men.values()].map(p=>({id:p.id,st:p.st,x:+p.x.toFixed(2),z:+p.z.toFixed(2),pose:p.path.length?'walk':p.goal.pose,bad:p.path.length&&p.path.length>1&&blocked(p.x,p.z)&&!p.goal.via})),info:()=>G.info.render}}
