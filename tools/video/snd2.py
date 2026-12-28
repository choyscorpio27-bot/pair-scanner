import numpy as np,wave
from scipy.signal import butter,sosfilt,fftconvolve
import sys
M=sys.argv[1];R=48000;D={'m':49.3,'1':19.,'2':20.,'3':19.}[M];END={'m':45.3,'1':14.6,'2':16.,'3':14.8}[M];N=int(R*D);rng=np.random.default_rng(7);dry=np.zeros((N,2));wet=np.zeros((N,2))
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
    t0=S0+b*B;c,lo=CH[(b//4)%4];full=(t0>7.3 and not 39.7<t0<END) if M=='m' else t0>2.4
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
if M=='m':
    for i,m in enumerate((69,72,76)):add(kick(),5.05+i*.45,.4,0,.1);add(bell(m,.8),5.05+i*.45,.2,(-.3,0,.3)[i],.4)
    for i,m in enumerate((69,72,76,81)):add(bell(m,.9),8.1+(0,1.2,2.4,3.5)[i],.18,(-.2,0,.2,0)[i],.4)
    for x in(18.95,23.5,25.1,26.9,32.7):tap(x)
    for x in(24.35,25.95):add(bell(81,.5),x,.2,.2,.4)
    for i,m in enumerate((72,76,79)):add(bell(m),27.0+i*.09,.3,0,.45)
    for i,m in enumerate((76,79,84)):add(bell(m),32.9+i*.1,.3,0,.45)
    up=((34.7,.9,560),(35.8,.8,470))
    add(kick(),39.95,.5,0,.2)
    for i in range(4):add(bell(64+i*2,.7),41.0+i*.65,.17,0,.4)
else:
    up={'1':((3.9,2.6,430),),'2':tuple((3+i*1.35,.7,380-i*22) for i in range(7)),'3':((3.6,2.5,500),)}[M]
    dn={'1':(11.2,1.4),'2':None,'3':(9.9,1.1)}[M]
    if dn:
        t=T(dn[1]);add(np.sin(2*np.pi*np.cumsum(420-230*(t/dn[1]))/R)*np.sin(np.pi*t/dn[1])**.6,dn[0],.11,0,.4);add(kick(),dn[0]+dn[1],.6,0,.2)
for t0,d,top in up:
    t=T(d);add(np.sin(2*np.pi*np.cumsum(260+(top-260)*(1-(1-t/d)**3))/R)*np.sin(np.pi*t/d)**.7,t0,.07,0,.4)
# ending
add(kick(),END,.6,0,.2);add(bass(36,2.4),END,.4)
for i,m in enumerate((60,64,67,72,76)):add(bell(m,3.2),END+i*.05,.16,(i-2)*.2,.5)
add(pad([60,64,67,72],3.4),END,.15,0,.5)
# room
L=int(1.3*R);ir=np.stack([lp(rng.standard_normal(L),5200)*np.exp(-np.arange(L)/R*5.2) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
mix=dry+np.stack([fftconvolve(wet[:,c],ir[:,c])[:N] for c in(0,1)],1)*.9
t=np.arange(N)/R;mix*=(np.minimum(1,t/.02)*np.clip((D-t)/1.4,0,1)**.8)[:,None];mix=np.tanh(mix*1.1);mix*=.8/abs(mix).max()
w=wave.open(f'snd_{M}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((mix*32767).astype('<i2').tobytes());w.close()
