// Mountains, the regions on them, their hazards and guardians.
// Region pictures: assets/worlds/<world>/regions/<id>/. Hazards: props/<id>.webp. Guardians: guardians/<id>.webp.
export const REGIONS={ // top: sky colour. mist: colour low down and in the distance. weather: see src/view/weather.mjs
 // moss, stone: recolours the shrine and the finds beside the stair, so they fit in
 'misty-foothills':{name:'Misty Foothills',top:'#1f4165',mist:'#e9f0cf',weather:'mote'},
 'pine-forest':{name:'Pine Forest',top:'#173f4b',mist:'#d5dfbd',weather:'leaf',moss:'#3a9d70'},
 'windy-ridge':{name:'Windy Ridge',top:'#3a6c93',mist:'#d3e8e6',weather:'wind',moss:'#a5a94a'},
 'frozen-crown':{name:'Frozen Crown',top:'#3d6f9f',mist:'#e6f0f0',weather:'snow',moss:'#e8f5fa',stone:'#a9cfe0'},
 'cloud-gate':{name:'Cloud Gate',top:'#4f9ccf',mist:'#fbf3df',weather:'cloud',moss:'#f3dd9a',stone:'#b5dcee'},
 'pearl-terraces':{name:'Pearl Terraces',top:'#8d86bd',mist:'#fbeee6',weather:'mote',moss:'#b9dfb0',stone:'#cdc3dc'},
 'hall-of-winds':{name:'Hall of Winds',top:'#4d86b8',mist:'#e4eeee',weather:'wind',moss:'#3fb9cc',stone:'#bcdcee'},
 'empty-throne':{name:'The Empty Throne',top:'#5f9aa8',mist:'#fbeec6',weather:'mote',moss:'#c4b765',stone:'#dcc08c'},
 'ash-fields':{name:'Ash Fields',top:'#3a3548',mist:'#cbb9b0',weather:'ash',moss:'#d5d3e0',stone:'#6f6a80'},
 'river-of-coals':{name:'River of Coals',top:'#2c1a28',mist:'#e0a27c',weather:'ember',moss:'#e8692a',stone:'#6a5058'},
 'bone-steps':{name:'Bone Steps',top:'#3d2445',mist:'#dcbfb4',weather:'ash',moss:'#e2dcbc',stone:'#7d5f7c'},
 'red-throne':{name:'The Red Throne',top:'#430f26',mist:'#eeb38a',weather:'ember',moss:'#d1392f',stone:'#8f4152'}};
// kind: 'rock' and 'fire' matter to some gear and skills. size: how big it is drawn
export const HAZARDS={
 'loose-rock':{name:'Loose rock',kind:'rock',size:1},'wolf':{name:'Wolf',size:1.1},'gale':{name:'Gale',size:1},'icefall':{name:'Icefall',size:1},
 'cloud-gap':{name:'Cloud gap',size:1.35},'storm-light':{name:'Storm light',size:1.25},'judgement':{name:'Judgement',size:0.95},
 'fire':{name:'Fire',kind:'fire',size:1},'bone-hand':{name:'Bone hand',size:0.95},'hellhound':{name:'Hellhound',size:1.1}};
// Four regions, hazards and guardians each, from the foot up. shrine: steps between checkpoints. pay: steps earned per step.
// fatigue: how much he starts with. shrink: max stamina lost at every checkpoint. gusts: wind that blows him back
export const MOUNTAINS={
 earth:{name:'Earthly Mountain',regions:['misty-foothills','pine-forest','windy-ridge','frozen-crown'],hazards:['loose-rock','wolf','gale','icefall'],
  guardians:[['rockslide','Rockslide'],['wolf-pack','Wolf pack'],['great-gale','The great gale'],['gods-voice','The god\'s voice']],shrine:50,xp:1,pay:1,fatigue:0},
 heaven:{name:'Heaven Mount',regions:['cloud-gate','pearl-terraces','hall-of-winds','empty-throne'],hazards:['cloud-gap','cloud-gap','storm-light','judgement'],
  guardians:[['falling-sky','Falling sky'],['pearl-storm','The pearl storm'],['four-winds','Four winds'],['verdict','The verdict']],shrine:100,xp:1,pay:1.5,fatigue:3,gusts:1},
 hell:{name:'Hell Peak',regions:['ash-fields','river-of-coals','bone-steps','red-throne'],hazards:['fire','fire','bone-hand','hellhound'],
  guardians:[['ashfall','Ashfall'],['boiling-step','The boiling step'],['grasping-hands','Grasping hands'],['hound-king','The hound king']],shrine:50,xp:1,pay:2,fatigue:9,shrink:.02},
 god:{name:'The Last Stair',regions:['misty-foothills','hall-of-winds','red-throne','empty-throne'],hazards:['fire','storm-light','hellhound','judgement'],names:['The First Lie','The Second Lie','The Third Lie','His Own Door'],
  guardians:[['he-mocks','He mocks you'],['he-pleads','He pleads'],['he-threatens','He threatens'],['he-runs','He runs']],shrine:50,xp:0,pay:3,fatigue:27,gusts:1}};
