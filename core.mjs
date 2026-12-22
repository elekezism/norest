// Rules of the climb. No drawing here, so the balance test can play it without a browser.
import {TREES,MAXR,REQ,SLOTS,GEAR,GPRICE,IPRICE,BLESS,BAGS,ITEMS,MOUNTS,TAGS,ODDS} from './data.mjs';
// q: how sharply fatigue bites up high. earth/heaven/hell/god: fatigue each mountain starts with
export const TUNE={q:.013,earth:0,heaven:3,hell:9,god:27};
export const TOP=1000,ZONE=250;
const sum=a=>a.reduce((x,y)=>x+y,0),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

export const newSave=()=>({v:1,steps:0,total:0,runs:0,time:0,level:0,xp:0,best:{earth:0,heaven:0,hell:0,god:0},won:{},peak:{heaven:{level:0,xp:0},hell:{level:0,xp:0}},
 sk:TREES.map(()=>Array(7).fill(0)),own:{},gear:[-1,-1,-1,-1],bag:0,items:[],mount:'earth',start:0,shop:{rolls:0,dry:0,offers:[],hold:null},seen:{},last:{}});

// ---------- levels and skills
export const need=l=>Math.round(40*1.1**l),peakNeed=l=>Math.round(120*1.15**l);
export const addXp=(s,m,x)=>{let ups=0;const p=s.peak[m];
 if(p){if(p.level>=10)return 0;p.xp+=x;while(p.level<10&&p.xp>=peakNeed(p.level)){p.xp-=peakNeed(p.level++);ups++}return ups}
 if(m!='earth'||s.level>=42)return 0;s.xp+=x;while(s.level<42&&s.xp>=need(s.level)){s.xp-=need(s.level++);ups++}return ups};
export const left=(s,i)=>{const p=TREES[i].peak;return p?s.peak[p].level-sum(s.sk[i]):s.level-sum(s.sk.slice(0,3).map(sum))};
export const canLearn=(s,i,j)=>{const k=s.sk[i];return left(s,i)>0&&k[j]<MAXR[j]&&(j<1||k[REQ[j]]>0)&&!(j>4&&k[11-j])};
export const learn=(s,i,j)=>canLearn(s,i,j)&&!!(s.sk[i][j]++,1);
export const treeOn=(i,m)=>{const p=TREES[i].peak;return !p||m=='earth'||m=='god'||m==p};

// ---------- shop
export const stars=(s,sl,g)=>s.own[sl+'-'+g]||0;
export const slotsOf=s=>s.bag?BAGS[s.bag-1][1]:0;
export const price=(s,p)=>Math.max(1,Math.round(p*(1-.06*s.sk[2][3])));
const pool=[...SLOTS.flatMap((k,sl)=>GEAR[k].map((g,i)=>({k:'gear',sl,i,r:g[2],p:GPRICE[g[2]]}))),...ITEMS.map((x,i)=>({k:'item',i,r:x[2],p:IPRICE[x[2]]}))];
const same=(a,b)=>a&&b&&a.k==b.k&&a.i==b.i&&a.sl==b.sl;
export const freeRolls=s=>{const c=s.gear[3]==4?stars(s,3,4):0;return Math.max(0,(c>2?2:c?1:0)-s.shop.rolls)};
export const rollCost=s=>freeRolls(s)?0:10*2**(s.shop.rolls-(s.gear[3]==4?(stars(s,3,4)>2?2:1):0));
export function deal(s,rnd=Math.random){const S=s.shop,out=[];
 if(S.hold&&!S.hold.sold)out.push(S.hold);
 const force=S.dry>=5;let rare=false;
 while(out.length<4){let x=rnd()*100,r=0;while(x>=ODDS[r]&&r<4)x-=ODDS[r++];if(force&&!rare)r=Math.max(r,2);
  let c=[];for(let q=r;!c.length&&q>=0;q--)c=pool.filter(p=>p.r==q&&!out.some(o=>same(o,p))&&!(p.k=='gear'&&stars(s,p.sl,p.i)>2)&&!(p.k=='item'&&!s.bag));
  if(!c.length)c=pool.filter(p=>p.k=='item'&&!out.some(o=>same(o,p)));
  const o={...c[Math.floor(rnd()*c.length)]};rare||=o.r>1;out.push(o)}
 if(s.runs<=1&&!out.some(o=>o.r==0))out[3]={...pool[2]};
 S.dry=rare?0:S.dry+1;S.offers=out}
export const openShop=(s,rnd)=>{s.shop.rolls=0;deal(s,rnd)};
export const reroll=(s,rnd)=>{const c=rollCost(s);if(s.steps<c)return false;s.steps-=c;s.shop.rolls++;deal(s,rnd);return true};
export const whyNot=(s,o)=>o.sold?'Bought':o.k=='item'&&!s.bag?'Needs a bag':o.k=='item'&&s.items.length>=slotsOf(s)?'Bag full':s.steps<price(s,o.p)?'short':'';
export const buy=(s,o)=>{if(whyNot(s,o))return false;s.steps-=price(s,o.p);o.sold=1;if(same(o,s.shop.hold))s.shop.hold=null;
 if(o.k=='item')s.items.push(o.i);else{s.own[o.sl+'-'+o.i]=stars(s,o.sl,o.i)+1;if(s.gear[o.sl]<0)s.gear[o.sl]=o.i}return true};
export const buyBag=s=>{const b=BAGS[s.bag];if(!b||s.steps<price(s,b[3]))return false;s.steps-=price(s,b[3]);s.bag++;return true};

// ---------- affinity
export function affinity(s,bl=[],m=s.mount){const n=Object.fromEntries(Object.keys(TAGS).map(t=>[t,0]));
 s.gear.forEach((g,i)=>g>=0&&n[GEAR[SLOTS[i]][g][1]]++);bl.forEach(b=>n[BLESS[b.i][1]]++);s.items.forEach(i=>n[ITEMS[i][1]]++);
 TREES.forEach((t,i)=>treeOn(i,m)&&[0,1].forEach(k=>{if(s.sk[i][5+k])n[t.t[k]]+=2}));return n}

export class Run{
 constructor(save,{rnd=Math.random,on=()=>{}}={}){const s=this.s=save;Object.assign(this,{rnd,on,m:save.mount,M:MOUNTS[save.mount],h:save.start||0,f:0,t:0,earned:0,xp:0,bl:[],obj:{},ups:0,
   walked:0,leapQ:0,free:0,fat:0,fatPause:0,cps:0,guard:0,still:0,rain:0,vow:0,vowRise:0,gale:0,galeX:2,tail:0,mag:0,sand:0,hour:0,hourX:1,purse:0,lin:0,chili:0,chest:0,casts:0,cpCasts:0,last:null,store:0,
   wait:null,push:null,pushes:0,low:false,used:{},hit:false,over:null,carry:0,xcarry:0,blood:0,wardZone:-1});
  this.start=this.h;this.top=this.h;this.lastCp=this.h;this.calc();this.fat=TUNE[this.m]+this.h/25*this.e.fat;this.nat=this.fat;this.st=this.e.max;this.gen=this.h+4;this.nextHaz=this.h+24;this.fill();
  if(this.g(0,2)>2)this.leap(10);if(this.start)this.offer()}
 k(i,j){return treeOn(i,this.m)?this.s.sk[i][j]:0}
 g(sl,i){return this.s.gear[sl]==i?stars(this.s,sl,i):0}
 get pct(){return this.st/this.e.max}
 get zone(){return Math.min(3,Math.floor(this.h/ZONE))}
 get trial(){return this.h%ZONE>=200}
 // recompute every bonus from skills, gear, blessings and items
 calc(){const s=this.s,k=(i,j)=>this.k(i,j),g=(a,b)=>this.g(a,b),n=this.n=affinity(s,this.bl,this.m),low=this.st!=null&&this.e&&this.st/this.e.max<.25;
  const st=sum(s.gear.map((x,i)=>x<0?0:stars(s,i,x)-1)),bag=s.bag?1-BAGS[s.bag-1][2]/100:1,miss=this.e?1-this.st/this.e.max:0;
  let max=(100+3*(s.level+s.peak.heaven.level+s.peak.hell.level)+[0,15,15,35][g(1,0)])*(1+.2*k(0,0))*(1+.04*st)*bag*(g(3,3)?.5:1);
  if(this.m=='hell')max*=.98**this.cps;
  let sp=1+.05*k(1,1)+(g(0,2)?.08:0)+(n.Stride>1?.05:0)+(g(3,2)?(g(3,2)>2?.02:.01)*this.cps:0)+.1*k(4,1)*miss+(low&&n.Ember>3?.25:0)+(g(0,3)&&miss>(g(0,3)>2?.6:.75)?.2:0)+(this.lin>0?.3:0)-(g(0,1)&&g(0,1)<3?.05:0);
  if(this.gale>0)sp*=this.galeX;
  let c=(1-.05*k(1,0))*(g(3,3)?(g(3,3)>2?.35:.4):1)*(g(1,3)?(g(1,3)>2?1.075:1.15):1)*(1+.05*k(4,2))*(this.gale>0&&this.tail?.7:1)*(this.chili>0&&!this.free?1.2:1);
  if(low)c*=(n.Ember>1?.85:1)*(1-.1*k(1,2));
  this.e={max,sp:2*sp,c,heal:1+(n.Breath>1?.1:0)+(g(1,3)?.3:0),fat:(1-.08*k(0,4))*(n.Ward>5?.7:1),haz:(1-.15*k(0,2))*(1-(g(2,1)?(g(2,1)>2?.35:.2):0))*(n.Ward>1?.5:1),
   earn:(1+(n.Fortune>1?.1:0)+(g(0,4)?(g(0,4)>2?.2:.1):0)+(g(1,4)?(g(1,4)>2?.02:.01)*this.cps:0)+.15*k(4,2))*this.M.pay,
   cd:(1-.05*k(2,2))*(n.Faith>1?.9:1),dur:1+(g(1,5)?(g(1,5)>2?.4:.2):0),slots:3+k(2,6)};
  if(this.st>max)this.st=max}
 // fatigue can be eased, but the height itself always keeps 60% of it
 ease(n){this.fat=Math.max(this.nat*.6,this.fat-n)}
 // cost of the next step: part effort, part time, so moving faster also saves stamina
 cost(){const f=Math.floor(this.fat);return 2*(1+.1*f+TUNE.q*f*f)*this.e.c*(.6+.4*2/this.e.sp)}
 heal(p,flat=0){const v=(p*this.e.max+flat)*this.e.heal,o=this.st+v-this.e.max;this.st=Math.min(this.e.max,this.st+v);if(o>0&&this.k(3,4))this.store=Math.min(this.store+o,.05*this.k(3,4)*this.e.max);this.on('heal',v)}
 pay(n,why){const v=n*this.e.earn+this.carry,i=Math.floor(v);this.carry=v-i;this.earned+=i;this.s.steps+=i;this.s.total+=i;if(why)this.on('pay',{n:i,why})}
 leap(n){n=n*(1+.08*this.k(3,0))*(this.n.Stride>5?1.4:1)+(this.lc||0);this.lc=n%1;n=Math.floor(n);this.leapQ+=n;if(this.g(1,2))this.heal(this.g(1,2)>2?.02:.01);this.on('leap',n)}

 // ---------- things on the stairs
 fill(){while(this.gen<this.h+26){const i=++this.gen;if(i>=TOP||i%this.M.cp==0||i<this.start+6)continue;const z=Math.min(3,Math.floor(i/ZONE)),tr=i%ZONE>=200;
   if(i>=this.nextHaz){this.obj[i]={k:'haz',z,hp:z>1?2:1};this.nextHaz=i+(tr?6+Math.floor(this.rnd()*4):15+Math.floor(this.rnd()*12));continue}
   if(this.rnd()<.075*(1+.1*this.k(2,1))){const x=this.rnd(),gold=.1*(this.n.Fortune>5?3:1);this.obj[i]={k:x<gold?'gold':x<gold+.42?'water':'coin'}}
   else if((this.m=='heaven'||this.m=='god')&&i%40==20)this.obj[i]={k:'gust',hp:1}}}
 collect(i){const o=this.obj[i];if(!o)return;delete this.obj[i];const x=(this.n.Fortune>3?2:1)*(this.mag>0&&this.magX?2:1);
  if(o.k=='water'){this.heal(.05*x*(this.g(3,0)?2:1),0);if(this.g(3,0)>2)this.ease(1);this.on('get',{i,k:o.k})}
  else{this.on('get',{i,k:o.k});this.pay((o.k=='gold'?(this.k(2,5)?20:10):3+this.zone)*x,o.k)}}
 tap(i){const o=this.obj[i];if(!o||i<=this.h||i>this.h+14)return false;if(o.k=='haz'||o.k=='gust'){o.hp--;if(o.hp<1)delete this.obj[i];this.on('smash',{i,o});return true}this.collect(i);return true}
 meet(i){const o=this.obj[i];if(!o)return;
  if(o.k!='haz'&&o.k!='gust'){if(this.mag>0||(this.g(2,4)&&(o.k=='gold'||this.g(2,4)>2)))this.collect(i);else delete this.obj[i];return}
  delete this.obj[i];
  if(o.k=='gust'){if(this.k(3,3)){this.leap(3*this.k(3,3));return}if(this.block())return;this.h=Math.max(this.lastCp,this.h-3);this.on('gust');return}
  const name=this.M.haz[o.z];if(name=='Fire'&&this.k(4,3)){this.heal(.02*this.k(4,3));return}
  if(name=='Loose rock'&&this.g(0,1))return this.on('block');if(this.block())return;
  this.hit=true;const d=(5+.07*this.e.max)*this.e.haz;this.st-=d;this.on('hurt',d)}
 block(){if(this.guard>0){this.guard--;this.on('block');if(this.rebound)this.heal(.1);return true}
  if(this.n.Ward>3&&this.wardZone!=this.lastCp){this.wardZone=this.lastCp;this.on('block');return true}return false}

 // ---------- climbing
 step(){const leap=this.leapQ>0;this.h++;const fresh=this.h>this.top;if(fresh)this.top=this.h;
  if(leap)this.leapQ--;else{this.walked++;const w=this.walked;
   if(this.free>0)this.free--;else if(this.blood>0)this.blood--;
   else if(!(this.still>0)&&!(this.k(4,5)&&this.pct<.25&&w%2)){let c=this.cost();if(this.store>0){const u=Math.min(this.store,c);this.store-=u;c-=u}this.st-=c;if(this.chili>0)this.chili--}
   if(this.lin>0)this.lin--;
   const ms=this.g(0,0);if(ms&&w%(ms>2?5:10)==0)this.heal(0,1);if(this.k(0,1)&&w%25==0)this.heal(.01*this.k(0,1));
   if(this.k(1,3)&&this.rnd()<.06*this.k(1,3))this.leapQ++;if(this.k(1,5)&&w%10==0)this.leap(3);if(this.n.Stride>3&&w%20==0)this.leap(2);
   const vp=this.g(2,2);if(vp&&w%(vp>2?20:30)==0)this.leap(4);
   this.meet(this.h)}
  if(leap&&this.obj[this.h]){if((this.mag>0||this.g(2,4)>2)&&this.obj[this.h].k!='haz'&&this.obj[this.h].k!='gust')this.collect(this.h);else delete this.obj[this.h]}
  const tur=this.g(3,1)?(this.g(3,1)>2?100:50):0;
  if(this.fatPause>0)this.fatPause--;else if(this.h-this.start>tur){this.fat+=this.e.fat/25;this.nat+=this.e.fat/25}
  if(fresh){let x=1;if(this.hour>0){this.hour--;x*=this.hourX}if(this.purse>0){this.purse--;x*=2}this.pay(x);
   const xp=(1+.08*this.k(2,0))*this.M.xp+this.xcarry,xi=Math.floor(xp);this.xcarry=xp-xi;this.xp+=xi;const u=addXp(this.s,this.m,xi);if(u){this.ups+=u;this.calc();this.heal(.1);this.on('level')}}
  this.on('step',{leap});this.fill();
  if(this.h>=TOP){this.wait='summit';this.over='summit';this.finish();this.on('summit');return}
  if(this.h%this.M.cp==0&&this.h>this.lastCp)this.checkpoint();
  else if(fresh&&this.h%ZONE==200)this.on('trial',this.zone)}
 checkpoint(){this.lastCp=this.h;this.cps++;this.calc();const g=(a,b)=>this.g(a,b);
  this.heal(.05+.05*this.k(0,3)+(g(2,0)?(g(2,0)>2?.1:.05):0)+(this.n.Breath>3?.15:0));
  if(this.k(0,6))this.fatPause=Math.max(this.fatPause,25);if(this.k(3,2))this.still=Math.max(this.still,2*this.k(3,2));
  if(g(0,5))this.bl.forEach(b=>b.cd=Math.max(0,b.cd-(g(0,5)>2?12:5)));if(this.n.Faith>3)this.bl.forEach(b=>b.cd=0);
  this.cpCasts=g(2,5)?(g(2,5)>2?2:1):0;
  if(this.k(4,6)&&!this.hit)this.pay(100/this.e.earn,'unhurt');this.hit=false;
  if(this.chest){this.chest=0;this.pay(60,'chest');this.giveItem()}
  if(this.h%ZONE==0)this.pay(40*(this.h/ZONE),'guardian');
  if(this.k(3,5))this.leap(20);
  this.offer();this.on('checkpoint')}
 giveItem(){if(this.s.items.length<slotsOf(this.s)){const c=ITEMS.map((x,i)=>i).filter(i=>ITEMS[i][2]<2),i=c[Math.floor(this.rnd()*c.length)];this.s.items.push(i);this.on('item',i)}}

 // ---------- blessings
 offer(){const c=[];BLESS.forEach((b,i)=>{const h=this.bl.find(x=>x.i==i);if(h){if(h.rank<3)c.push({k:'up',i,rank:h.rank+1})}else if(this.bl.length<this.e.slots)c.push({k:'new',i})});
  const out=[],n=this.g(3,5)?4:3;while(out.length<n&&c.length)out.push(c.splice(Math.floor(this.rnd()*c.length),1)[0]);
  for(const k of ['rest','calm','alms'])if(out.length<n)out.push({k});
  if(this.k(4,4))out.push({k:'sell'});this.offers=out;this.wait='shrine'}
 choose(o){this.wait=null;this.offers=null;
  if(o.k=='new'){this.bl.push({i:o.i,rank:this.g(3,5)>2?2:1,evo:0,cd:0,cdMax:1})}
  else if(o.k=='up'){const b=this.bl.find(x=>x.i==o.i);if(++b.rank>2){this.evolving=b;this.wait='evolve'}}
  else if(o.k=='rest')this.heal(.2);else if(o.k=='calm')this.ease(2);else if(o.k=='alms')this.pay(40,'alms');else if(o.k=='sell')this.pay(60*this.k(4,4),'sold');
  this.calc();this.on('chosen',o)}
 evolve(e){const b=this.evolving;b.rank=3;b.evo=e;this.evolving=null;this.wait=null;this.on('evolved',b)}
 cast(x){const b=this.bl[x];if(!b||b.cd>0||this.wait||(b.i==10&&!this.last))return false;let times=1;this.casts++;
  if(this.cpCasts>0){this.cpCasts--;times=2}if(this.n.Faith>5&&this.casts%3==0)times=2;
  for(let i=0;i<times;i++)this.effect(b);if(b.i!=10)this.last=b;
  let cd=BLESS[b.i][2];if(b.i==0&&b.evo==1)cd=45;if(b.i==10&&b.evo==2)cd=25;cd*=this.e.cd*(b.rank>1?.8:1);
  b.cdMax=cd;b.cd=this.rnd()<.1*this.k(2,4)?0:cd;
  const r=(this.n.Breath>5?.05:0)+.03*this.k(3,1);if(r)this.heal(r);this.calc();this.on('cast',b);return true}
 effect(b){const e=b.evo,D=this.e.dur,B=this;switch(b.i){
  case 0:if(e==2)B.rain=8*D;else B.heal(e?.3:.15);break;
  case 1:B.still=Math.max(B.still,(e==1?7:4)*D);if(e==2)B.ease(1);break;
  case 2:B.guard=Math.max(B.guard,0)+(e==1?3:1);B.rebound=e==2;break;
  case 3:B.ease(e==1?4:2);if(e==2)B.fatPause+=50;break;
  case 4:if(e==2)for(let i=0;i<3;i++)B.leap(4);else B.leap(e?14:8);break;
  case 5:B.gale=6*D;B.galeX=e==1?3:2;B.tail=e==2;break;
  case 6:if(!(e==2&&B.pct<.25))B.st=Math.max(1,B.st-(e==1?.2:.1)*B.e.max);B.free+=e==1?18:10;break;
  case 7:B.vow=10*D;B.vowRise=e==1?.5:.25;B.vowFree=e==2?15:0;break;
  case 8:B.hour=e==1?5:e==2?40:15;B.hourX=e==1?12:e==2?2:3;break;
  case 9:B.mag=8*D;B.magX=e==1;for(let i=B.h+3,c=0;c<3&&i<TOP;i++)if(!B.obj[i]&&i%B.M.cp){B.obj[i]={k:B.rnd()<.4?'water':'coin'};c++;i++}if(e==2)B.giveItem();break;
  case 10:for(let i=0;i<(e==1?2:1);i++)if(B.last)B.effect(B.last);break;
  case 11:B.bl.forEach(x=>{if(x!=b)x.cd=Math.max(0,x.cd-15)});if(e==1){const l=B.longest(b);if(l)l.cd=0}if(e==2)B.sand=15*D}}
 longest(not){return this.bl.filter(b=>b!=not&&b.cd>0).sort((a,b)=>b.cd-a.cd)[0]}
 use(x){const i=this.s.items[x];if(i==null||this.wait)return false;const B=this;
  if(i==10&&!B.longest())return false;let ev;if(i==11&&!(ev=B.bl.find(b=>b.rank<3)))return false;
  B.s.items.splice(x,1);
  [()=>B.heal(0,25),()=>B.heal(.3),()=>B.guard++,()=>B.ease(3),()=>B.leap(30),()=>B.lin=50,()=>{B.free+=10;B.chili=10},()=>{B.st=Math.min(B.st,.1*B.e.max);B.free+=40},()=>B.purse=50,()=>B.chest=1,()=>B.longest().cd=0,()=>{B.evolving=ev;B.wait='evolve'}][i]();
  B.calc();B.on('use',i);return true}

 // ---------- last push
 pushPos(){const t=this.push.t*.95%2;return t<1?t:2-t}
 pushTap(){const p=this.push;if(!p)return;const d=Math.abs(this.pushPos()-p.c),r=d<p.w*.17?'perfect':d<p.w/2?'good':'miss';let n=r=='perfect'?(this.k(1,6)?30:15):r=='good'?10:4;
  n+=this.g(2,3)?(this.g(2,3)>2?10:5):0;this.free+=n;this.push=null;this.on('push',{r,n})}

 tick(dt){if(this.wait||this.over)return;this.t+=dt;this.s.time+=dt;
  if(this.push){this.push.t+=dt;if(this.push.t>4.5)this.pushTap()}
  for(const k of ['still','vow','gale','mag','sand'])if(this[k]>0)this[k]-=dt;
  if(this.rain>0){this.rain-=dt;this.heal(.03*dt)}
  for(const b of this.bl)if(b.cd>0)b.cd=Math.max(0,b.cd-dt*(this.sand>0?2:1));
  this.calc();
  this.f+=dt*(this.leapQ>0?14:this.e.sp*(this.push?.35:1));
  while(this.f>=1&&!this.wait&&!this.over){this.f-=1;this.step();if(this.st<=0)this.fall()}
  if(this.wait)this.f=0;
  const lim=1+this.k(1,6);if(this.pct<.15&&!this.low&&this.pushes<lim&&!this.free&&!this.over&&!this.wait){this.low=true;this.pushes++;this.push={t:0,c:.3+this.rnd()*.5,w:.24*(1+.25*this.k(1,4))};this.on('pushOpen')}
  if(this.pct>.3)this.low=false}
 fall(){const u=this.used,rise=(k,p)=>{u[k]=1;this.st=p*this.e.max;this.on('rise',k);return true};
  if(this.over=='summit')return;
  if(this.free>0||this.leapQ>0||this.blood>0){this.st=Math.max(this.st,.001);return}
  if(this.k(4,0)&&!u.blood){this.st=.001;u.blood=1;this.blood=5*this.k(4,0);return this.on('rise','blood')}
  if(this.vow>0){this.vow=0;this.free+=this.vowFree;return rise('Phoenix Vow',this.vowRise)}
  if(this.n.Ember>5&&!u.Ember){this.free+=25;return rise('Ember',.02)}
  if(this.g(1,1)&&!u['Bear Coat'])return rise('Bear Coat',this.g(1,1)>2?.3:.15);
  if(this.k(0,5)&&!u['Mountain Heart'])return rise('Mountain Heart',.6);
  if(this.k(3,6)&&!u['Second Dawn']){this.ease(this.fat/2);return rise('Second Dawn',1)}
  this.st=0;this.over='fall';this.push=null;this.finish();this.on('fall')}
 finish(){const s=this.s;s.runs++;this.prevBest=s.best[this.m];s.best[this.m]=Math.max(this.prevBest,this.top);s.last[this.m]=this.top;if(this.over=='summit')s.won[this.m]=1;openShop(s,this.rnd)}
}
