// The saved game, levels and skill points.
import {TREES,RANKS,AFTER,GEAR,ITEMS} from '../../content/index.mjs';
import {sum} from './stats.mjs';
const KEY='no-rest-2',OLD='no-rest-1';
const emptySkills=()=>Object.fromEntries(Object.keys(TREES).map(t=>[t,Array(7).fill(0)]));
export const newSave=()=>({v:2,steps:0,total:0,runs:0,time:0,level:0,xp:0,best:{earth:0,heaven:0,hell:0,god:0},won:{},peak:{heaven:{level:0,xp:0},hell:{level:0,xp:0}},
 skills:emptySkills(),own:{},gear:{shoes:null,clothes:null,staff:null,charm:null},bag:0,items:[],mount:'earth',start:0,shop:{rolls:0,dry:0,offers:[],hold:null},seen:{},last:{},set:{speed:1,sound:true}});

// Saves from the first version numbered everything. This order is fixed for good: do not edit it when content changes.
const V1={gear:['moss-sandals iron-boots hare-boots cinder-soles merchant-slippers pilgrim-wraps','linen-shirt bear-coat wind-cloak scorched-mantle gilded-robe monk-robe','reed-staff stone-crook vaulting-pole burnt-branch divining-rod gods-finger','dew-bead turtle-shell swallow-feather demon-tooth lucky-coin prayer-knot'].map(x=>x.split(' ')),
 items:'rice-ball ginseng-root rope warm-broth smoke-rocket liniment chili-paste demon-wine coin-purse stolen-map incense broken-halo'.split(' '),slots:['shoes','clothes','staff','charm'],trees:['body','will','fate','grace','pact']};
export function fromV1(o){const s=newSave();for(const k of ['steps','total','runs','time','level','xp','best','won','peak','bag','mount','start','seen','last','set'])if(o[k]!=null)s[k]=o[k];
 V1.trees.forEach((t,i)=>{if(o.sk?.[i])s.skills[t]=o.sk[i]});for(const k in o.own||{}){const [a,b]=k.split('-');const id=V1.gear[a]?.[b];if(id)s.own[id]=o.own[k]}
 V1.slots.forEach((sl,i)=>{const id=V1.gear[i][o.gear?.[i]];if(id)s.gear[sl]=id});s.items=(o.items||[]).map(i=>V1.items[i]).filter(Boolean);return s}
// drop anything that no longer exists in content/, so removing gear never breaks a save
export function tidy(s){for(const id in s.own)if(!GEAR[id])delete s.own[id];for(const k in s.gear)if(!s.own[s.gear[k]])s.gear[k]=null;s.items=s.items.filter(i=>ITEMS[i]);
 const ok=o=>o&&(o.k=='gear'?GEAR[o.id]:ITEMS[o.id]);s.shop.offers=s.shop.offers.filter(ok);if(!ok(s.shop.hold))s.shop.hold=null;
 const h=s.shop.hold;if(h)s.shop.hold=s.shop.offers.find(o=>o.id==h.id&&!o.sold)||h;s.skills={...emptySkills(),...s.skills};return s}
export function loadSave(){const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{}};const s=read(KEY),o=s?null:read(OLD);return tidy(s?.v==2?{...newSave(),...s}:o?.v==1?fromV1(o):newSave())}
export const store=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}};
export const wipe=()=>{try{localStorage.removeItem(KEY);localStorage.removeItem(OLD)}catch{}};

export const need=l=>Math.round(40*1.1**l),peakNeed=l=>Math.round(120*1.15**l);
export const addXp=(s,m,x)=>{let ups=0;const p=s.peak[m];
 if(p){if(p.level>=10)return 0;p.xp+=x;while(p.level<10&&p.xp>=peakNeed(p.level)){p.xp-=peakNeed(p.level++);ups++}return ups}
 if(m!='earth'||s.level>=42)return 0;s.xp+=x;while(s.level<42&&s.xp>=need(s.level)){s.xp-=need(s.level++);ups++}return ups};
export const pointsLeft=(s,t)=>{const p=TREES[t].peak;return p?s.peak[p].level-sum(s.skills[t]):s.level-sum(Object.keys(TREES).filter(k=>!TREES[k].peak).map(k=>sum(s.skills[k])))};
export const canLearn=(s,t,j)=>{const k=s.skills[t];return pointsLeft(s,t)>0&&k[j]<RANKS[j]&&(j<1||k[AFTER[j]]>0)&&!(j>4&&k[11-j])};
export const learn=(s,t,j)=>canLearn(s,t,j)&&!!(s.skills[t][j]++,1);
export const forget=s=>{s.skills=emptySkills()};
