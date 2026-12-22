// Checks that everything named in content/ has its picture and only uses effects the rules know. Run: npm test
import {existsSync as has,readFileSync,readdirSync} from 'fs';import * as C from '../content/index.mjs';import {newSave,fromV1,tidy} from '../src/rules/save.mjs';import {ACTIONS} from '../src/rules/actions.mjs';import {Run} from '../src/rules/run.mjs';import {WEATHER} from '../src/view/weather.mjs';
const bad=[],A=new URL('../assets/',import.meta.url).pathname,pic=(p,who)=>has(A+p)||bad.push(`${who}: no picture at assets/${p}`),read=p=>JSON.parse(readFileSync(A+p)),list=x=>Array.isArray(x)?x:x?[x]:[];
const W=`worlds/${C.WORLD}/`,H=`characters/${C.CHARACTER}/`,sprites=read(W+'sprites.json'),man=read(H+'character.json'),worn=read('worn/worn.json');
// effect words are the ones explained in content/effects.md
const known=new Set([...readFileSync(new URL('../content/effects.md',import.meta.url),'utf8').matchAll(/`(\w+)/g)].map(m=>m[1]));
const fx=(f,who)=>{for(const b of list(f))for(const w in b)if(!known.has(w))bad.push(`${who}: unknown effect "${w}"`)};
const act=(d,who)=>{for(const w in d)if(!known.has(w)&&!ACTIONS[w])bad.push(`${who}: unknown action "${w}"`);if(!Object.keys(d).some(w=>ACTIONS[w]))bad.push(who+': does nothing')};
const aff=(a,who)=>C.AFFINITIES[a]||bad.push(`${who}: unknown affinity "${a}"`);
for(const id in C.AFFINITIES){pic(`icons/affinity/${id}.webp`,id);C.AFFINITIES[id].bonus.forEach(b=>fx(b[1],id))}
for(const id in C.GEAR){const g=C.GEAR[id];pic(`icons/gear/${id}.webp`,id);aff(g.affinity,id);C.SLOTS[g.slot]||bad.push(id+': unknown slot');fx(g.fx,id);fx(g.master,id);if(g.slot=='staff'){pic(`worn/${g.look}.webp`,id);worn[g.look]?.foot||bad.push(id+': no foot point in worn.json')}else if(g.look&&!/^#[0-9a-f]{6}$/i.test(g.look))bad.push(id+': look must be a colour')}
for(const id in C.ITEMS){pic(`icons/items/${id}.webp`,id);aff(C.ITEMS[id].affinity,id);act(C.ITEMS[id].do,id)}
for(const id in C.BLESSINGS){const b=C.BLESSINGS[id];pic(`icons/blessings/${id}.webp`,id);aff(b.affinity,id);act(b.do,id);for(const f of b.forms){pic(`icons/blessings/${f.id}.webp`,f.id);act(f.do,f.id)}}
for(const b of C.BAGS){pic(`icons/bags/${b.id}.webp`,b.id);pic(`worn/${b.id}.webp`,b.id);worn[b.id]?.back||bad.push(b.id+': no back point in worn.json')}
for(const t in C.TREES)C.TREES[t].skills.forEach(k=>{pic(`icons/skills/${k.id}.webp`,k.id);fx(k.fx,k.id)});
for(const a of ['climb','stand','collapse','lie','leap','bless','look','hurt','push','rise']){const m=man.anims[a];if(!m){bad.push(`character: no "${a}" animation`);continue}pic(H+a+'.webp','character');pic(H+a+'.mask.webp','character');if(m.rig.length!=m.frames)bad.push(`character ${a}: rig needs one entry for each frame`)}
for(const id in C.HAZARDS){pic(`${W}props/${id}.webp`,id);sprites.props[id]||bad.push(id+': missing in sprites.json')}
for(const id in C.MOUNTAINS){const m=C.MOUNTAINS[id];if([m.regions,m.hazards,m.guardians].some(x=>x.length!=4))bad.push(id+': needs 4 regions, 4 hazards and 4 guardians');m.guardians.forEach(g=>pic(`${W}guardians/${g[0]}.webp`,id));m.hazards.forEach(h=>C.HAZARDS[h]||bad.push(`${id}: unknown hazard ${h}`));
 for(const r of m.regions){if(!C.REGIONS[r]){bad.push(`${id}: unknown region ${r}`);continue}for(const p of ['stair','stair-door','ledges','peak','plateau','face','cave','waterfall','island','rift']){pic(`${W}regions/${r}/${p}.webp`,r);sprites.regions[r]?.[p]||bad.push(`${r}/${p}: missing in sprites.json`)}WEATHER[C.REGIONS[r].weather]||bad.push(r+': unknown weather')}}
for(const s of [...C.INTRO,...Object.values(C.ENDINGS)])pic(`story/${s.picture}.webp`,'story');
// one quick climb in every piece of gear, and an old save
for(const id in C.GEAR){const s=newSave();s.own[id]=3;s.gear[C.GEAR[id].slot]=id;const r=new Run(s,{rnd:()=>.5});for(let i=0;i<4e4&&!r.over;i++){if(r.wait=='shrine')r.choose(r.offers[0]);else if(r.wait=='evolve')r.evolve(1);r.bl.forEach((b,x)=>r.cast(x));r.tick(.05)}if(!r.over||!(r.top>5)||!isFinite(r.earned))bad.push(id+': test climb went wrong')}
const old=tidy(fromV1({v:1,steps:50,own:{'0-1':2,'2-5':1},gear:[1,null,5,null],items:[0,11],sk:[[1,0,0,0,0,0,0],[],[],[],[]].map(x=>x.length?x:Array(7).fill(0)),shop:{}}));
if(old.gear.shoes!='iron-boots'||old.gear.staff!='gods-finger'||old.items[1]!='broken-halo'||old.skills.body[0]!=1)bad.push('old save was read wrong');
// removing fatigue must always take the full amount
{const r=new Run(newSave(),{rnd:()=>.5});r.fat=5;r.ease(2);if(r.fat!=3)bad.push('fatigue: removing 2 from 5 left '+r.fat);r.ease(2);r.ease(2);if(r.fat!=0)bad.push('fatigue: did not reach 0')}
console.log(bad.length?bad.join('\n')+`\n${bad.length} problem(s)`:`All good: ${Object.keys(C.GEAR).length} gear, ${Object.keys(C.ITEMS).length} items, ${Object.keys(C.BLESSINGS).length} blessings, ${Object.values(C.TREES).length*7} skills, ${Object.keys(C.REGIONS).length} regions.`);process.exit(bad.length?1:0);
