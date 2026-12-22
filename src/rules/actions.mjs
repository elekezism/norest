// What blessings and items can do. Each word in a `do` list calls the action of that name: (run, value, whole list, length factor)
import {BLESSINGS,TOP} from '../../content/index.mjs';
export const ACTIONS={
 burn:(r,v,d)=>{if(!(d.burnAbove&&r.pct<d.burnAbove))r.st=Math.max(1,r.st-v*r.e.max)},
 dropTo:(r,v)=>{r.st=Math.min(r.st,v*r.e.max)},
 heal:(r,v)=>r.heal(v),sip:(r,v)=>r.heal(0,v),calm:(r,v)=>r.ease(v),
 rain:(r,v,d,k)=>{r.rain=v*k},still:(r,v,d,k)=>{r.still=Math.max(r.still,v*k)},sand:(r,v,d,k)=>{r.sand=v*k},
 guard:(r,v)=>{r.guard=Math.max(r.guard,0)+v},rebound:(r,v)=>{r.rebound=v},pauseFatigue:(r,v)=>{r.fatPause+=v},
 leap:(r,v,d)=>{for(let i=0;i<(d.times||1);i++)r.leap(v)},free:(r,v)=>{r.free+=v},
 rush:(r,v,d,k)=>{r.rush=v*k;r.rushBy=d.by;r.rushCost=1+(d.rushCost||0)},
 vow:(r,v,d,k)=>{r.vow=v*k;r.vowRise=d.rise;r.vowFree=d.riseFree},
 golden:(r,v,d)=>{r.golden=v;r.goldenX=d.times},purse:(r,v)=>{r.purse=v},swift:(r,v)=>{r.swift=v},burnMouth:(r,v)=>{r.chili=v},chest:(r,v)=>{r.chest=v},
 magpie:(r,v,d,k)=>{r.mag=v*k;r.magX=!!d.magpieDouble;for(let i=r.h+3,c=0;c<d.call&&i<TOP;i++)if(!r.obj[i]&&i%r.M.shrine){r.obj[i]={k:r.rnd()<.4?'water':'coin'};c++;i++}},
 steal:r=>r.giveItem(),
 echo:(r,v)=>{for(let i=0;i<v;i++)if(r.last)r.effect(r.last)},
 hasten:(r,v,d,k,b)=>r.bl.forEach(x=>{if(x!=b)x.cd=Math.max(0,x.cd-v)}),
 resetLongest:(r,v,d,k,b)=>{const l=r.longest(b);if(l)l.cd=0},
 evolve:r=>{const b=r.bl.find(x=>x.rank<3);if(b){r.evolving=b;r.wait='evolve'}}};
export const perform=(run,d,length=1,from)=>{for(const w in d)ACTIONS[w]?.(run,d[w],d,length,from)};
export const formOf=b=>b.evo?BLESSINGS[b.id].forms[b.evo-1]:BLESSINGS[b.id];
