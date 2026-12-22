// Ties it together: the save, the current climb, the world picture and the screens.
import {AFFINITIES,BLESSINGS,GEAR,INTRO,ITEMS,MOUNTAINS} from '../content/index.mjs';
import * as Save from './rules/save.mjs';import * as Shop from './rules/shop.mjs';import {Run} from './rules/run.mjs';import {formOf} from './rules/actions.mjs';import {stars} from './rules/stats.mjs';
import {openWorld} from './view/world.mjs';import {ROOT,load} from './view/pictures.mjs';
import {$,toast} from './ui/parts.mjs';import {camp} from './ui/camp.mjs';import * as Screen from './ui/screens.mjs';import * as Hud from './ui/hud.mjs';
import {setMood,setSound,sfx,wake} from './ui/sound.mjs';

let S=Save.loadSave(),run=null,view='title',tab='shop',tree='body',scene=0,paused=false,sure=false,result=null,world;
let t=0,pose='climb',fallT=0,shake=0,trial=0,eyes=0;
const save=()=>Save.store(S),calm=matchMedia('(prefers-reduced-motion:reduce)');setSound(S.set.sound);

// ---------- what happens on the stair, shown and heard
const GOLD='#ffc93c',RED='#ff7a63';
const fly=(txt,i,c='#fff',big)=>{const p=world.spot(i??(run?run.h+run.f:0)),e=document.createElement('span');e.textContent=txt;e.style.cssText=`left:${Math.max(60,Math.min(innerWidth-60,p.x))}px;top:${p.y-24-(i==null?100+Math.random()*24:0)}px;color:${c}`;if(big)e.className='big';$('fly').append(e);setTimeout(()=>e.remove(),big?1700:1000);while($('fly').childElementCount>14)$('fly').firstChild.remove()};
const tip=(k,x)=>{if(!S.seen[k]){S.seen[k]=1;toast(x,4200)}};
const guardian=()=>MOUNTAINS[S.mount].guardians[run?.zone??0];
const EVENTS={
 step(d){sfx.step(d.leap);if(run.h==run.prevB+1&&run.prevB>=20){toast('New best height!');sfx.level();world.burst(run.h,GOLD,20);world.show('shine')}if(run.h==8)tip('tap','Tap things on the steps ahead of him, or press Space')},
 get(d){sfx.get(d.k);world.show('shine',d.i,{size:d.k=='gold'?1.1:.6,lift:30});if(d.k=='water')fly('Water',d.i,'#8fdcff');else if(d.k=='gold')world.burst(d.i,GOLD,18)},
 pay(d){fly('+'+d.n+({chest:' chest',guardian:' guardian beaten',unhurt:' unhurt'}[d.why]||''),d.why=='coin'?run.h+1:null,GOLD,d.why!='coin')},
 smash(d){sfx.smash();if(d.o.hp<1){world.show('smash',d.i,{size:.9,lift:36});fly('Smash!',d.i)}else{d.o.hit=1;world.burst(d.i,'#e8dcc8',10)}},
 hurt(d){sfx.hurt();shake=.35;world.play('hurt');fly('-'+Math.round(d),null,RED,1);tip('hurt','Tap hazards before he reaches them')},
 calm(n){fly(n?`-${n} fatigue`:'No fatigue left',null,'#8fdcff',1)},
 gust(){sfx.hurt();shake=.2;world.play('hurt');fly('Blown back 3',null,'#cfe9ff',1)},
 block(){sfx.block();world.show('shield',null,{size:1.4});fly('Blocked',null,'#dfe9ee')},
 level(){sfx.level();world.show('ring',null,{size:1.5,time:.7});fly('Level up!',null,'#7fe0c4',1)},
 trial(){sfx.god();toast(`Guardian: ${guardian()[1]}. Survive 50 steps`,3000)},
 pushOpen(){sfx.push()},
 push(d){({perfect:sfx.perfect,good:sfx.level,miss:sfx.miss})[d.r]();fly(`${d.r=='perfect'?'Perfect! ':''}${d.n} free steps`,null,d.r=='miss'?'#fff':GOLD,1);if(d.r!='miss')world.show('shine',null,{size:d.r=='perfect'?1.8:1.2,time:.6})},
 rise(d){sfx.rise();toast(d=='blood'?'Blood Price: a few more steps':d+' lifts him up');if(d!='blood'){world.play('rise');world.show('light',null,{size:1.6,time:1,lift:50})}},
 cast(b){sfx.cast();world.play('bless');world.show('light',null,{size:1.3,time:.6,lift:50});const c=AFFINITIES[BLESSINGS[b.id].affinity].color;fly(formOf(b).name,null,c,1);world.burst(run.h,c,12)},
 use(id){sfx.cast();fly(ITEMS[id].name,null,'#fff',1);world.show('ring',null,{size:1.2})},
 item(id){fly('Found '+ITEMS[id].name,null,'#fff',1)},
 checkpoint(){sfx.shrine();world.show('light',null,{size:1.6,time:.9,lift:50});save();setTimeout(render,320)},
 fall(){sfx.fall();pose='collapse';fallT=2.3;shake=.25;save()},
 summit(){sfx.rare();pose='look';fallT=1.8;save()}};

// ---------- moving between screens
function climb(){wake();pose='climb';paused=false;result=null;Hud.reset();setMood(S.mount);
 run=new Run(S,{on:(e,d)=>run&&EVENTS[e]?.(d)});run.prevB=S.best[S.mount];view='run';world.ready(S.mount,run.h);MOUNTAINS[S.mount].guardians.forEach(g=>world.guardian(g[0]));Hud.build(run);render();save()}
function toCamp(){result={h:run.top,earned:run.earned,ups:run.ups,best:run.prevB,m:S.mount,won:run.over=='summit'};$('hud').hidden=true;tab=result.ups&&Save.pointsLeft(S,'body')>0?'skills':'shop';view=result.won?'summit':'camp';save();render()}
const done=(ok,yes=sfx.tap)=>{ok?yes():sfx.no();save();render()};
const ACT={
 start(){wake();sfx.tap();if(S.runs&&!S.shop.offers.length)Shop.openShop(S);if(S.seen.intro)S.runs?ACT.camp():climb();else{view='intro';scene=0;render()}},
 next(){wake();if(++scene>=INTRO.length){S.seen.intro=1;climb()}else{if(INTRO[scene].loud){sfx.god();shake=.5}else sfx.tap();render()}},
 skip(){S.seen.intro=1;climb()},climb,camp(){view='camp';tab='shop';render()},title(){view='title';render()},
 tab(x){tab=x;done(1)},tree(x){tree=x;done(1)},from(x){S.start=+x;done(1)},mount(x){S.mount=x;S.start=0;setMood(x);world.ready(x,0);done(1)},
 choose(x){sfx.level();run.choose(run.offers[x]);Hud.build(run);render()},evolve(x){sfx.perfect();run.evolve(+x);Hud.build(run);render()},
 buy(x){const o=S.shop.offers[x],ok=Shop.buy(S,o);if(ok&&o.k=='gear'&&stars(S,o.id)==3)toast(GEAR[o.id].name+' mastered!');done(ok,o.r>2?sfx.rare:sfx.buy)},
 hold(x){const o=S.shop.offers[x];S.shop.hold=S.shop.hold==o?null:o;done(1)},roll(){const ok=Shop.reroll(S);done(ok,S.shop.offers.some(o=>o.r>2)?sfx.rare:sfx.roll)},
 learn(x){const [k,j]=x.split(':');done(Save.learn(S,k,+j),sfx.level)},respec(){Save.forget(S);done(1,sfx.roll)},
 equip(id){const k=GEAR[id].slot;S.gear[k]=S.gear[k]==id?null:id;done(1)},bag(){done(Shop.buyBag(S),sfx.buy)},drop(x){S.items.splice(x,1);done(1)},
 resume(){paused=sure=false;render()},quit(){paused=false;run.st=0;run.over='fall';run.finish();EVENTS.fall()},
 sound(){S.set.sound=!S.set.sound;setSound(S.set.sound);wake();done(1)},
 reset(){if(!sure){sure=true;return render()}Save.wipe();S=Save.newSave();setSound(true);run=null;paused=sure=false;$('hud').hidden=true;view='title';render()},
 path(x){if(x=='free'){view='ending';sfx.shrine()}else{S.mount=x;S.start=0;setMood(x);world.ready(x,0);view='camp';tab='skills';sfx.god()}save();render()}};

let lastView='';
function render(){const u=$('ui'),f=document.activeElement?.dataset?.a,sc=u.querySelector('.body')?.scrollTop;
 const s=view=='title'?Screen.title(S):view=='intro'?Screen.intro(scene):view=='camp'?{mood:'camp',html:camp(S,{result,tab,tree})}:view=='summit'?Screen.summit(S,result):view=='ending'?Screen.ending(S):paused?Screen.pause(S,sure):run?.wait&&run.wait!='summit'?Screen.shrine(run,S):null;
 u.className=s?'on '+(s.mood||''):'';u.innerHTML=s?.html||'';u.style.backgroundImage=s?.picture?`linear-gradient(#262a4700 45%,#262a47d9),url(${ROOT}story/${s.picture}.webp)`:'';u.classList.toggle('pic',!!s?.picture);
 const key=view+tab+tree+scene;if(sc!=null&&key==lastView&&u.querySelector('.body'))u.querySelector('.body').scrollTop=sc;if(key==lastView)u.querySelectorAll('.of').forEach(e=>e.style.animation='none');lastView=key;
 if(f)u.querySelector(`[data-a="${f}"]`)?.focus({preventScroll:true})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,i=a.indexOf(':');i<0?ACT[a]():ACT[a.slice(0,i)](a.slice(i+1))});

// ---------- playing
const live=()=>view=='run'&&run&&!run.over&&!run.wait&&!paused;
const cast=i=>{if(live()&&run.bl[i]&&!run.cast(i)){sfx.no();if(!(run.bl[i].cd>0))toast('Cast another blessing first')}if(run?.wait)render()},use=i=>{if(!live())return;if(!run.use(i)){sfx.no();if(ITEMS[S.items[i]]?.needs=='fatigue')toast('No fatigue to remove')}if(run.wait)render()};
for(const [id,k,f] of [['bless','b',cast],['items','i',use]]){$(id).addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();f(+b.dataset[k])}});$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!e.detail)f(+b.dataset[k])})}
$('c').addEventListener('pointerdown',e=>{wake();if(!live())return;if(run.push&&run.push.t>.25)return run.pushTap();let best,bd=56;for(let i=run.h+1;i<run.h+15;i++)if(run.obj[i]){const p=world.spot(i),d=Math.hypot(p.x-e.clientX,p.y-e.clientY);if(d<bd){bd=d;best=i}}if(best)run.tap(best)});
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code=='Escape'&&view=='run'&&!run.wait&&!run.over){paused=!paused;return render()}if(!live())return;if(e.code=='Space'){e.preventDefault();if(run.push)return run.pushTap();for(let i=run.h+1;i<run.h+9;i++)if(run.obj[i])return run.tap(i)}else if(/^[1-4]$/.test(e.key))cast(+e.key-1)});
$('pause').onclick=()=>{if(live()){paused=true;render()}};$('spd').onclick=()=>{S.set.speed=S.set.speed==1?2:1;sfx.tap();save()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(live()){paused=true;render()}}});addEventListener('pagehide',save);

let prev=0;
function frame(now){const dt=Math.min(.1,(now-prev)/1000);prev=now;t+=dt;const ease=(v,to,k)=>v+(to-v)*Math.min(1,dt*k);
 if(live()){let left=dt*S.set.speed;while(left>0&&!run.wait&&!run.over){const d=Math.min(.04,left);run.tick(d);left-=d}}
 const playing=view=='run'&&run;
 if(playing){Hud.update(run,S,dt,calm.matches);if(run.over){$('push').hidden=true;fallT-=dt;if(run.over=='fall'&&fallT<1.1)pose='lie';if(fallT<=0)toCamp()}}
 shake=Math.max(0,shake-dt);const inZone=playing?run.h%250:0;trial=ease(trial,playing&&run.trial?1:0,2);eyes=ease(eyes,playing&&inZone>=170&&!run.trial?1:0,1.5);
 if(view!='camp'){const idle=view=='title',pos=playing?run.h+run.f:idle?24+t*1.6%216:result?.h||3,m=idle?'earth':S.mount,marks=[];
  if(playing){if(S.last[m]&&S.last[m]!=run.prevB)marks.push({i:S.last[m],n:'flag-last'});if(run.prevB)marks.push({i:run.prevB,n:'flag-best'})}
  const p=!playing?'climb':run.over?pose:run.wait?'stand':run.leapQ>0?'leap':run.push?'push':'climb';
  world.draw({m,pos,t,s:S,obj:playing?run.obj:{},marks,pose:p,trial,eyes,angry:run?.zone>1,guardian:playing&&guardian()[0],reached:playing?run.lastCp:undefined,shake:shake&&!calm.matches,calm:calm.matches,hide:!!INTRO[scene]&&view=='intro',
   fx:playing?{guard:run.guard>0,trail:run.leapQ>0||run.rush>0,aura:run.vow>0?'#ff6a3a':run.still>0?'#7fdcf0':run.free>0?GOLD:null}:{}},dt)}
 else if(tab=='gear'){const c=$('portrait');if(c){world.hero.dress(S);world.hero.portrait(c,t)}}
 requestAnimationFrame(frame)}

try{world=await openWorld($('c'));await world.ready('earth',24);await load(['ui/logo.webp']);prev=performance.now();render();requestAnimationFrame(frame);world.props();load(INTRO.map(i=>`story/${i.picture}.webp`))}
catch(e){$('ui').innerHTML='<div class="title"><h1>No Rest</h1><p>The mountain did not load. Check your connection and reload the page.</p></div>';console.error(e)}
if(location.hash=='#debug')window.game={world,act:ACT,render,get S(){return S},get run(){return run}};
