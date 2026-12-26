// Ace: studies each signal, keeps the tally on the Scorecard, and holds every lesson so far. Owner only: the free app never loads this file.
// He never makes, changes or removes a signal. ace-past.bin holds 10,836 past first Swing signals, November 2012 to September 2026, with their results after fees, using the rule from December 27, 2026.
export const FOUR=['USD/JPY','USD/CAD','EUR/JPY','GBP/JPY'];
const PN=['EUR/USD','GBP/USD','USD/JPY','AUD/USD','USD/CAD','USD/CHF','EUR/JPY','GBP/JPY','XAU/USD'],DAY=864e5,WIN=.706;
const MU=[0.99938, 0.99997, 0.62802, 7.9417, 9.5568, 9.2349, 9.9716, 0.14328, 1.3508, 0.52399],SD=[0.28065, 0.19663, 0.28858, 4.6202, 13.717, 30.184, 51.807, 0.52264, 0.97769, 0.49942];
const FROM=Date.UTC(2016,0,1);
let A=null,wait=null;
export function load(){return A?Promise.resolve(A):wait||(wait=fetch('ace-past.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{
 const v=new DataView(b),n=b.byteLength/18|0,q=new Float32Array(n*12),L=[];
 for(let i=0;i<n;i++){const o=i*18,h=v.getUint8(o+7)/24*2*Math.PI;q[i*12]=Math.sin(h);q[i*12+1]=Math.cos(h);for(let k=0;k<10;k++)q[i*12+2+k]=v.getInt8(o+8+k)/31;const p=v.getUint8(o+4);L.push({t:v.getUint32(o,true)*6e4,n:PN[p>>1],d:p&1?1:-1,g:v.getUint8(o+5),r:v.getUint8(o+6)/50-2})}
 return A={q,L}}).catch(e=>{wait=null;throw e}))}
// the 100 past moments that looked most like this one, only from before it. Gold is compared with gold, because its target is different
export function lookBack(f,t,gold,N=100){const{q,L}=A,h=f[0]/24*2*Math.PI,x=[Math.sin(h),Math.cos(h),...MU.map((m,i)=>Math.max(-4,Math.min(4,(f[i+1]-m)/SD[i])))],D=[];
 for(let i=0;i<L.length&&L[i].t<t-DAY/2;i++){if((L[i].n==='XAU/USD')!==!!gold)continue;let s=0;for(let k=0;k<12;k++)s+=(q[i*12+k]-x[k])**2;D.push([s,i])}
 D.sort((a,b)=>a[0]-b[0]);const T=D.slice(0,N).map(z=>L[z[1]]);return{n:T.length,w:T.filter(z=>z.r>0).length,near:T[0]}}
// strong signals on her 4 pairs in the same week of the year, 2016 to 2025
export function sameWeek(now){const y0=Date.UTC(new Date(now).getUTCFullYear(),0,1),k=(now-y0)/DAY,T=A.L.filter(x=>x.g===1&&FOUR.includes(x.n)&&x.t>=FROM&&(()=>{const a=(x.t-Date.UTC(new Date(x.t).getUTCFullYear(),0,1))/DAY-k;return a>=0&&a<7})());return{n:T.length,w:T.filter(x=>x.r>0).length,y:[...new Set(T.map(x=>new Date(x.t).getUTCFullYear()))].length}}
export function pastTrade(){const T=A.L.filter(x=>x.g===1&&FOUR.includes(x.n)&&x.t>=FROM);return T[Math.random()*T.length|0]}
// how many losses in a row are normal: the middle case and the 1 in 10 case
export function normalRun(n){if(n<1)return[0,0];const q=1-WIN,f=m=>{let a=new Array(m+1).fill(0);a[0]=1;for(let i=0;i<n;i++){const b=new Array(m+1).fill(0);for(let j=0;j<=m;j++){b[0]+=a[j]*WIN;if(j<m)b[j+1]+=a[j]*q}a=b}return a.reduce((x,y)=>x+y,0)};let m=0;while(f(m)<.5)m++;let M=m;while(f(M)<.9)M++;return[m,M]}
const atMost=(w,n)=>{let p=(1-WIN)**n,s=p;for(let i=0;i<w;i++){p*=(n-i)/(i+1)*WIN/(1-WIN);s+=p}return Math.min(1,s)};
export function reading(T){ // T: results in order, plus or minus
 const n=T.length,w=T.filter(r=>r>0).length;let run=0;for(let i=n-1;i>=0&&T[i]<=0;i--)run++;const[mid,hi]=normalRun(Math.max(n,run)),low=n?atMost(w,n):1,top=n&&w?1-atMost(w-1,n):1;
 let s;if(!n)s='Nothing to judge yet. New Swing signals can come from January 4.';
 else if(n>=10&&low<.05)s='This is worse than the past test. Stop new trades and ask me for a review.';
 else if(run>=5&&run>hi)s=`${run} losses in a row is more than I expect. Pause and ask me for a review.`;
 else if(n<30)s=`Too early to judge. ${run>=3?`${run} losses in a row is still normal. `:''}Keep every trade the same small size.`;
 else if(n>=30&&top<.05)s='Better than the past test so far. It can still be luck, so do not raise the risk.';
 else s=`In line with the past test${n<100?'. Wait for 100 before you decide anything':''}.`;
 return{n,w,l:n-w,run,mid,hi,s}}
export const LESSONS=[
['What I use on every signal',[
 'Wait until a 4-hour candle closes above the highest, or below the lowest, price of the 20 candles before it. A touch is not enough.',
 'Take only the first breakout. If the price already broke out the same way in the last 4 candles, it is a repeat. Strong repeats won only 31 of 100 with the old target and lost money.',
 'Rate the strength before anything else. On your 4 pairs, 71 of 100 strong signals won and came out slightly ahead. The rest won 66 of 100 and lost money. Skip the rest.',
 'Trade only the pairs that passed the older test: USD/JPY, USD/CAD, EUR/JPY and GBP/JPY.',
 'Set the stop before you enter. It sits 1.75 average candles away, and never more than 1.2% of the price.',
 'For currencies, the target is half the stop distance. It is hit more often, but one loss costs about two wins. For gold, the target stays twice the stop.',
 'Risk about 0.25% of the balance, or 0.5% on Normal. Never more than 1%.',
 'No more than 2 trades open, and never the same bet twice. EUR/JPY and GBP/JPY often move together.',
 'Stop for the day after 2 losses.',
 'No new trade from 2 hours before to 1 hour after big news. News can hold a trade back, but it never turns a BUY into a SELL.',
 'No new trades late on Friday, on weekends, or from December 23 to January 2.',
 'If the price has left the entry range, the trade is gone. Do not chase it.',
 'Count the costs: the spread, and a fee for each night.',
 'WAIT is also a decision. It is the most common one.']],
['What I tested and left out',[
 'The session trade from a video: New York breaks the Asian high, then falls to the London low. I tested it over 3,900 times. It won 41 to 49 of 100 and lost money after fees.',
 'After London breaks one side of Asia, the day ends the other way only 5 of 10 times. That is a coin flip.',
 'The 7 candle patterns: hammer, engulfing, doji, morning star, inside bar, tweezer and three soldiers. All 7 lost money on the 4-hour chart after fees. Good for reading a chart, not for signals.',
 'Smart money ideas and other common rules: 64 were tried in 3 separate periods. None made money in all 3.',
 'Your 7 research prompts: pullbacks, strong trends only, active hours, failed setups, waiting for an entry pattern and the dollar check all still lost. The journal is kept.',
 'More than 2,500 fast rules on the 15-minute chart. None of the plain ones made money in the older years.',
 'Winning 90 of 100 with a tiny target: it lost 420 times the risk, because one loss wipes out many small wins.',
 'Winning 84 to 87 of 100 with a far stop and a small target: it lost a little, because one loss wipes out 6 or 7 wins.',
 'A closer stop on Scalper lost about 3 times as much. Normal price movement hits it.',
 'Adding to winners did not help.',
 'New: looking for similar past moments. The 100 closest did not predict the next result, so I show them as history only.',
 'New: moving the stop to the entry price after the trade is up by the amount risked. No gain.',
 'New: a smarter rating with 36 market facts, and 7 ratings voting together. Neither did better than the simple rating I use now.',
 'New: trades on any candle, not only breakouts. They lost a little, even the best-rated ones.',
 'New: closing after 5 days, or following the price with a moving stop. Slightly worse.',
 'New: waiting for a small pullback before entering. No gain, and you miss trades.',
 'New: other pairs agreeing or disagreeing, round numbers close by, the end of the month, and summer. Nothing I can trust.']],
['What I am watching',[
 'Hours: strong signals from the checks at 4 to 5 PM and 8 to 9 PM, Manila time, won 67 of 100. The other hours won 73. It did not help on the other pairs, so it may be luck. I only warn you for now.',
 'Fridays: strong signals on Fridays won 61 of 100, less than other days, in both the older and newer years. It is only 88 trades, so it is not a rule yet.',
 'The newest years: from 2023 to 2026, strong signals won 69 of 100 and were about even. I am watching if the small gain comes back.',
 'EUR/USD: it is not one of your 4 pairs, but its strong signals also won 71 of 100. A possible 5th pair.',
 'CHoCH, from your video: the trend breaks its last low or high. I am counting 100 new trades first.',
 'Gold trend, the best of 24 gold rules. Most of its money came from a few strong years, so I only watch it.',
 'Day trader: about even in the past. Fine for practice.',
 'Scalper: it lost a little. You wanted it to stay, so use it only to practise the steps.']],
['What to expect',[
 'About 7 of every 10 strong signals win. But one loss is as big as about two wins, so you need about 70 of 100 just to be even.',
 'Winning often feels good, but watch the money, not only the wins.',
 '3 losses in a row is normal in 100 trades. The worst run in the past test was 6.',
 'About 8 strong signals come each month, so 100 trades takes about a year.',
 'With $2.50 at risk, 100 trades made about $5 in the past test. It could easily be luck.',
 'If your broker has a wide spread, the small gain disappears. Look for 1.5 pips or less.',
 'Nobody can promise that you win.']],
['Gold',[
 'Lower US rates, falling bond yields, a weaker dollar or fear in the markets usually help gold.',
 'About half of the breaks past the high or low of the day before are gone by the end of the day.',
 'New York moves gold the most, then Asia, then London.',
 'On 56 of 100 days, gold makes its high or low of the day from 9 PM to 1 AM Manila time (8 PM to 12 AM in the US summer). It is a clue, not a signal. Never tighten your stop just before it.',
 'In the hour after the US jobs report, gold moves about twice as much as normal.',
 'The dollar explains gold today, but not tomorrow. The next day it was right 5 of 10 times.',
 'Gold needs a bigger demo balance. The smallest trade can risk $20 to $70.']],
['Crypto',[
 'Buy a coin only at a new 55-day high, and only while Bitcoin is above its 200-day average.',
 'The past test made money, but crypto rose a lot in those years, and that did much of the work.',
 'It can say WAIT for months. Staying out was the best thing it did.']],
['From famous traders',[
 'Bruce Kovner: risk very little, set the stop first, and avoid similar bets.',
 'George Soros and Stanley Druckenmiller: win more when right than you lose when wrong. We do this only on gold.',
 'Bill Lipschutz: expect to be wrong often.',
 'John R. Taylor Jr.: follow the same fixed rule each time.',
 'Andrew Krieger made one huge bet with borrowed money. Do not copy that.']],
['Before you press BUY or SELL',[
 'Is the 4-hour candle finished?',
 'Does the app say STRONG?',
 'Is the price still inside the entry range?',
 'Are the stop and target typed in?',
 'Is the size the one the app gave you?',
 'Is the spread 1.5 pips or less?',
 'If one answer is no, skip it. There is always another trade.']]];
export const COUNT=LESSONS.reduce((a,[,L])=>a+L.length,0);
