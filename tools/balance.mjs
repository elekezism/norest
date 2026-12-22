// Plays the game with simple bots and prints how long each mountain takes. Run: npm run balance, or node tools/balance.mjs ember
import * as C from '../src/rules/save.mjs';import * as Shop from '../src/rules/shop.mjs';import {Run,TUNE} from '../src/rules/run.mjs';import {GEAR,BAGS,BLESSINGS} from '../content/index.mjs';
if(process.env.BITE)TUNE.bite=+process.env.BITE;
const only=process.argv[2]?.split(',');
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const plans={breath:[['body',0],['fate',1],['will',0]],ward:[['body',1],['fate',1],['will',0]],stride:[['will',0],['body',0],['fate',1]],ember:[['will',1],['body',0],['fate',1]],fortune:[['fate',0],['body',0],['will',0]],faith:[['fate',1],['body',0],['will',0]]};
const LIKED=['spring-of-life','still-mountain','turn-the-season','crane-leap'];
const learnAll=(s,p)=>{for(const [t,side] of [...p,['grace',1],['pact',0]])for(const j of [0,1+side,3+side,5+side,2-side,4-side])while(C.learn(s,t,j));};
function play(name,seed,skill,log){const R=mul(seed),p=plans[name],s=C.newSave(),out={};
 for(const m of ['earth','heaven','hell','god']){s.mount=m;let n=0,t0=s.time,hist=[];
  while(!s.won[m]&&n<60){n++;const opts=[0,250,500,750].filter(z=>s.best[m]>=z+(z?1:0));s.start=n%3==0?opts.at(-1):0;if(n%3==1&&opts.length>2)s.start=opts.at(-2);
   learnAll(s,p);const r=new Run(s,{rnd:R});let g=0;
   while(!r.over&&g++<2e5){
    if(r.wait=='shrine'){const v=x=>x.k=='new'?(BLESSINGS[x.id].affinity==name?5:LIKED.includes(x.id)?4:2)+R():x.k=='up'?3.5+R():x.k=='rest'?1:0;r.choose([...r.offers].sort((a,b)=>v(b)-v(a))[0]);continue}
    if(r.wait=='evolve'){r.evolve(1+Math.floor(R()*2));continue}
    r.tick(.05);
    if(g%4==0){for(let i=r.h+1;i<r.h+6;i++)if(r.obj[i]&&R()<skill*.12)r.tap(i);
     r.bl.forEach((b,x)=>{if(b.cd<=0&&R()<skill*.3&&!(b.id=='spring-of-life'&&r.pct>.8)&&!(b.id=='phoenix-vow'&&r.pct>.1)&&!(b.id=='inner-fire'&&r.pct<.15&&b.evo!=2))r.cast(x)});
     if(r.pct<.4&&s.items.length&&R()<skill*.1)r.use(Math.floor(R()*s.items.length));
     if(r.push&&Math.abs(r.pushPos()-r.push.c)<.12&&R()<skill)r.pushTap()}}
   hist.push(r.top);
   // shopping: affinity gear first, then anything for an empty slot, then the bag
   for(let k=0;k<4;k++){for(const o of s.shop.offers){const G=GEAR[o.id];if(o.k=='gear'&&(G.affinity==name||!s.gear[G.slot]||s.steps>1500)&&Shop.buy(s,o)&&G.affinity==name)s.gear[G.slot]=o.id;else if(o.k=='item'&&s.steps>100)Shop.buy(s,o)}
    if(s.bag<3&&s.steps>BAGS[s.bag].price*1.5)Shop.buyBag(s);if(Shop.rollCost(s)*4<s.steps)Shop.reroll(s,R);else break}}
  out[m]=[n,Math.round((s.time-t0)/60),s.level];if(log)console.log(name,m,hist.join(' '));if(!s.won[m])break}
 return out}
const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const skill of process.env.SKILL?[+process.env.SKILL]:[.9,.45]){console.log(`\nskill ${skill}: median climbs / minutes to finish each mountain`);
 for(const n in plans){if(only&&!only.includes(n))continue;const rs=Array.from({length:5},(_,i)=>play(n,i+1,skill,process.env.LOG&&!i));
  console.log(n.padEnd(8),['earth','heaven','hell','god'].map(m=>{const x=rs.filter(r=>r[m]);return x.length?`${m} ${med(x.map(r=>r[m][0]))}/${med(x.map(r=>r[m][1]))}m lv${med(x.map(r=>r[m][2]))}`:`${m} -`}).join('  '))}}
