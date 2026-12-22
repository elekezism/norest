// One climb, from the first step to the collapse. No drawing here, so the balance test can play it without a browser.
import {BLESSINGS,ITEMS,MOUNTAINS,REGIONS,HAZARDS,TOP,ZONE} from '../../content/index.mjs';
import {bag,extraStars,sources,total} from './stats.mjs';
import {addXp} from './save.mjs';
import {openShop,slots} from './shop.mjs';
import {formOf,perform} from './actions.mjs';
export const TUNE={bite:.013}; // how sharply fatigue bites up high

export class Run{
 constructor(save,{rnd=Math.random,on=()=>{}}={}){this.s=save;const M=MOUNTAINS[save.mount],h=save.start||0;
  Object.assign(this,{rnd,on,m:save.mount,M,h,f:0,t:0,earned:0,xp:0,bl:[],obj:{},ups:0,walked:0,leapQ:0,free:0,fat:0,fatPause:0,cps:0,guard:0,rebound:0,still:0,rain:0,vow:0,vowRise:0,vowFree:0,rush:0,rushBy:2,rushCost:1,mag:0,magX:false,sand:0,
   golden:0,goldenX:1,purse:0,swift:0,chili:0,chest:0,casts:0,doubled:0,last:null,store:0,wait:null,push:null,pushes:0,low:false,used:{},hit:false,over:null,carry:0,xpCarry:0,leapCarry:0,blood:0,blockedAt:-1,start:h,top:h,lastCp:h});
  this.calc();this.fat=M.fatigue+h/25*this.e.fatigue;this.st=this.e.max;this.gen=h+4;this.nextHaz=h+24;this.fill();
  if(this.x.startLeap)this.leap(this.x.startLeap);if(h)this.offer()}
 get pct(){return this.st/this.e.max}
 get zone(){return Math.min(3,Math.floor(this.h/ZONE))}
 get region(){return this.M.names?.[this.zone]||REGIONS[this.M.regions[this.zone]].name}
 get trial(){return this.h%ZONE>=ZONE-50}
 // add up every bonus again. x holds the plain totals, e the numbers the climb uses
 calc(){const s=this.s,key=this.bl.map(b=>b.id)+'|'+s.items;if(key!=this.key){this.key=key;const q=sources(s,this.bl,this.m);this.src=q.all;this.n=q.affinity;this.hooks=q.all.filter(a=>a.fx.every);this.rises=q.all.filter(a=>a.fx.rise)}
  const share=this.st!=null&&this.e?this.st/this.e.max:1,x=this.x=total(this.src,share);
  const max=(100+3*(s.level+s.peak.heaven.level+s.peak.hell.level)+x.maxFlat)*x.max*(1+.04*extraStars(s))*(1-(bag(s)?.weight||0))*(1-(this.M.shrink||0))**this.cps;
  const sp=(1+x.speed+x.speedPerShrine*this.cps+x.speedMissing*(1-share)+(this.swift>0?.3:0))*(this.rush>0?this.rushBy:1);
  this.e={max,sp:2*sp,cost:x.cost*(this.rush>0?this.rushCost:1)*(this.chili>0&&!this.free?1.2:1),fatigue:x.fatigue,earn:(1+x.earn+x.earnPerShrine*this.cps)*this.M.pay};
  if(this.st>max)this.st=max}
 // remove fatigue, always the full amount, down to none
 ease(n){const was=Math.floor(this.fat);this.fat=Math.max(0,this.fat-n);this.on('calm',was-Math.floor(this.fat))}
 // cost of the next step: part effort, part time, so moving faster also saves stamina
 cost(){const f=Math.floor(this.fat);return 2*(1+.1*f+TUNE.bite*f*f)*this.e.cost*(.6+.4*2/this.e.sp)}
 heal(share,flat=0){const v=(share*this.e.max+flat)*(1+this.x.recovery),o=this.st+v-this.e.max;this.st=Math.min(this.e.max,this.st+v);if(o>0&&this.x.overheal)this.store=Math.min(this.store+o,this.x.overheal*this.e.max);this.on('heal',v)}
 pay(n,why){const v=n*this.e.earn+this.carry,i=Math.floor(v);this.carry=v-i;this.earned+=i;this.s.steps+=i;this.s.total+=i;if(why)this.on('pay',{n:i,why})}
 leap(n){n=n*this.x.leapLength+this.leapCarry;this.leapCarry=n%1;n=Math.floor(n);this.leapQ+=n;if(this.x.leapHeal)this.heal(this.x.leapHeal);this.on('leap',n)}

 // ---------- things on the stairs
 fill(){while(this.gen<this.h+26){const i=++this.gen;if(i>=TOP||i%this.M.shrine==0||i<this.start+6)continue;const z=Math.min(3,Math.floor(i/ZONE)),tr=i%ZONE>=ZONE-50;
   if(i>=this.nextHaz){this.obj[i]={k:'haz',id:this.M.hazards[z],hp:z>1?2:1};this.nextHaz=i+(tr?6+Math.floor(this.rnd()*4):15+Math.floor(this.rnd()*12));continue}
   if(this.rnd()<.075*(1+this.x.pickups)){const x=this.rnd(),gold=.1*(1+this.x.goldOdds);this.obj[i]={k:x<gold?'gold':x<gold+.42?'water':'coin'}}
   else if(this.M.gusts&&i%40==20)this.obj[i]={k:'gust',id:'gale',hp:1}}}
 collect(i){const o=this.obj[i];if(!o)return;delete this.obj[i];const x=(1+this.x.pickupValue)*(this.mag>0&&this.magX?2:1);this.on('get',{i,k:o.k});
  if(o.k=='water'){this.heal(.05*x*(1+this.x.water));if(this.x.waterCalm)this.ease(this.x.waterCalm)}
  else this.pay((o.k=='gold'?10+this.x.goldPay:3+this.zone)*x,o.k)}
 tap(i){const o=this.obj[i];if(!o||i<=this.h||i>this.h+14)return false;if(o.hp){o.hp--;if(o.hp<1)delete this.obj[i];this.on('smash',{i,o});return true}this.collect(i);return true}
 meet(i){const o=this.obj[i];if(!o)return;
  if(!o.id){if(this.mag>0||(o.k=='gold'?this.x.autoGold:this.x.autoAll))this.collect(i);else delete this.obj[i];return}
  delete this.obj[i];
  if(o.k=='gust'){if(this.x.gustLeap){this.leap(this.x.gustLeap);return}if(this.block())return;this.h=Math.max(this.lastCp,this.h-3);this.on('gust');return}
  const kind=HAZARDS[o.id].kind;if(kind=='fire'&&this.x.fireHeal){this.heal(this.x.fireHeal);return}
  if(kind&&this.x.proof&&this.x.proof.has(kind))return this.on('block');if(this.block())return;
  this.hit=true;const d=(5+.07*this.e.max)*this.x.hazard;this.st-=d;this.on('hurt',d)}
 block(){if(this.guard>0){this.guard--;this.on('block');if(this.rebound)this.heal(this.rebound);return true}
  if(this.x.shrineBlock&&this.blockedAt!=this.lastCp){this.blockedAt=this.lastCp;this.on('block');return true}return false}

 // ---------- climbing
 step(){const leap=this.leapQ>0,x=this.x;this.h++;const fresh=this.h>this.top;if(fresh)this.top=this.h;
  if(leap)this.leapQ--;else{const w=++this.walked;
   if(this.free>0)this.free--;else if(this.blood>0)this.blood--;
   else if(!(this.still>0)&&!(x.halfSteps&&w%2)){let c=this.cost();if(this.store>0){const u=Math.min(this.store,c);this.store-=u;c-=u}this.st-=c;if(this.chili>0)this.chili--}
   if(this.swift>0)this.swift--;
   const due=this.hooks.filter(k=>w%k.fx.every==0);for(const {fx,times} of due)if(fx.heal||fx.sip)this.heal((fx.heal||0)*times,(fx.sip||0)*times);
   if(x.doubleStep&&this.rnd()<x.doubleStep)this.leapQ++;for(const {fx,times} of due)if(fx.leap)this.leap(fx.leap*times);
   this.meet(this.h)}
  if(leap&&this.obj[this.h]){if((this.mag>0||x.autoAll)&&!this.obj[this.h].id)this.collect(this.h);else delete this.obj[this.h]}
  if(this.fatPause>0)this.fatPause--;else if(this.h-this.start>x.fatigueAfter){this.fat+=this.e.fatigue/25}
  if(fresh){let v=1;if(this.golden>0){this.golden--;v*=this.goldenX}if(this.purse>0){this.purse--;v*=2}this.pay(v);
   const xp=(1+x.xp)*this.M.xp+this.xpCarry,n=Math.floor(xp);this.xpCarry=xp-n;this.xp+=n;const u=addXp(this.s,this.m,n);if(u){this.ups+=u;this.calc();this.heal(.1);this.on('level')}}
  this.on('step',{leap});this.fill();
  if(this.h>=TOP){this.wait='summit';this.over='summit';this.finish();this.on('summit');return}
  if(this.h%this.M.shrine==0&&this.h>this.lastCp)this.checkpoint();
  else if(fresh&&this.h%ZONE==ZONE-50)this.on('trial',this.zone)}
 checkpoint(){this.lastCp=this.h;this.cps++;this.calc();const x=this.x;
  this.heal(.05+x.shrineHeal);
  if(x.shrinePause)this.fatPause=Math.max(this.fatPause,x.shrinePause);if(x.shrineStill)this.still=Math.max(this.still,x.shrineStill);
  if(x.shrineHasten)this.bl.forEach(b=>b.cd=Math.max(0,b.cd-x.shrineHasten));if(x.shrineReset)this.bl.forEach(b=>b.cd=0);
  this.doubled=x.shrineDouble;
  if(x.unhurtPay&&!this.hit)this.pay(x.unhurtPay/this.e.earn,'unhurt');this.hit=false;
  if(this.chest){this.chest=0;this.pay(60,'chest');this.giveItem()}
  if(this.h%ZONE==0)this.pay(40*(this.h/ZONE),'guardian');
  if(x.shrineLeap)this.leap(x.shrineLeap);
  this.offer();this.on('checkpoint')}
 giveItem(){if(this.s.items.length<slots(this.s)){const c=Object.keys(ITEMS).filter(i=>ITEMS[i].rarity<2),i=c[Math.floor(this.rnd()*c.length)];this.s.items.push(i);this.on('item',i)}}

 // ---------- blessings and items
 offer(){const c=[];for(const id in BLESSINGS){const h=this.bl.find(b=>b.id==id);if(h){if(h.rank<3)c.push({k:'up',id,rank:h.rank+1})}else if(this.bl.length<3+this.x.blessings)c.push({k:'new',id})}
  const out=[],n=3+this.x.shrineChoices;while(out.length<n&&c.length)out.push(c.splice(Math.floor(this.rnd()*c.length),1)[0]);
  for(const k of ['rest','calm','alms'])if(out.length<n)out.push({k});
  if(this.x.sellBlessing)out.push({k:'sell'});this.offers=out;this.wait='shrine'}
 choose(o){this.wait=null;this.offers=null;
  if(o.k=='new')this.bl.push({id:o.id,rank:1+this.x.newRank,evo:0,cd:0,cdMax:1});
  else if(o.k=='up'){const b=this.bl.find(x=>x.id==o.id);if(++b.rank>2){this.evolving=b;this.wait='evolve'}}
  else if(o.k=='rest')this.heal(.2);else if(o.k=='calm')this.ease(2);else if(o.k=='alms')this.pay(40,'alms');else if(o.k=='sell')this.pay(this.x.sellBlessing,'sold');
  this.calc();this.on('chosen',o)}
 evolve(form){const b=this.evolving;b.rank=3;b.evo=form;this.evolving=null;this.wait=null;this.on('evolved',b)}
 effect(b){perform(this,formOf(b).do,1+this.x.duration,b)}
 cast(i){const b=this.bl[i];if(!b||b.cd>0||this.wait)return false;const form=formOf(b),echo=!!form.do.echo;if(echo&&!this.last)return false;let times=1;this.casts++;
  if(this.doubled>0){this.doubled--;times=2}if(this.x.thirdCast&&this.casts%3==0)times=2;
  for(let k=0;k<times;k++)this.effect(b);if(!echo)this.last=b;
  const cd=(form.cooldown||BLESSINGS[b.id].cooldown)*this.x.cooldown*(b.rank>1?.8:1);
  b.cdMax=cd;b.cd=this.rnd()<this.x.freeCast?0:cd;
  if(this.x.castHeal)this.heal(this.x.castHeal);this.calc();this.on('cast',b);return true}
 longest(not){return this.bl.filter(b=>b!=not&&b.cd>0).sort((a,b)=>b.cd-a.cd)[0]}
 use(i){const id=this.s.items[i];if(!id||this.wait)return false;const it=ITEMS[id];
  if(it.needs=='cooldown'&&!this.longest()||it.needs=='fatigue'&&this.fat<1||it.needs=='blessing'&&!this.bl.some(b=>b.rank<3))return false;
  this.s.items.splice(i,1);perform(this,it.do);this.calc();this.on('use',id);return true}

 // ---------- last push
 pushPos(){const t=this.push.t*.95%2;return t<1?t:2-t}
 pushTap(){const p=this.push;if(!p)return;const d=Math.abs(this.pushPos()-p.c),r=d<p.w*.17?'perfect':d<p.w/2?'good':'miss';
  const n=(r=='perfect'?(this.x.pushTwice?30:15):r=='good'?10:4)+this.x.pushSteps;this.free+=n;this.push=null;this.on('push',{r,n})}

 tick(dt){if(this.wait||this.over)return;this.t+=dt;this.s.time+=dt;
  if(this.push){this.push.t+=dt;if(this.push.t>4.5)this.pushTap()}
  for(const k of ['still','vow','rush','mag','sand'])if(this[k]>0)this[k]-=dt;
  if(this.rain>0){this.rain-=dt;this.heal(.03*dt)}
  for(const b of this.bl)if(b.cd>0)b.cd=Math.max(0,b.cd-dt*(this.sand>0?2:1));
  this.calc();
  this.f+=dt*(this.leapQ>0?14:this.e.sp*(this.push?.35:1));
  while(this.f>=1&&!this.wait&&!this.over){this.f-=1;this.step();if(this.st<=0)this.fall()}
  if(this.wait)this.f=0;
  if(this.pct<.15&&!this.low&&this.pushes<1+this.x.pushTwice&&!this.free&&!this.over&&!this.wait){this.low=true;this.pushes++;this.push={t:0,c:.3+this.rnd()*.5,w:.24*(1+this.x.pushWidth)};this.on('pushOpen')}
  if(this.pct>.3)this.low=false}
 // out of stamina: look for anything that lifts him up again
 fall(){if(this.over=='summit')return;
  if(this.free>0||this.leapQ>0||this.blood>0){this.st=Math.max(this.st,.001);return}
  const rise=(name,share)=>{this.st=share*this.e.max;this.on('rise',name)};
  if(this.x.bloodSteps&&!this.used.blood){this.st=.001;this.used.blood=1;this.blood=this.x.bloodSteps;return this.on('rise','blood')}
  if(this.vow>0){this.vow=0;this.free+=this.vowFree;return rise('Phoenix Vow',this.vowRise)}
  const order={bonus:0,gear:1,skill:2},r=this.rises.filter(a=>!this.used[a.name]).sort((a,b)=>order[a.from]-order[b.from])[0];
  if(r){this.used[r.name]=1;if(r.fx.free)this.free+=r.fx.free;if(r.fx.calmHalf)this.ease(this.fat/2);return rise(r.name,r.fx.rise)}
  this.st=0;this.over='fall';this.push=null;this.finish();this.on('fall')}
 finish(){const s=this.s;s.runs++;this.prevBest=s.best[this.m];s.best[this.m]=Math.max(this.prevBest,this.top);s.last[this.m]=this.top;if(this.over=='summit')s.won[this.m]=1;openShop(s,this.rnd)}}
