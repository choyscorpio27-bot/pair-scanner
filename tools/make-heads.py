# Sculpts the 3D bull and bear of the website (free/heads.bin) from the official logo. Needs: pip install shapely scipy numpy
# Run from the main folder: python3 tools/make-heads.py
import re,numpy as np,struct,json
from shapely.geometry import Polygon,Point,MultiPolygon
from shapely import contains_xy
from shapely.ops import unary_union
from scipy.spatial import Delaunay
from scipy.interpolate import LinearNDInterpolator,NearestNDInterpolator
import scipy.sparse as sp,scipy.sparse.linalg as sl
C=open('free/icons/logo.svg').read()
def poly(d,n=26):
    t=re.findall(r'[MLHVCZ]|-?\d+\.?\d*',d);i=0;out=[];cur=[];x=y=0
    while i<len(t):
        if t[i].isalpha():c=t[i];i+=1
        if c=='Z':out.append(cur);cur=[];continue
        if c in'ML':x,y=float(t[i]),float(t[i+1]);i+=2;cur.append((x,y))
        elif c=='H':x=float(t[i]);i+=1;cur.append((x,y))
        elif c=='V':y=float(t[i]);i+=1;cur.append((x,y))
        elif c=='C':
            p=[float(v) for v in t[i:i+6]];i+=6
            for s in np.linspace(0,1,n)[1:]:
                a=(1-s)**3;b=3*s*(1-s)**2;g=3*s*s*(1-s);h=s**3;cur.append((a*x+b*p[0]+g*p[2]+h*p[4],a*y+b*p[1]+g*p[3]+h*p[5]))
            x,y=p[4],p[5]
    return [Polygon(c).buffer(0) for c in out]
P=re.findall(r'<path d="([^"]+)"',C)
E=[poly(p) for p in P]
def ell(cx,cy,rx,ry,a):
    t=np.linspace(0,2*np.pi,40)[:-1];a=np.radians(a);return Polygon([(cx+rx*np.cos(u)*np.cos(a)-ry*np.sin(u)*np.sin(a),cy+rx*np.cos(u)*np.sin(a)+ry*np.sin(u)*np.cos(a)) for u in t])
def ring(g,step):
    r=[]
    for q in(g.geoms if hasattr(g,'geoms') else [g]):
        if q.is_empty:continue
        for l in[q.exterior,*q.interiors]:
            n=max(8,int(l.length/step));r+=[l.interpolate(k/n,normalized=True).coords[0] for k in range(n)]
    return r
def tri(g,step,grid,insets):
    pts=ring(g,step);nb=len(pts)
    for d in insets:pts+=ring(g.buffer(-d),step*(1.15+d*.06))
    x0,y0,x1,y1=g.bounds;inn=g.buffer(-insets[-1]-grid*.7) if insets else g.buffer(-grid*.5)
    ys=np.arange(y0,y1,grid*.87)
    for j,y in enumerate(ys):
        for x in np.arange(x0+(j%2)*grid/2,x1,grid):
            if not inn.is_empty and contains_xy(inn,x,y):pts.append((x,y))
    p=np.array(pts);T=Delaunay(p).simplices;c=p[T].mean(1);T=T[contains_xy(g.buffer(.02),c[:,0],c[:,1])]
    a=p[T[:,1]]-p[T[:,0]];b=p[T[:,2]]-p[T[:,0]];ar=a[:,0]*b[:,1]-a[:,1]*b[:,0];T=T[abs(ar)>1e-3];ar=ar[abs(ar)>1e-3];T[ar<0]=T[ar<0][:,::-1]
    return p,T,nb
def puff(p,T,nb):
    n=len(p);I=[];J=[];V=[];M=np.zeros(n)
    for k in range(3):
        i,j,l=T[:,k],T[:,(k+1)%3],T[:,(k+2)%3];u=p[i]-p[l];v=p[j]-p[l];cr=abs(u[:,0]*v[:,1]-u[:,1]*v[:,0]);w=.5*(u*v).sum(1)/cr
        I+=[i,j,i,j];J+=[j,i,i,j];V+=[-w,-w,w,w];np.add.at(M,i,cr/6)
    L=sp.csr_matrix((np.concatenate(V),(np.concatenate(I),np.concatenate(J))),(n,n));f=np.arange(nb,n);u=np.zeros(n);u[f]=sl.spsolve(L[f][:,f].tocsc(),M[f]);return np.sqrt(np.maximum(u,0))
G=lambda p,x,y,sx,sy:np.exp(-((p[:,0]-x)/sx)**2-((p[:,1]-y)/sy)**2)
def norm(V,T):
    n=np.zeros_like(V);c=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
    for k in range(3):np.add.at(n,T[:,k],c)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def solid(g,k,front,offs=lambda p:0,step=2.7,grid=5.6,back=.75):
    p,T,nb=tri(g,step,grid,(.5,1.5,3.2,5.6) if g.area>900 else (.4,1.2,2.6));u=puff(p,T,nb)*k;e=1-np.exp(-(u/7)**2);zf=u+front(p)*e+offs(p);zb=-u*back+offs(p)
    n=len(p);inner=np.arange(nb,n);m=np.concatenate([np.arange(nb),np.arange(n,n+len(inner))])
    V=np.concatenate([np.c_[p,zf],np.c_[p[inner],zb[inner]]]);F=np.concatenate([T,m[T][:,::-1]])
    V=np.c_[V[:,0]-100,96-V[:,1],V[:,2]];F=F[:,::-1];return V,F,(p,zf)
def decal(g,surf,lift,k):
    p,T,nb=tri(g,1.5,3.4,(.5,1.4));u=puff(p,T,nb)*k;s,z=surf;f=LinearNDInterpolator(s,z);q=f(p);bad=np.isnan(q);q[bad]=NearestNDInterpolator(s,z)(p[bad]);q=q+lift
    V=np.c_[p[:,0]-100,96-p[:,1],q+u];n=len(p)
    # a skirt so no gap shows from the side
    S=np.c_[p[:nb,0]-100,96-p[:nb,1],q[:nb]-lift-3];F=[T[:,::-1]]
    ed={}
    for t in T:
        for a,b in((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):
            if (b,a) in ed:ed.pop((b,a))
            else:ed[(a,b)]=1
    sk=[]
    for a,b in ed:
        if a<nb and b<nb:sk+=[(a,n+a,b),(b,n+a,n+b)]
    F.append(np.array(sk));return np.concatenate([V,S]),np.concatenate(F),None
def join(L):
    V=[];N=[];F=[];o=0
    for v,f,_ in L:V.append(v);N.append(norm(v,f));F.append(f+o);o+=len(v)
    return np.concatenate(V),np.concatenate(N),np.concatenate(F)
horns,ears,head,beyes=E[0][0],E[1],E[2][0],E[3]
hz=lambda p:22*np.clip((abs(p[:,0]-100)-38)/54,0,1)**1.6-2
B=[solid(horns,1.5,lambda p:0*p[:,0]+0,hz)]+[solid(e,1.0,lambda p:0*p[:,0],lambda p:-6-.12*abs(p[:,0]-100)*0) for e in ears]
bh=solid(head,1.25,lambda p:20*G(p,100,160,30,26)+7*G(p,100,84,34,20)-5*G(p,72,112,14,16)-5*G(p,128,112,14,16)-4*G(p,100,126,16,12),lambda p:4*np.ones(len(p)));B.append(bh)
bd=[decal(e,bh[2],.5,.35) for e in beyes]+[decal(ell(86,156,7,9,20),bh[2],.5,.2),decal(ell(114,156,7,9,-20),bh[2],.5,.2)]
rh=E[4][0];ec=[Point(42,48).buffer(30,24),Point(158,48).buffer(30,24)];R=[solid(e,.95,lambda p:-9*(G(p,42,48,13,13)+G(p,158,48,13,13)),lambda p:-8*np.ones(len(p))) for e in ec]
rs=solid(rh,1.0,lambda p:24*G(p,100,142,34,28)+6*G(p,100,60,50,24)+5*G(p,48,122,22,24)+5*G(p,152,122,22,24)-6*G(p,68,100,16,12)-6*G(p,132,100,16,12),grid=6);R.append(rs)
rd=[decal(Point(42,48).buffer(13,12),R[0][2],.5,.2),decal(Point(158,48).buffer(13,12),R[1][2],.5,.2)]+[decal(e,rs[2],.5,.35) for e in E[5]]+[decal(e,rs[2],.6,.45) for e in E[6]]
out=b'';hd=[]
for L in(B,bd,R,rd):
    V,N,F=join(L);assert len(V)<65536;hd+=[len(V),len(F)*3];q=np.zeros((len(V),6),'<i2');q[:,:3]=np.round(V*200);nb=np.zeros((len(V),4),'i1');nb[:,:3]=np.round(N*127);q[:,3:5]=nb.view('<i2');out+=q[:,:5].tobytes()+F.astype('<u2').tobytes();out+=b'\0'*(-len(out)%4);print(len(V),len(F),V.min(0),V.max(0))
open('free/heads.bin','wb').write(struct.pack('<8I',*hd)+out);print(len(out))
