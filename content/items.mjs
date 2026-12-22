// Single-use things from the shop. Picture: assets/icons/items/<id>.webp. do: what happens (see effects.md).
export const ITEMS={
 'rice-ball':{name:'Rice Ball',affinity:'breath',rarity:0,text:'Restore 25 stamina',do:{sip:25}},
 'ginseng-root':{name:'Ginseng Root',affinity:'breath',rarity:1,text:'Restore 30% stamina',do:{heal:.3}},
 'rope':{name:'Rope',affinity:'ward',rarity:0,text:'Block the next hazard',do:{guard:1}},
 'warm-broth':{name:'Warm Broth',affinity:'ward',rarity:1,text:'Remove 3 fatigue',needs:'fatigue',do:{calm:3}},
 'smoke-rocket':{name:'Smoke Rocket',affinity:'stride',rarity:2,text:'Leap 30 steps',do:{leap:30}},
 'liniment':{name:'Liniment',affinity:'stride',rarity:0,text:'+30% speed for 50 steps',do:{swift:50}},
 'chili-paste':{name:'Chili Paste',affinity:'ember',rarity:0,text:'10 free steps, then +20% drain for 10',do:{free:10,burnMouth:10}},
 'demon-wine':{name:'Demon Wine',affinity:'ember',rarity:2,text:'Drop to 10% stamina, next 40 steps free',do:{dropTo:.1,free:40}},
 'coin-purse':{name:'Coin Purse',affinity:'fortune',rarity:0,text:'Next 50 steps earn double',do:{purse:50}},
 'stolen-map':{name:'Stolen Map',affinity:'fortune',rarity:1,text:'A chest waits at the next checkpoint',do:{chest:1}},
 'incense':{name:'Incense',affinity:'faith',rarity:1,text:'Reset your longest cooldown',do:{resetLongest:1},needs:'cooldown'},
 'broken-halo':{name:'Broken Halo',affinity:'faith',rarity:3,text:'Evolve one blessing at once',do:{evolve:1},needs:'blessing'}};
