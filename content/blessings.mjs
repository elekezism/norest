// Powers offered at shrines. At rank 3 each one evolves into one of two forms, which replace its cooldown and effect.
// Pictures: assets/icons/blessings/<id>.webp, for the blessing and for both of its forms.
export const BLESSINGS={
 'spring-of-life':{name:'Spring of Life',affinity:'breath',cooldown:30,text:'Restore 15% stamina',do:{heal:.15},forms:[
  {id:'deep-spring',name:'Deep Spring',text:'Restores 30%, but 45s cooldown',cooldown:45,do:{heal:.3}},
  {id:'rain',name:'Rain',text:'Restores 3% a second for 8s',do:{rain:8}}]},
 'still-mountain':{name:'Still Mountain',affinity:'breath',cooldown:40,text:'No drain for 4s',do:{still:4},forms:[
  {id:'long-stillness',name:'Long Stillness',text:'Lasts 7s',do:{still:7}},
  {id:'shared-calm',name:'Shared Calm',text:'Also removes 1 fatigue',do:{still:4,calm:1}}]},
 'stone-guard':{name:'Stone Guard',affinity:'ward',cooldown:25,text:'Block the next hazard',do:{guard:1,rebound:0},forms:[
  {id:'granite',name:'Granite',text:'Blocks three hazards',do:{guard:3,rebound:0}},
  {id:'rebound',name:'Rebound',text:'A block restores 10%',do:{guard:1,rebound:.1}}]},
 'turn-the-season':{name:'Turn the Season',affinity:'ward',cooldown:60,text:'Remove 2 fatigue',do:{calm:2},forms:[
  {id:'early-spring',name:'Early Spring',text:'Removes 4 fatigue',do:{calm:4}},
  {id:'long-autumn',name:'Long Autumn',text:'Also pauses fatigue for 50 steps',do:{calm:2,pauseFatigue:50}}]},
 'crane-leap':{name:'Crane Leap',affinity:'stride',cooldown:20,text:'Leap 8 steps',do:{leap:8},forms:[
  {id:'great-crane',name:'Great Crane',text:'Leap 14 steps',do:{leap:14}},
  {id:'flock',name:'Flock',text:'Three leaps of 4 steps',do:{leap:4,times:3}}]},
 'gale':{name:'Gale',affinity:'stride',cooldown:35,text:'Double speed for 6s',do:{rush:6,by:2},forms:[
  {id:'storm',name:'Storm',text:'Triple speed',do:{rush:6,by:3}},
  {id:'tailwind',name:'Tailwind',text:'Steps also cost 30% less',do:{rush:6,by:2,rushCost:-.3}}]},
 'inner-fire':{name:'Inner Fire',affinity:'ember',cooldown:30,text:'Burn 10% stamina for 10 free steps',do:{burn:.1,free:10},forms:[
  {id:'wildfire',name:'Wildfire',text:'Burn 20% for 18 free steps',do:{burn:.2,free:18}},
  {id:'embers',name:'Embers',text:'Costs nothing below 25% stamina',do:{burn:.1,burnAbove:.25,free:10}}]},
 'phoenix-vow':{name:'Phoenix Vow',affinity:'ember',cooldown:90,text:'If you collapse within 10s, rise at 25%',do:{vow:10,rise:.25,riseFree:0},forms:[
  {id:'rebirth',name:'Rebirth',text:'Rise at 50%',do:{vow:10,rise:.5,riseFree:0}},
  {id:'ash-wings',name:'Ash Wings',text:'Rise with 15 free steps too',do:{vow:10,rise:.25,riseFree:15}}]},
 'golden-hour':{name:'Golden Hour',affinity:'fortune',cooldown:45,text:'Next 15 steps earn triple',do:{golden:15,times:3},forms:[
  {id:'jackpot',name:'Jackpot',text:'Next 5 steps earn 12 times',do:{golden:5,times:12}},
  {id:'long-noon',name:'Long Noon',text:'Next 40 steps earn double',do:{golden:40,times:2}}]},
 'magpie':{name:'Magpie',affinity:'fortune',cooldown:30,text:'Call 3 pickups and collect all for 8s',do:{magpie:8,call:3},forms:[
  {id:'hoarder',name:'Hoarder',text:'Pickups are worth double',do:{magpie:8,call:3,magpieDouble:1}},
  {id:'thief',name:'Thief',text:'Also steals a random item',do:{magpie:8,call:3,steal:1}}]},
 'bell-of-echoes':{name:'Bell of Echoes',affinity:'faith',cooldown:50,text:'Repeat the last blessing cast',do:{echo:1},forms:[
  {id:'twin-bells',name:'Twin Bells',text:'Repeats it twice',do:{echo:2}},
  {id:'quick-bell',name:'Quick Bell',text:'25s cooldown',cooldown:25,do:{echo:1}}]},
 'borrowed-hour':{name:'Borrowed Hour',affinity:'faith',cooldown:60,text:'Cut other cooldowns by 15s',do:{hasten:15},forms:[
  {id:'stolen-hour',name:'Stolen Hour',text:'Also resets the longest one',do:{hasten:15,resetLongest:1}},
  {id:'slow-sand',name:'Slow Sand',text:'Cooldowns run twice as fast for 15s',do:{hasten:15,sand:15}}]}};
