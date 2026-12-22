import {GEAR,ITEMS,BAGS,ODDS,GEAR_PRICE,ITEM_PRICE,REROLL,OFFERS,PITY} from '../../content/index.mjs';
import {bag,sources,stars,total} from './stats.mjs';
const pool=[...Object.keys(GEAR).map(id=>({k:'gear',id,r:GEAR[id].rarity,p:GEAR_PRICE[GEAR[id].rarity]})),...Object.keys(ITEMS).map(id=>({k:'item',id,r:ITEMS[id].rarity,p:ITEM_PRICE[ITEMS[id].rarity]}))];
const STARTER=pool.filter(o=>o.k=='gear'&&o.r==0)[1]||pool.find(o=>o.r==0);
const same=(a,b)=>a&&b&&a.k==b.k&&a.id==b.id;
const have=s=>total(sources(s,[],'earth').all);
export const slots=s=>bag(s)?.slots||0;
export const price=(s,p)=>Math.max(1,Math.round(p*have(s).price));
export const rollCost=s=>{const n=s.shop.rolls-have(s).freeRolls;return n<0?0:REROLL*2**n};
export function deal(s,rnd=Math.random){const S=s.shop,out=[];
 if(S.hold&&!S.hold.sold)out.push(S.hold);
 const force=S.dry>=PITY;let rare=false;
 while(out.length<OFFERS){let x=rnd()*100,r=0;while(x>=ODDS[r]&&r<4)x-=ODDS[r++];if(force&&!rare)r=Math.max(r,2);
  let c=[];for(let q=r;!c.length&&q>=0;q--)c=pool.filter(p=>p.r==q&&!out.some(o=>same(o,p))&&!(p.k=='gear'&&stars(s,p.id)>2)&&!(p.k=='item'&&!s.bag));
  if(!c.length)c=pool.filter(p=>p.k=='item'&&!out.some(o=>same(o,p)));
  const o={...c[Math.floor(rnd()*c.length)]};rare||=o.r>1;out.push(o)}
 if(s.runs<=1&&!out.some(o=>o.r==0))out[OFFERS-1]={...STARTER};
 S.dry=rare?0:S.dry+1;S.offers=out}
export const openShop=(s,rnd)=>{s.shop.rolls=0;deal(s,rnd)};
export const reroll=(s,rnd)=>{const c=rollCost(s);if(s.steps<c)return false;s.steps-=c;s.shop.rolls++;deal(s,rnd);return true};
export const whyNot=(s,o)=>o.sold?'Bought':o.k=='item'&&!s.bag?'Needs a bag':o.k=='item'&&s.items.length>=slots(s)?'Bag full':s.steps<price(s,o.p)?'short':'';
export const buy=(s,o)=>{if(whyNot(s,o))return false;s.steps-=price(s,o.p);o.sold=1;if(same(o,s.shop.hold))s.shop.hold=null;
 if(o.k=='item')s.items.push(o.id);else{const g=GEAR[o.id];s.own[o.id]=stars(s,o.id)+1;s.gear[g.slot]??=o.id}return true};
export const buyBag=s=>{const b=BAGS[s.bag];if(!b||s.steps<price(s,b.price))return false;s.steps-=price(s,b.price);s.bag++;return true};
