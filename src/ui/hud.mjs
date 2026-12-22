// Everything on screen while he climbs: counters, stamina, blessings, items and the Last Push bar.
import {BLESSINGS,ITEMS,TOP} from '../../content/index.mjs';
import {need,peakNeed} from '../rules/save.mjs';import {formOf} from '../rules/actions.mjs';
import {$,fmt,glyph,icon} from './parts.mjs';
const txt=(id,v)=>{const e=$(id);if(e.textContent!==v)e.textContent=v};let lastH=-1,shown=1,itemKey='';
$('pause').innerHTML=glyph('pause');
export function build(run){$('hud').hidden=false;lastH=-1;$('bless').innerHTML=run.bl.map((b,i)=>{const f=formOf(b);return `<button data-b="${i}" title="${f.text}">${icon('blessings',f.id||b.id)}<span>${f.name}</span><u>${b.rank>1?b.rank:''}</u><span class="cd"></span></button>`}).join('');items(run.s)}
function items(S){itemKey=S.items.join();$('items').innerHTML=S.items.map((id,x)=>`<button data-i="${x}" title="${ITEMS[id].name}: ${ITEMS[id].text}" aria-label="Use ${ITEMS[id].name}: ${ITEMS[id].text}">${icon('items',id)}</button>`).join('')}
export const reset=()=>{shown=1};
export function update(r,S,dt,calm){const e=r.e,p=S.peak[S.mount],lv=p||S,nd=p?peakNeed(p.level):need(S.level);
 if(r.h!=lastH){lastH=r.h;txt('steps',fmt(r.h));if(r.h%10==0&&!calm){$('steps').classList.remove('bump');void $('steps').offsetWidth;$('steps').classList.add('bump')}const cp=r.M.shrine,n=Math.min(TOP,(Math.floor(r.h/cp)+1)*cp);txt('next',`${n-r.h} to ${n>=TOP?'the summit':'next shrine'}`);txt('zone',r.region)}
 txt('wallet',fmt(S.steps));txt('lvl',`Level ${lv.level}`);$('xpb').style.width=Math.min(100,lv.xp/nd*100)+'%';txt('spd',S.set.speed+'×');
 shown+=(Math.max(0,r.st/e.max)-shown)*Math.min(1,dt*14);$('sb').style.transform=`scaleX(${shown})`;$('ss').style.transform=`scaleX(${r.store/e.max})`;$('sb').parentNode.className='st '+(r.pct<.25?'low':r.pct<.5?'mid':'');txt('stt',`${Math.ceil(Math.max(0,r.st))} / ${Math.ceil(e.max)}`);
 txt('cost',`Each step costs ${r.free||r.leapQ||r.still>0?0:r.cost().toFixed(1)}. Fatigue ${Math.floor(r.fat)}`);
 r.bl.forEach((b,i)=>{const q=$('bless').children[i];if(!q)return;const c=q.lastChild;c.style.display=b.cd>0?'':'none';if(b.cd>0){c.style.clipPath=`inset(${100-b.cd/b.cdMax*100}% 0 0 0)`;const s=String(Math.ceil(b.cd));if(c.textContent!==s)c.textContent=s}q.classList.toggle('rdy',!(b.cd>0))});
 if(itemKey!=S.items.join())items(S);
 const s=x=>Math.ceil(x),B=[[r.free,' free steps'],[r.guard,' guard'],[r.golden,` × ${r.goldenX} steps`],[r.purse,' × 2 steps'],[r.fatPause,' no fatigue'],[r.swift,' swift'],[s(r.still),'s no drain'],[s(r.rush),'s gale'],[s(r.vow),'s phoenix'],[s(r.mag),'s magpie'],[s(r.rain),'s rain']].filter(x=>x[0]>0).map(x=>`<span>${x[0]}${x[1]}</span>`).join('');if($('buffs').dataset.k!=B){$('buffs').dataset.k=B;$('buffs').innerHTML=B}
 const P=$('push');P.hidden=!r.push;if(r.push){const [z,q,m]=P.querySelectorAll('i'),w=r.push.w*100,c=r.push.c*100;z.style.cssText=`left:${c-w/2}%;width:${w}%`;q.style.cssText=`left:${c-w*.17}%;width:${w*.34}%`;m.style.left=r.pushPos()*100+'%'}}
