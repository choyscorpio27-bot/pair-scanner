import sys,json,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
import sherpa_onnx
K=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin');VO='af_heart';SP=.94
S={
'm':[
 ["Stop guessing.","Start scanning.","This is F X Pair Scanner."],
 ["It's one app, with one clear answer. Buy, sell, or wait."],
 ["So, how do we get the signals?","First, live prices come in, for eight currency pairs and gold.","Then the app checks them with the same rules, every single time. No feelings, and no guessing.","And you get one answer. Most of the time, that answer is wait.","We tested those rules on real past prices. Good years, and bad ones."],
 ["We also test what other people teach.","We counted seven famous candle patterns, from twenty twelve to twenty twenty-six.","All seven lost money, after broker costs.","So our signals don't use them."],
 ["Now, let's use the app.","Open it, and read the big word.","If it says wait, do nothing. Waiting is part of the plan."],
 ["When a strong signal is ready, tap it to open.","Now you see what to do, when to enter, and how strong the signal is."],
 ["Next, copy two numbers into M T five.","The stop is where you get out, if the trade goes wrong.","The target is where you take the win.","Then, place the trade."],
 ["Now, leave it alone.","When the trade closes, tap how it ended. The app keeps your score for you."],
 ["How good are the signals? We counted.","From twenty sixteen to twenty twenty-six, seventy-one out of a hundred strong signals were winners.","On older prices, sixty-three.","You need about seventy to break even, because one loss costs about two wins."],
 ["So please, be careful. Any signal can be wrong.","Start on a demo account.","Keep every trade small.","Set your stop first.","Never trade your rent money.","And check the trading rules in your country."],
 ["The app is free to start, and we are looking for our first testers.","F X Pair Scanner.","Stop guessing. Start scanning."]],
'1':[["This candle means buy. That's what everyone says about the hammer."],["So we counted it, together with its twin, the shooting star, on eight currency pairs and gold.","Out of a hundred trades, only thirty were winners.","The other seventy lost."],["With two dollars fifty at risk each time, a hundred trades lost about forty-five dollars, after broker costs.","A famous pattern is not the same as a working one."],["What should we test next? Tell us in the comments."]],
'2':[["You have seen these seven candle patterns everywhere. We tested them all, on real prices from twenty twelve to twenty twenty-six."],["All seven lost money.","The best was the morning and evening star. It still lost a little.","Engulfing, three soldiers, and tweezers lost more.","Then the inside bar, and the doji.","And the worst one? The famous hammer, with its twin, the shooting star.","They can help you read a chart. On their own, they were not a reason to enter."],["Which one did you trust the most?"]],
'3':[["Scalping looks like fast money. Many small trades, all day long."],["So we counted almost nine thousand of them, from one set of rules.","Forty-eight out of a hundred were winners. That sounds fine."],["Then came the broker costs.","Every hundred trades lost about seven dollars, with two dollars fifty at risk on each.","Small wins, paid away in costs."],["Do you count your costs?"]]}
R=48000;W='sherpa-onnx-whisper-base.en/base.en-';A=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',num_threads=2)
def say(t):
    x,sr=K.create(t,voice=VO,speed=SP,lang='en-us');x=np.asarray(x,float);e=np.convolve(abs(x),np.ones(240)/240,'same');i=np.where(e>.006)[0];x=x[max(0,i[0]-480):i[-1]+1400].copy();n0=min(900,len(x));x[-n0:]*=np.linspace(1,0,n0)**1.5;x[:120]*=np.linspace(0,1,120)
    s=A.create_stream();s.accept_waveform(sr,x.astype('float32'));A.decode_stream(s);print(f'{len(x)/sr:5.2f}  {t}\n       {s.result.text.strip()}')
    n=len(x);return np.interp(np.arange(int(n*R/sr))*sr/R,np.arange(n),x)
for k in (sys.argv[1:] or S):
    out=[];t=.45 if k=='m' else .35;scenes=[];buf=np.zeros(R*200)
    for sc in S[k]:
        a=t-.35;L=[]
        for j,s in enumerate(sc):
            x=say(s);i=int(t*R);buf[i:i+len(x)]+=x;d=len(x)/R;L.append([round(t,3),round(t+d,3),s]);t+=d+.38
        t+=.42;scenes.append(dict(a=round(a,3),s=L))
    D=t+1.3;json.dump(dict(D=round(D,2),scenes=scenes),open(f'v_{k}.json','w'));x=buf[:int(D*R)];x*=.89/abs(x).max();sf.write(f'v_{k}.wav',x,R);print(k,'length',round(D,1))
