// Collects every effect the player has and adds them up. Nothing here knows any item by name.
import {AFFINITIES,GEAR,ITEMS,BLESSINGS,TREES,BAGS} from '../../content/index.mjs';
export const sum=a=>a.reduce((x,y)=>x+y,0);
const list=x=>Array.isArray(x)?x:x?[x]:[];
// these combine by multiplying (two 20% cuts make 36%), all others by adding
const MULTIPLY=new Set(['max','cost','fatigue','hazard','cooldown','price','leapLength']);
const WORDS=new Set(['below','every','sip','heal','leap','rise','free','calmHalf']);

export const stars=(save,id)=>save.own[id]||0;
export const treeOn=(tree,mountain)=>{const p=TREES[tree].peak;return !p||mountain=='earth'||mountain=='god'||mountain==p};
export function affinity(save,blessings=[],mountain=save.mount){
 const n=Object.fromEntries(Object.keys(AFFINITIES).map(a=>[a,0]));
 for(const id of Object.values(save.gear))if(id)n[GEAR[id].affinity]++;
 for(const b of blessings)n[BLESSINGS[b.id].affinity]++;
 for(const id of save.items)n[ITEMS[id].affinity]++;
 for(const t in TREES)if(treeOn(t,mountain))[0,1].forEach(k=>{if(save.skills[t][5+k])n[TREES[t].affinities[k]]+=2});
 return n}
// every effect as {fx, times, from, name}
export function sources(save,blessings,mountain){const out=[],n=affinity(save,blessings,mountain);
 for(const id of Object.values(save.gear))if(id){const g=GEAR[id];for(const fx of list(stars(save,id)>2?g.master:g.fx))out.push({fx,times:1,from:'gear',name:g.name})}
 for(const t in TREES)if(treeOn(t,mountain))TREES[t].skills.forEach((k,i)=>{const r=save.skills[t][i];if(r)for(const fx of list(k.fx))out.push({fx,times:r,from:'skill',name:k.name})});
 for(const a in AFFINITIES)AFFINITIES[a].bonus.forEach(([,b],i)=>{if(n[a]>=i*2+2)for(const fx of list(b))out.push({fx,times:1,from:'bonus',name:AFFINITIES[a].name})});
 return {all:out,affinity:n}}
// total for each word; share is the stamina left, 0 to 1
export function total(all,share=1){const T={};
 for(const {fx,times} of all){if(fx.every||fx.rise||(fx.below&&!(share<fx.below)))continue;
  for(const w in fx){if(WORDS.has(w))continue;const v=fx[w];
   if(typeof v=='string')(T[w]??=new Set).add(v);else if(MULTIPLY.has(w))T[w]=(T[w]??1)*(1+v*times);else T[w]=(T[w]??0)+v*times}}
 return new Proxy(T,{get:(t,w)=>t[w]??(MULTIPLY.has(w)?1:0)})}
export const extraStars=save=>sum(Object.values(save.gear).map(id=>id?stars(save,id)-1:0));
export const bag=save=>save.bag?BAGS[save.bag-1]:null;
