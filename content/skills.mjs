// Skill trees. Order in each tree: root, left, right, left, right, then the two final skills.
// fx is what one rank gives. Pictures: assets/icons/skills/<id>.webp. peak: only grows on that mountain.
export const RANKS=[3,3,3,2,2,1,1],AFTER=[-1,0,0,1,2,3,4];
const s=(id,name,text,fx)=>({id,name,text,fx});
export const TREES={
 body:{name:'Body',text:'Last longer.',affinities:['breath','ward'],skills:[
  s('deep-lungs','Deep Lungs','+20% max stamina',{max:.2}),s('steady-breathing','Steady Breathing','Recover 1% stamina every 25 steps',{every:25,heal:.01}),s('thick-skin','Thick Skin','Hazards drain 15% less',{hazard:-.15}),
  s('shrine-rest','Shrine Rest','Checkpoints restore 5% more',{shrineHeal:.05}),s('worn-path','Worn Path','Fatigue grows 8% slower',{fatigue:-.08}),
  s('mountain-heart','Mountain Heart','Once per climb, refill to 60% instead of collapsing',{rise:.6}),s('unbowed','Unbowed','No fatigue builds for 25 steps after a checkpoint',{shrinePause:25})]},
 will:{name:'Will',text:'Go faster, or burn brighter near the end.',affinities:['stride','ember'],skills:[
  s('light-step','Light Step','Steps cost 5% less',{cost:-.05}),s('long-legs','Long Legs','+5% climb speed',{speed:.05}),s('grit','Grit','Below 25% stamina, steps cost 10% less',{below:.25,cost:-.1}),
  s('double-step','Double Step','6% chance to climb two for one',{doubleStep:.06}),s('last-push','Last Push','Last Push gold zone is 25% wider',{pushWidth:.25}),
  s('avalanche-runner','Avalanche Runner','Every 10th step is a free 3-step leap',{every:10,leap:3}),s('burning-soul','Burning Soul','Last Push works twice, and a perfect tap gives 30 steps',{pushTwice:1})]},
 fate:{name:'Fate',text:'Earn more, or lean on the gods.',affinities:['fortune','faith'],skills:[
  s('quick-learner','Quick Learner','+8% XP',{xp:.08}),s('keen-eyes','Keen Eyes','+10% more pickups',{pickups:.1}),s('devotion','Devotion','Cooldowns 5% shorter',{cooldown:-.05}),
  s('haggler','Haggler','Shop prices 6% lower',{price:-.06}),s('echoing-prayer','Echoing Prayer','10% chance a cast has no cooldown',{freeCast:.1}),
  s('golden-road','Golden Road','Golden steps pay 20 steps, not 10',{goldPay:10}),s('chosen','Chosen','Hold a fourth blessing',{blessings:1})]},
 grace:{name:'Grace',text:'The gift of Heaven Mount. Climb by flying.',affinities:['faith','breath'],peak:'heaven',skills:[
  s('feather-soul','Feather Soul','Leaps carry you 8% further',{leapLength:.08}),s('choir','Choir','Each blessing cast restores 3%',{castHeal:.03}),s('serenity','Serenity','No drain for 2 seconds after a checkpoint',{shrineStill:2}),
  s('open-sky','Open Sky','Wind gusts carry you up 3 steps instead',{gustLeap:3}),s('halo','Halo','Recovery above full is stored, up to 5%',{overheal:.05}),
  s('wings','Wings','Glide 20 free steps from each checkpoint',{shrineLeap:20}),s('second-dawn','Second Dawn','Once per climb, rise at full stamina with less fatigue',{rise:1,calmHalf:1})]},
 pact:{name:'Pact',text:'The bargain of Hell Peak. Danger becomes fuel.',affinities:['ember','fortune'],peak:'hell',skills:[
  s('blood-price','Blood Price','At 0 stamina, climb 5 more steps before falling',{bloodSteps:5}),s('kindling','Kindling','+1% speed per 10% stamina missing',{speedMissing:.1}),s('greedy-pact','Greedy Pact','+15% steps earned, but +5% drain',{earn:.15,cost:.05}),
  s('ash-walker','Ash Walker','Burning steps restore 2% stamina instead of hurting',{fireHeal:.02}),s('soul-broker','Soul Broker','At a shrine, turn down the blessing for 60 steps',{sellBlessing:60}),
  s('devils-stride','Devil\'s Stride','Below 25% stamina, every second step is free',{below:.25,halfSteps:1}),s('double-or-nothing','Double or Nothing','Reach each new checkpoint without being hit to earn 100 steps',{unhurtPay:100})]}};
