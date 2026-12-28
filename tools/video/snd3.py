import numpy as np,wave
from scipy.signal import butter,sosfilt,fftconvolve
import sys
import json,soundfile as sf
M=sys.argv[1];R=48000;V=json.load(open(f'../tts/v_{M}.json'));D=V['D'];SC=V['scenes'];A=[x['a'] for x in SC];END=A[-1];w_=lambda i,j:SC[i]['s'][j][0]
N=int(R*D);rng=np.random.default_rng(7);dry=np.zeros((N,2));wet=np.zeros((N,2))
def add(x,t,g=1,pan=0,rv=.25):
    i=int(t*R);x=x[:max(0,N-i)];s=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*g*1.3;dry[i:i+len(x)]+=s;wet[i:i+len(x)]+=s*rv
T=lambda d:np.arange(int(d*R))/R
f=lambda m:440*2**((m-69)/12)
lp=lambda x,c:sosfilt(butter(2,c,'low',fs=R,output='sos'),x);bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=R,output='sos'),x);hp=lambda x,c:sosfilt(butter(2,c,'high',fs=R,output='sos'),x)
def pluck(m,d=1.1):
    t=T(d);w=2*np.pi*f(m)*t;return (np.sin(w)*np.exp(-3.2*t)+.45*np.sin(2*w)*np.exp(-6*t)+.18*np.sin(3*w)*np.exp(-10*t)+.08*np.sin(5.02*w)*np.exp(-16*t))*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.05)
def pad(ms,d):
    t=T(d);x=sum(np.sin(2*np.pi*f(m)*(1+c)*t+i)+.3*np.sin(4*np.pi*f(m)*(1+c)*t) for i,m in enumerate(ms) for c in(-.0016,.0016));return lp(x,1500)*np.minimum(1,t/.5)*np.minimum(1,(d-t)/.5)/len(ms)
def bass(m,d=.5):
    t=T(d);w=2*np.pi*f(m)*t;return (np.sin(w)+.35*np.sin(2*w)+.12*np.sin(3*w))*np.minimum(1,t/.008)*np.exp(-2.2*t)*np.minimum(1,(d-t)/.06)
def kick():
    t=T(.3);return np.sin(2*np.pi*(48*t+(110/38)*(1-np.exp(-38*t))))*np.exp(-13*t)
def hat(d=.05):
    t=T(d);return hp(rng.standard_normal(len(t)),7500)*np.exp(-70*t)
def snap():
    t=T(.16);return bp(rng.standard_normal(len(t)),1200,5200)*np.exp(-28*t)*np.minimum(1,t/.002)
def bell(m,d=1.4):
    t=T(d);w=2*np.pi*f(m)*t;return (np.sin(w)+.4*np.sin(2.0*w)*np.exp(-3*t)+.2*np.sin(3.01*w)*np.exp(-7*t))*np.exp(-3.4*t)*np.minimum(1,t/.003)
def tap(t0):
    t=T(.09);add(np.sin(2*np.pi*1500*t*np.exp(-6*t))*np.exp(-60*t)+.4*bp(rng.standard_normal(len(t)),2000,6000)*np.exp(-90*t),t0,.8,.1,.15)
B=.6
if M=='m':
    # guessing: uneven ticks and an unsettled low note
    for t0,m in zip([.05,.31,.44,.8,.95,1.2,1.31],[76,73,77,72,78,74,79]):add(pluck(m,.35),t0,.2,rng.uniform(-.7,.7),.35)
    add(pad([45,51],1.9),0,.17,0,.4)
    # the scan
    t=T(1.4);n=rng.standard_normal(len(t));k=t/1.4;sw=bp(n,300,1500)*(1-k)+bp(n,1500,7000)*k;add(sw*np.sin(np.pi*k)**1.5,1.35,.2,0,.4);add(np.sin(2*np.pi*(180*t+260*t*t))*np.sin(np.pi*k)**2,1.35,.10,0,.4)
# music from the moment the candles settle
CH=[([57,60,64],33),([53,57,60],29),([48,55,64],36),([55,59,62],31)];S0=2.4 if M=='m' else .15
b=0
while S0+b*B<END-.01:
    t0=S0+b*B;c,lo=CH[(b//4)%4];full=(A[4]<t0<A[8]) if M=='m' else A[1]<t0<END
    if b%4==0:add(pad([x+12 for x in c],min(4*B+.5,END-t0+.3)),t0,.12,0,.35)
    if full or b%2==0:add(kick(),t0,.55 if full else .32,0,.03)
    if full and b%2==1:add(snap(),t0,.13,.05,.3)
    add(bass(lo+12 if lo<31 else lo,.55),t0,.23,0,.03)
    if full and b%4==2:add(bass((lo+12 if lo<31 else lo)+7,.28),t0+B/2,.2,0,.03)
    arp=[c[0]+12,c[2]+12,c[1]+24,c[2]+12]
    for j in(0,1):
        add(pluck(arp[(b*2+j)%4]),t0+j*B/2,.15 if j==0 else .11,-.35 if j else .35,.4)
        if full:add(hat(),t0+j*B/2+(.0 if j==0 else .012),.05 if j else .03,.25,.1)
    b+=1
# what happens on screen
up=()
if M=='m':
    for i,m in enumerate((69,72,76)):add(bell(m,.8),A[1]+w_(1,0)-A[1]+(1.6,2.25,2.8)[i],.2,(-.3,0,.3)[i],.4)
    for i in range(4):add(bell((69,72,76,81)[i],.9),w_(2,i+1)-.05,.2,(-.2,0,.2,0)[i],.4)
    up=[(w_(3,2)+.15+i*.3,.6,420-i*22) for i in range(7)]
    e5=SC[5]['s'][0][1];tap(e5-.7)
    a=w_(6,1)-.2;tap(a+.5/.9);a2=w_(6,2)-.3;tap(a2+.5/.9);a3=w_(6,3)-.1;tap(a3+.5)
    for i,m in enumerate((72,76,79)):add(bell(m),a3+.62+i*.09,.3,0,.45)
    a=w_(7,1)+1.85;tap(a)
    for i,m in enumerate((76,79,84)):add(bell(m),a+.15+i*.1,.3,0,.45)
    up+=[(w_(8,1)+1.4,1.2,560),(w_(8,2)+.1,1.,470)]
    for i in range(4):add(bell(64+i*2,.7),w_(9,i+1),.17,0,.4)
elif M=='1':up=((w_(1,1)-.3,2.6,430),)
elif M=='2':up=[(w_(1,1)+i*1.2,.7,380-i*22) for i in range(7)]
else:up=((w_(1,0)+.5,2.5,500),)
for t0,d,top in up:
    t=T(d);add(np.sin(2*np.pi*np.cumsum(260+(top-260)*(1-(1-t/d)**3))/R)*np.sin(np.pi*t/d)**.7,t0,.07,0,.4)
# ending
add(kick(),END,.6,0,.2);add(bass(36,2.4),END,.4)
for i,m in enumerate((60,64,67,72,76)):add(bell(m,3.2),END+i*.05,.16,(i-2)*.2,.5)
add(pad([60,64,67,72],3.4),END,.15,0,.5)
# room
L=int(1.3*R);ir=np.stack([lp(rng.standard_normal(L),5200)*np.exp(-np.arange(L)/R*5.2) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
mix=dry+np.stack([fftconvolve(wet[:,c],ir[:,c])[:N] for c in(0,1)],1)*.9
t=np.arange(N)/R;mix*=(np.minimum(1,t/.02)*np.clip((D-t)/1.4,0,1)**.8)[:,None];mix=np.tanh(mix*1.1);mix/=abs(mix).max()
v,_=sf.read(f'../tts/v_{M}.wav');v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=hp(v,75);v=np.tanh(v/np.sqrt((v[abs(v)>.02]**2).mean())*.17*1.15)            # clear and even voice
e=np.convolve((abs(v)>.015).astype(float),np.ones(int(.35*R))/(.35*R),'same');duck=1-.62*np.clip(e*2.2,0,1)   # music steps back when somebody speaks
out=mix*.38*duck[:,None]+v[:,None]*.98
out/=max(1,abs(out).max()/.93);sf.write(f'snd3_{M}.wav',out,R,subtype='PCM_16')
rm=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);on=e>.8;print(M,round(D,1),'voice',round(rm(v[on]),1),'music under it',round(rm((mix*.38*duck[:,None])[on]),1))
