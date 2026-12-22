import {TAGS,RARITY,ODDS,RES,TREES,MAXR,SLOTS,GEAR,BLESS,BAGS,ITEMS,MOUNTS,GUARD} from './data.mjs';
import * as C from './core.mjs';import {draw,icon,spot} from './art.mjs';import {sfx,wake,setMood,setSound} from './sound.mjs';
const $=i=>document.getElementById(i),KEY='no-rest-1',fmt=n=>Math.floor(n).toLocaleString('en');
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch{}
S=S?.v==1?{...C.newSave(),...S}:C.newSave();{const h=S.shop.hold;if(h)S.shop.hold=S.shop.offers.find(o=>o.k==h.k&&o.i==h.i&&o.sl==h.sl&&!o.sold)||h}
S.set??={speed:1,sound:true};setSound(S.set.sound);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
let run=null,view='title',tab='shop',tree=0,scene=0,paused=false,t=0,pose='walk',fallT=0,parts=[],shake=0,trial=0,shown=1,result=null,pend=null,confirmReset=false;
const cv=$('c'),g=cv.getContext('2d');let W=1,H=1,K=3;
const size=()=>{K=Math.max(2,Math.round(Math.min(innerHeight/290,innerWidth/152)*2)/2);W=Math.ceil(innerWidth/K);H=Math.ceil(innerHeight/K);cv.width=W;cv.height=H;cv.style.width=W*K+'px';cv.style.height=H*K+'px'};addEventListener('resize',size);size();
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const tag=x=>`<span class="tag" style="--t:${TAGS[x]}">${x}</span>`,RC=['#5f7c8a','#58c4dc','#4fb565','#c07ab8','#ffc93c'];

// ---------- little rewards
const fly=(txt,i,c='#fff',big)=>{const p=spot(W,H,run?run.h+run.f:0,i??(run?run.h:0)),e=document.createElement('span');e.textContent=txt;e.style.cssText=`left:${Math.max(50,Math.min(innerWidth-50,p.x*K))}px;top:${p.y*K-24-(i==null?40+Math.random()*24:0)}px;color:${c}`;if(big)e.className='big';$('fly').append(e);setTimeout(()=>e.remove(),big?1700:1000);while($('fly').childElementCount>14)$('fly').firstChild.remove()};
const burst=(i,c,n=10)=>{const p=spot(W,H,run.h+run.f,i);for(let k=0;k<n;k++)parts.push({x:p.x,y:p.y,vx:(Math.random()-.5)*90,vy:-Math.random()*80-10,l:.5+Math.random()*.4,c,s:1+(Math.random()*2|0)})};
let tt;const toast=(x,ms=1900)=>{const e=$('toast');e.textContent=x;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),ms)};
const tip=(k,x)=>{if(!S.seen[k]){S.seen[k]=1;toast(x,4200)}};
function on(e,d){switch(e){
 case'step':if(run){sfx.step(d.leap);if(run.h==run.prevB+1&&run.prevB>=20){toast('New best height!');sfx.level();burst(run.h,'#ffc93c',26)}if(run.h==8)tip('tap','Tap things on the steps ahead of him, or press Space');}break;
 case'get':sfx.get(d.k);burst(d.i,d.k=='water'?'#4ab8e8':'#ffc93c',d.k=='gold'?30:9);if(d.k=='water')fly('Water',d.i,'#8fdcff');break;
 case'pay':fly('+'+d.n+({chest:' chest',guardian:' guardian beaten',unhurt:' unhurt'}[d.why]||''),d.why=='coin'?run.h+1:null,'#ffc93c',d.why!='coin');break;
 case'smash':sfx.smash();burst(d.i,'#e8dcc8',12);if(d.o.hp<1)fly('Smash!',d.i);else d.o.hit=1;break;
 case'hurt':sfx.hurt();shake=.35;fly('-'+Math.round(d),null,'#ff7a63',1);tip('hurt','Tap hazards before he reaches them');break;
 case'gust':sfx.hurt();shake=.2;fly('Blown back 3',null,'#cfe9ff',1);break;
 case'block':sfx.block();fly('Blocked',null,'#dfe9ee');break;
 case'level':sfx.level();fly('Level up!',null,'#7fe0c4',1);burst(run.h,'#7fe0c4',24);break;
 case'trial':sfx.god();toast(`Guardian: ${GUARD[S.mount][d]}. Survive 50 steps`,3000);break;
 case'pushOpen':sfx.push();break;
 case'push':({perfect:sfx.perfect,good:sfx.level,miss:sfx.miss})[d.r]();fly(`${d.r=='perfect'?'Perfect! ':''}${d.n} free steps`,null,d.r=='miss'?'#fff':'#ffc93c',1);if(d.r!='miss')burst(run.h,'#ffc93c',d.r=='perfect'?40:16);break;
 case'rise':sfx.rise();toast(d=='blood'?'Blood Price: a few more steps':d+' lifts him up');burst(run.h,'#ee5a38',36);break;
 case'cast':sfx.cast();fly(d.rank>2&&d.evo?BLESS[d.i][d.evo*2+2]:BLESS[d.i][0],null,TAGS[BLESS[d.i][1]],1);burst(run.h,TAGS[BLESS[d.i][1]],22);break;
 case'use':sfx.cast();fly(ITEMS[d][0],null,'#fff',1);break;case'item':fly('Found '+ITEMS[d][0],null,'#fff',1);break;
 case'checkpoint':sfx.shrine();save();setTimeout(render,260);break;
 case'fall':sfx.fall();pose='kneel';fallT=1.9;shake=.4;save();break;
 case'summit':sfx.rare();fallT=1.6;pose='stand';save();break}}

// ---------- flow
function climb(){wake();S.bestSeen=S.best[S.mount];pose='walk';parts=[];paused=false;shown=1;result=null;setMood(S.mount);
 run=new C.Run(S,{on:(e,d)=>on(e,d)});run.prevB=S.best[S.mount];view='run';hudBuild();render();save()}
const act={
 start(){wake();sfx.tap();if(S.seen.intro)S.runs?(view='camp',tab='shop',render()):climb();else{view='intro';scene=0;render()}},
 next(){wake();if(++scene>2){S.seen.intro=1;climb()}else{if(scene==1){sfx.god();shake=.5}else sfx.tap();render()}},skip(){S.seen.intro=1;climb()},
 climb,tab(x){tab=x;sfx.tap();render()},tree(x){tree=+x;sfx.tap();render()},
 choose(x){sfx.level();run.choose(run.offers[x]);hudBuild();render()},evolve(x){sfx.perfect();run.evolve(+x);hudBuild();render()},
 buy(x){const o=S.shop.offers[x];if(C.buy(S,o)){o.r>2?sfx.rare():sfx.buy();const s=o.k=='gear'&&C.stars(S,o.sl,o.i);if(s==3)toast(GEAR[SLOTS[o.sl]][o.i][0]+' mastered!')}else sfx.no();save();render()},
 hold(x){const o=S.shop.offers[x];S.shop.hold=S.shop.hold==o?null:o;sfx.tap();save();render()},
 roll(){if(C.reroll(S)){S.shop.offers.some(o=>o.r>2)?sfx.rare():sfx.roll()}else sfx.no();save();render()},
 learn(x){const [i,j]=x.split('-');C.learn(S,+i,+j)?sfx.level():sfx.no();save();render()},
 respec(){S.sk=TREES.map(()=>Array(7).fill(0));sfx.roll();save();render()},
 equip(x){const [a,b]=x.split('-').map(Number);S.gear[a]=S.gear[a]==b?-1:b;sfx.tap();save();render()},
 bag(){C.buyBag(S)?sfx.buy():sfx.no();save();render()},drop(x){S.items.splice(x,1);sfx.tap();save();render()},
 from(x){S.start=+x;sfx.tap();render()},mount(x){S.mount=x;S.start=0;setMood(x);sfx.tap();render()},
 resume(){paused=false;confirmReset=false;render()},quit(){paused=false;run.st=0;run.over='fall';run.finish();on('fall')},sound(){S.set.sound=!S.set.sound;setSound(S.set.sound);wake();save();render()},
 reset(){if(!confirmReset){confirmReset=true;return render()}try{localStorage.removeItem(KEY)}catch{}S=C.newSave();S.set={speed:1,sound:true};setSound(true);run=null;paused=false;confirmReset=false;view='title';$('hud').hidden=true;render()},
 path(x){if(x=='free'){view='ending';sfx.shrine()}else{S.mount=x;S.start=0;setMood(x);view='camp';tab='skills';sfx.god()}save();render()},
 camp(){view='camp';tab='shop';render()},title(){view='title';render()}};
const camp=()=>{result={h:run.top,earned:run.earned,ups:run.ups,best:run.prevB,m:S.mount,won:run.over=='summit'};$('hud').hidden=true;tab=C.left(S,0)>0&&result.ups?'skills':'shop';view=result.won?'summit':'camp';save();render()};

// ---------- screens
const story=[['The refusal','He was a stonemason. When the mountain god demanded the village\'s last harvest, he sealed the shrine with his own hands.'],['The curse','"You closed my road," said the god. "Now walk it. Every step, until you stand before me. You will have no rest."'],['The first step','By morning his legs were moving without him. Only the summit can break the curse.']];
const ENDS={earth:['The curse breaks','At the summit the mark on his chest goes cold. His legs are his own again. He could walk home. Or he could ask what lies above the god, and what lies below.'],heaven:['The empty throne','There is no god in heaven. Only a chair, still warm, and a view of every stair ever climbed. He leaves it empty.'],hell:['The red throne','Everyone the god ever cursed is still here, still walking. He holds the gate open until the last of them has gone home.'],god:['Rest','The god is an old man at the top of a stair, too tired to stop. The stonemason sits down beside him. Neither of them moves for a long time.']};
function skills(){const ts=TREES.map((x,i)=>i).filter(i=>!TREES[i].peak||S.peak[TREES[i].peak].level>0||S.won.earth);if(!ts.includes(tree))tree=0;const T=TREES[tree],k=S.sk[tree],l=C.left(S,tree);
 return `<div class="pick" style="margin-bottom:12px">${ts.map(i=>`<button data-a="tree:${i}" aria-pressed="${i==tree}">${TREES[i].n}</button>`).join('')}</div><h3>${T.n}: ${l} point${l==1?'':'s'} to spend</h3><p>${T.d} ${T.peak?`Climb ${MOUNTS[T.peak].n} to earn its points. It has no power on the opposite peak.`:'Pick one of the two final skills.'}</p>
 <div style="display:flex;justify-content:space-around">${T.t.map(tag).join('')}</div><div class="tree">${T.k.map((n,j)=>`<button class="n ${C.canLearn(S,tree,j)?'open':''} ${k[j]?'got':''} ${j>4?'cap':''}" data-a="learn:${tree}-${j}"><b>${n[0]}</b><span>${n[1]}${MAXR[j]>1?', per rank':''}</span><div class="pips" role="img" aria-label="Rank ${k[j]} of ${MAXR[j]}">${Array.from({length:MAXR[j]},(_,p)=>`<i class="${p<k[j]?'f':''}"></i>`).join('')}</div></button>`).join('')}</div><button data-a="respec">Take back all points (free)</button>`}
function shop(){const why={short:'',Bought:'Bought'};return `${S.runs<=1?'<p class="say">"You fell. Good. Everyone falls. Your steps are worth something to me." The masked peddler opens his coat.</p>':''}
 <div class="offers">${S.shop.offers.map((o,i)=>{const x=o.k=='gear'?GEAR[SLOTS[o.sl]][o.i]:ITEMS[o.i],st=o.k=='gear'?C.stars(S,o.sl,o.i):0,w=C.whyNot(S,o);return `<div class="of ${o.sold?'sold':''}" style="--rc:${RC[o.r]};animation-delay:${i*.05}s"><div class="h">${icon(o.k=='gear'?'g':'i',o.k=='gear'?o.sl:o.i,x[1])}<b>${x[0]}</b></div><small>${RARITY[o.r]} ${o.k=='gear'?SLOTS[o.sl].toLowerCase():'item, one use'}</small>${tag(x[1])}<p>${x[3]}</p>${o.k=='gear'?`<small>${o.sold?`Now ${'★'.repeat(st)}`:st?`You have ${'★'.repeat(st)}. ${st==2?'Next: '+x[4]:'+4% max stamina'}`:`At ★★★: ${x[4]}`}</small>`:''}<div class="b"><button class="buy" data-a="buy:${i}" ${w?'disabled':''}>${w&&w!='short'?w:fmt(C.price(S,o.p))}</button>${o.sold?'':`<button data-a="hold:${i}" aria-pressed="${S.shop.hold==o}">${S.shop.hold==o?'Held':'Hold'}</button>`}</div></div>`}).join('')}</div>
 <div class="bar"><button data-a="roll" ${S.steps<C.rollCost(S)?'disabled':''}>Reroll: ${C.rollCost(S)?C.rollCost(S)+' steps':'free'}</button></div><p class="s">Common ${ODDS[0]}%, Uncommon ${ODDS[1]}%, Rare ${ODDS[2]}%, Epic ${ODDS[3]}%, Legendary ${ODDS[4]}%. Five shops in a row without a Rare guarantees one in the next.${S.bag?'':' Buy a bag to see single-use items.'}</p>`}
function gear(){const n=C.affinity(S);return SLOTS.map((k,a)=>`<h3 style="margin-top:14px">${k}</h3>${GEAR[k].map((x,b)=>{const s=C.stars(S,a,b);return s?`<div class="li">${icon('g',a,x[1])}<div><b>${x[0]}</b> ${'★'.repeat(s)}<br>${tag(x[1])}<p>${x[3]}${s>2?`. <b>Mastery: ${x[4]}</b>`:''}</p></div><button data-a="equip:${a}-${b}" aria-pressed="${S.gear[a]==b}">${S.gear[a]==b?'Worn':'Wear'}</button></div>`:''}).join('')||'<p class="s">Nothing yet. Buy some in the shop.</p>'}`).join('')+`<h3 style="margin-top:22px">Affinity</h3><p>Match 2, 4 or 6 across gear, blessings and items. A final skill counts as two.</p>${Object.keys(TAGS).map(q=>`<div style="margin:12px 0">${tag(q)} <b>${n[q]}</b>${RES[q].map((r,i)=>`<div style="opacity:${n[q]>=i*2+2?1:.55}">${i*2+2}: ${r}</div>`).join('')}</div>`).join('')}`}
function bag(){const b=BAGS[S.bag-1],nx=BAGS[S.bag];return `<h3>${b?b[0]:'No bag'}</h3><p>${b?`${S.items.length} of ${b[1]} slots used. Costs ${b[2]}% of max stamina.`:'Without a bag he cannot carry items, but he keeps all his stamina.'}</p>${S.items.map((i,x)=>`<div class="li">${icon('i',i,ITEMS[i][1])}<div><b>${ITEMS[i][0]}</b><br>${tag(ITEMS[i][1])}<p>${ITEMS[i][3]}</p></div><button data-a="drop:${x}">Drop</button></div>`).join('')}
 ${nx?`<div class="of" style="margin-top:16px"><h3>${nx[0]}</h3><p>${nx[1]} slot${nx[1]>1?'s':''}, but -${nx[2]}% max stamina. This replaces the ${b?b[0].toLowerCase():'empty hands'} for good.</p><div class="b"><button class="buy" data-a="bag" ${S.steps<C.price(S,nx[3])?'disabled':''}>Buy for ${fmt(C.price(S,nx[3]))} steps</button></div></div>`:'<p>This is the biggest bag there is.</p>'}`}
function campHtml(){const r=result,m=S.mount,cp=MOUNTS[m].cp,pts=[0,1,2,3,4].reduce((a,i)=>a+(i==0?C.left(S,0):TREES[i].peak?C.left(S,i):0),0),b=S.best[m],starts=[0,250,500,750].filter(z=>!z||b>z);
 if(!starts.includes(S.start))S.start=0;const near=r&&!r.won?(r.h>r.best&&r.best?`New best, by ${r.h-r.best}!`:cp-r.h%cp<=12?`Only ${cp-r.h%cp} steps from the next shrine!`:r.best-r.h>0&&r.best-r.h<=15?`Only ${r.best-r.h} steps from your best!`:`Best: ${b}`):`Best on ${MOUNTS[m].n}: ${b}`;
 const ms=['earth',...(S.won.earth?['heaven','hell']:[]),...(S.won.heaven&&S.won.hell?['god']:[])];
 return `<div class="head"><h2>${r?`${r.won?'Summit':'Collapsed at step'} ${r.won?'reached':r.h}`:'Camp'}</h2><div class="w">${fmt(S.steps)}</div><p>${r?`<b>+${fmt(r.earned)} steps.</b> ${r.ups?`${r.ups} level${r.ups>1?'s':''} gained. `:''}`:''}${near}</p></div>
 <div class="tabs" role="tablist">${[['shop','Shop'],['skills','Skills'],['gear','Gear'],['bag','Bag']].map(([k,n])=>`<button role="tab" aria-selected="${tab==k}" data-a="tab:${k}">${n}${k=='skills'&&pts?`<em>${pts}</em>`:''}</button>`).join('')}</div>
 <div class="body">${{shop,skills,gear,bag}[tab]()}</div><div class="foot">${ms.length>1?`<div class="pick">${ms.map(x=>`<button data-a="mount:${x}" aria-pressed="${x==m}">${MOUNTS[x].n}${S.won[x]?' ✓':''}</button>`).join('')}</div>`:''}${starts.length>1?`<div class="pick"><span>Start at</span>${starts.map(z=>`<button data-a="from:${z}" aria-pressed="${S.start==z}">${z||'the foot'}</button>`).join('')}</div>`:''}<button class="go" data-a="climb">Climb again</button></div>`}
function shrine(){if(run.wait=='evolve'){const b=BLESS[run.evolving.i];return `<div class="box"><h2>${b[0]} evolves</h2><p>Choose its final form.</p><div class="cards">${[1,2].map(e=>`<button data-a="evolve:${e}">${icon('b',run.evolving.i,b[1])}<b>${b[2+e*2]}</b><span>${b[3+e*2]}</span></button>`).join('')}</div></div>`}
 const X={rest:['Rest a moment','Restore 20% stamina','b',0,'Breath'],calm:['Cool water','Remove 2 fatigue','b',3,'Ward'],alms:['Take the alms','Gain 40 steps','i',8,'Fortune'],sell:['Sell the blessing',`Gain ${60*run.k(4,4)} steps`,'i',8,'Fortune']};
 return `<div class="box"><h2>${run.h==S.start&&S.start?'A blessing to begin':`Shrine at step ${run.h}`}</h2><p>Choose one blessing. They last until he collapses.</p><div class="cards">${run.offers.map((o,i)=>{const b=BLESS[o.i];if(!b){const x=X[o.k];return `<button data-a="choose:${i}">${icon(x[2],x[3],x[4])}<b>${x[0]}</b><span>${x[1]}</span></button>`}return `<button data-a="choose:${i}">${icon('b',o.i,b[1])}<div><b>${b[0]}</b> ${tag(b[1])}</div><span>${o.k=='new'?`${b[3]}. ${b[2]}s cooldown`:o.rank==2?'Rank 2: 20% shorter cooldown':`Evolve into ${b[4]} or ${b[6]}`}</span></button>`}).join('')}</div></div>`}
let lastView='';
function render(){const u=$('ui');let h='',c='on';const f=document.activeElement?.dataset?.a,sc=u.querySelector('.body')?.scrollTop;
 if(view=='title'){c='on clear';h=`<div class="title"><div><h1>No Rest</h1><p>Cursed to climb until the mountain lets him go.</p></div><div><button class="go" data-a="start">${S.runs?'Continue':'Begin the climb'}</button>${S.runs?`<p>${fmt(S.total)} steps climbed. ${S.runs} collapse${S.runs>1?'s':''}.</p>`:'<p>Sound on, if you can.</p>'}</div></div>`}
 else if(view=='intro'){c='on clear';h=`<div class="story"><div class="box"><h2>${story[scene][0]}</h2><p>${story[scene][1]}</p></div><button class="go" data-a="next">${scene>1?'Climb':'Next'}</button><button data-a="skip">Skip</button></div>`}
 else if(view=='camp'){c='on camp';h=`<div>${campHtml()}</div>`}
 else if(view=='summit'){const m=result.m,e=ENDS[m];h=`<div class="box"><h2>${e[0]}</h2><p>${e[1]}</p><p><b>+${fmt(result.earned)} steps</b></p><div class="cards">${m=='earth'?`<button data-a="path:free"><b style="grid-column:1/3">Break the curse</b><span style="grid-column:1/3">Become an ordinary man and go home. You can still come back.</span></button><button data-a="path:heaven"><b style="grid-column:1/3">Challenge Heaven Mount</b><span style="grid-column:1/3">Wind, storm light and distant shrines. Unlocks the Grace skills.</span></button><button data-a="path:hell"><b style="grid-column:1/3">Challenge Hell Peak</b><span style="grid-column:1/3">Fire and shrinking stamina, but double steps. Unlocks the Pact skills.</span></button>`:m=='god'?'<button data-a="path:free"><b style="grid-column:1/3">Rest</b></button>':`<button data-a="camp"><b style="grid-column:1/3">Return to camp</b><span style="grid-column:1/3">${S.won.heaven&&S.won.hell?'A last stair has appeared.':'The other peak still waits. Finish both to find the last stair.'}</span></button>`}</div></div>`}
 else if(view=='ending'){h=`<div class="box"><h2>${S.won.god?'He rests.':'He goes home.'}</h2><p>${S.won.god?'Every stair is climbed. Thank you for playing No Rest.':'The village still remembers him. He builds a wall, a house, a bench. Some nights his feet twitch, and he looks up at the mountain.'}</p><p>${fmt(S.total)} steps, ${S.runs} climbs, ${Math.round(S.time/60)} minutes on the stair.</p><div class="cards"><button data-a="camp"><b style="grid-column:1/3">Go back to the mountain</b></button><button data-a="title"><b style="grid-column:1/3">Title screen</b></button></div></div>`}
 else if(paused){h=`<div class="box"><h2>Paused</h2><p>Tap pickups and hazards on the steps ahead. Cast blessings with the buttons, or keys 1 to 4. Space taps the nearest thing.</p><div class="cards"><button data-a="resume"><b style="grid-column:1/3">Keep climbing</b></button><button data-a="sound"><b style="grid-column:1/3">Sound: ${S.set.sound?'on':'off'}</b></button><button data-a="quit"><b style="grid-column:1/3">Collapse now and go to camp</b></button><button data-a="reset"><b style="grid-column:1/3">${confirmReset?'Tap again to erase everything':'Erase my save'}</b></button></div></div>`}
 else if(run&&run.wait&&run.wait!='summit')h=`<div>${shrine()}</div>`;
 else c='';
 u.className=c;u.innerHTML=h;const key=view+tab+tree;if(sc!=null&&key==lastView&&u.querySelector('.body'))u.querySelector('.body').scrollTop=sc;if(key==lastView)u.querySelectorAll('.of').forEach(e=>e.style.animation='none');lastView=key;
 if(f)u.querySelector(`[data-a="${f}"]`)?.focus({preventScroll:true})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const i=b.dataset.a.indexOf(':');i<0?act[b.dataset.a]():act[b.dataset.a.slice(0,i)](b.dataset.a.slice(i+1))});

// ---------- playing
const live=()=>view=='run'&&run&&!run.over&&!run.wait&&!paused;
function hudBuild(){$('hud').hidden=false;$('bless').innerHTML=run.bl.map((b,i)=>`<button data-b="${i}" title="${BLESS[b.i][3]}">${icon('b',b.i,BLESS[b.i][1])}${b.evo?BLESS[b.i][b.evo*2+2]:BLESS[b.i][0]}<u>${b.rank>1?b.rank:''}</u><span class="cd"></span></button>`).join('');itemBuild()}
let itemKey='';const itemBuild=()=>{itemKey=S.items.join();$('items').innerHTML=S.items.map((i,x)=>`<button data-i="${x}" title="${ITEMS[i][0]}: ${ITEMS[i][3]}" aria-label="Use ${ITEMS[i][0]}: ${ITEMS[i][3]}">${icon('i',i,ITEMS[i][1])}</button>`).join('')};
const cast=i=>{if(live()&&!run.cast(i))sfx.no();if(run?.wait)render()};
$('bless').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-b]');if(b){e.preventDefault();cast(+b.dataset.b)}});
$('items').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-i]');if(b&&live()){e.preventDefault();if(!run.use(+b.dataset.i))sfx.no();if(run.wait)render()}});
for(const id of ['bless','items'])$(id).addEventListener('click',e=>{if(e.detail)return;const b=e.target.closest('button');if(!b)return;b.dataset.b!=null?cast(+b.dataset.b):live()&&(run.use(+b.dataset.i)||sfx.no())});
const nearest=()=>{for(let i=run.h+1;i<run.h+9;i++)if(run.obj[i])return i};
cv.addEventListener('pointerdown',e=>{wake();if(!live())return;if(run.push&&run.push.t>.25)return run.pushTap();let best,bd=30/K*1.5;for(let i=run.h+1;i<run.h+14;i++)if(run.obj[i]){const p=spot(W,H,run.h+run.f,i),d=Math.hypot(p.x-e.clientX/K,p.y-e.clientY/K);if(d<bd){bd=d;best=i}}if(best)run.tap(best)});
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code=='Escape'&&view=='run'&&!run.wait&&!run.over){paused=!paused;return render()}if(!live())return;if(e.code=='Space'){e.preventDefault();if(run.push)run.pushTap();else{const i=nearest();if(i)run.tap(i)}}else if(/^[1-4]$/.test(e.key))cast(+e.key-1)});
$('pause').onclick=()=>{if(live()){paused=true;render()}};$('spd').onclick=()=>{S.set.speed=S.set.speed==1?2:1;sfx.tap();save()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(live()){paused=true;render()}}});addEventListener('pagehide',save);
const txt=(id,v)=>{const e=$(id);if(e.textContent!==v)e.textContent=v};let lastH=-1;
function hud(dt){const r=run,e=r.e,p=S.peak[S.mount],lv=p||S,nd=p?C.peakNeed(p.level):C.need(S.level);
 if(r.h!=lastH){lastH=r.h;txt('steps',fmt(r.h));if(r.h%10==0&&!calm.matches){$('steps').classList.remove('bump');void $('steps').offsetWidth;$('steps').classList.add('bump')}const cp=r.M.cp,n=Math.min(C.TOP,(Math.floor(r.h/cp)+1)*cp);txt('next',`${n-r.h} to ${n>=C.TOP?'the summit':'next shrine'}`);txt('zone',r.M.zones[r.zone])}
 txt('wallet',fmt(S.steps));txt('lvl',`Level ${lv.level}`);$('xpb').style.width=Math.min(100,lv.xp/nd*100)+'%';txt('spd',S.set.speed+'×');
 shown+=(Math.max(0,r.st/e.max)-shown)*Math.min(1,dt*14);$('sb').style.transform=`scaleX(${shown})`;$('ss').style.transform=`scaleX(${r.store/e.max})`;$('sb').parentNode.className='st '+(r.pct<.25?'low':r.pct<.5?'mid':'');txt('stt',`${Math.ceil(Math.max(0,r.st))} / ${Math.ceil(e.max)}`);
 txt('cost',`Each step costs ${r.free||r.leapQ||r.still>0?0:r.cost().toFixed(1)}. Fatigue ${Math.floor(r.fat)}`);
 r.bl.forEach((b,i)=>{const q=$('bless').children[i];if(!q)return;const c=q.lastChild;c.style.display=b.cd>0?'':'none';if(b.cd>0){c.style.clipPath=`inset(${100-b.cd/b.cdMax*100}% 0 0 0)`;const s=String(Math.ceil(b.cd));if(c.textContent!==s)c.textContent=s}q.classList.toggle('rdy',!(b.cd>0))});
 if(itemKey!=S.items.join())itemBuild();
 const B=[[r.free,'free steps'],[r.guard,'guard'],[r.hour,`× ${r.hourX} steps`],[r.purse,'× 2 steps'],[r.fatPause,'no fatigue'],[r.lin,'swift'],[Math.ceil(r.still),'s no drain'],[Math.ceil(r.gale),'s gale'],[Math.ceil(r.vow),'s phoenix'],[Math.ceil(r.mag),'s magpie'],[Math.ceil(r.rain),'s rain']].filter(x=>x[0]>0).map(x=>`<span>${x[0]}${x[1][0]=='s'&&x[1][1]==' '?'':' '}${x[1]}</span>`).join('');if($('buffs').dataset.k!=B){$('buffs').dataset.k=B;$('buffs').innerHTML=B}
 const P=$('push');P.hidden=!r.push;if(r.push){const [,z,q,m]=[0,...P.querySelectorAll('i')],w=r.push.w*100,c=r.push.c*100;z.style.cssText=`left:${c-w/2}%;width:${w}%`;q.style.cssText=`left:${c-w*.17}%;width:${w*.34}%`;m.style.left=r.pushPos()*100+'%'}}
let prev=performance.now();
function frame(now){const dt=Math.min(.1,(now-prev)/1000);prev=now;t+=dt;
 if(live()){let left=dt*S.set.speed;while(left>0&&!run.wait&&!run.over){const d=Math.min(.04,left);run.tick(d);left-=d}}
 if(view=='run'&&run){hud(dt);if(run.over){$('push').hidden=true;fallT-=dt;if(run.over=='fall'&&fallT<1.1)pose='lie';if(fallT<=0)camp()}}
 parts=parts.filter(p=>(p.l-=dt)>0);for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=170*dt}
 shake=Math.max(0,shake-dt);trial+=((view=='run'&&run?.trial?1:0)-trial)*Math.min(1,dt*2);
 const playing=view=='run'&&run,idle=view=='title'||view=='intro'&&scene==2,pos=playing?run.h+run.f:idle?40+t*1.6:view=='intro'?6:Math.max(3,result?.h||3),f=pos%1,lift=f<.45?0:Math.min(1,(f-.45)/.4);
 const m=playing||view!='title'?S.mount:'earth',mk=[];if(S.last[m]&&playing)mk.push({i:S.last[m],c:'#8b9aa3'});if(S.best[m]&&playing)mk.push({i:run.prevB,c:'#ffc93c'});
 g.setTransform(1,0,0,1,0,0);if(shake&&!calm.matches)g.translate(Math.round((Math.random()-.5)*5),Math.round((Math.random()-.5)*5));
 draw(g,W,H,{m,pos,cp:MOUNTS[m].cp,obj:playing?run.obj:{},marks:mk,s:S,pose:playing?pose:idle?'walk':view=='intro'?'stand':'lie',ph:f,lift:playing||idle?lift:0,t,trial,parts,hide:view=='intro'&&scene==1,scene:view=='intro'&&scene==1?'eyes':'',
  fx:playing?{low:run.pct<.25&&!run.over,guard:run.guard>0,trail:run.leapQ>0||run.gale>0,aura:run.vow>0?'#ff6a3a':run.still>0?'#7fdcf0':run.free>0?'#ffc93c':null}:{}});
 requestAnimationFrame(frame)}
render();requestAnimationFrame(frame);
if(location.hash=='#debug')window.game={get S(){return S},get run(){return run},render,act};
