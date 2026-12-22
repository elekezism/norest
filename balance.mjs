// Plays the game with simple bots and prints how long each mountain takes. Run: npm test
import * as C from './core.mjs';import {SLOTS,GEAR,BAGS,BLESS,TREES} from './data.mjs';
if(process.env.TUNE)Object.assign(C.TUNE,Object.fromEntries(process.env.TUNE.split(" ").map(x=>x.split("=")).map(([a,b])=>[a,+b])));
const only=process.argv[2]?.split(',');
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const plans={breath:['Breath',[[0,0],[2,1],[1,0]]],ward:['Ward',[[0,1],[2,1],[1,0]]],stride:['Stride',[[1,0],[0,0],[2,1]]],ember:['Ember',[[1,1],[0,0],[2,1]]],fortune:['Fortune',[[2,0],[0,0],[1,0]]],faith:['Faith',[[2,1],[0,0],[1,0]]]};
const learnAll=(s,p)=>{for(const [t,side] of [...p[1],[3,1],[4,0]])for(const j of [0,1+side,3+side,5+side,2-side,4-side])while(C.learn(s,t,j));};
function play(name,seed,skill,log){const R=mul(seed),p=plans[name],s=C.newSave(),out={};let stuck=0;
 for(const m of ['earth','heaven','hell','god']){s.mount=m;let n=0,t0=s.time,hist=[];
  while(!s.won[m]&&n<60){n++;const opts=[0,250,500,750].filter(z=>s.best[m]>=z+(z?1:0));s.start=n%3==0?opts.at(-1):0;if(n%3==1&&opts.length>2)s.start=opts.at(-2);
   learnAll(s,p);const r=new C.Run(s,{rnd:R});let g=0;
   while(!r.over&&g++<2e5){
    if(r.wait=='shrine'){const o=r.offers,v=x=>x.k=='new'?(BLESS[x.i][1]==p[0]?5:[0,1,3,4].includes(x.i)?4:2)+R():x.k=='up'?3.5+R():x.k=='rest'?1:0;r.choose([...o].sort((a,b)=>v(b)-v(a))[0]);continue}
    if(r.wait=='evolve'){r.evolve(1+Math.floor(R()*2));continue}
    r.tick(.05);
    if(g%4==0){for(let i=r.h+1;i<r.h+6;i++)if(r.obj[i]&&R()<skill*.12)r.tap(i);
     r.bl.forEach((b,x)=>{if(b.cd<=0&&R()<skill*.3&&!(b.i==0&&r.pct>.8)&&!(b.i==7&&r.pct>.1)&&!(b.i==6&&r.pct<.15&&b.evo!=2))r.cast(x)});
     if(r.pct<.4&&s.items.length&&R()<skill*.1)r.use(Math.floor(R()*s.items.length));
     if(r.push&&Math.abs(r.pushPos()-r.push.c)<.12&&R()<skill)r.pushTap()}}
   hist.push(r.top);
   // shopping: affinity gear first, then anything for an empty slot, then the bag
   for(let k=0;k<4;k++){for(const o of s.shop.offers){if(o.k=='gear'&&(GEAR[SLOTS[o.sl]][o.i][1]==p[0]||s.gear[o.sl]<0||s.steps>1500)&&C.buy(s,o)&&GEAR[SLOTS[o.sl]][o.i][1]==p[0])s.gear[o.sl]=o.i;else if(o.k=='item'&&(s.steps>100))C.buy(s,o)}
    if(s.bag<3&&s.steps>BAGS[s.bag][3]*1.5)C.buyBag(s);if(C.rollCost(s)*4<s.steps)C.reroll(s,R);else break}}
  out[m]=[n,Math.round((s.time-t0)/60),s.level];if(log)console.log(name,m,hist.join(' '));if(!s.won[m])break}
 return out}
const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const skill of [.9,.45]){console.log(`\nskill ${skill}: median climbs / minutes to finish each mountain`);
 for(const n in plans){if(only&&!only.includes(n))continue;const rs=Array.from({length:5},(_,i)=>play(n,i+1,skill,process.env.LOG&&!i));
  console.log(n.padEnd(8),['earth','heaven','hell','god'].map(m=>{const x=rs.filter(r=>r[m]);return x.length?`${m} ${med(x.map(r=>r[m][0]))}/${med(x.map(r=>r[m][1]))}m lv${med(x.map(r=>r[m][2]))}`:`${m} -`}).join('  '))}}
