// Everything he can wear. To add a piece: add a line here and a picture at assets/icons/gear/<id>.webp.
// rarity: 0 common to 4 legendary. fx: what it does. master: what it does instead at three stars.
// look: how it shows on the man. A colour for shoes and clothes, a picture in assets/worn/ for a staff.
export const SLOTS={shoes:'Shoes',clothes:'Clothes',staff:'Staff',charm:'Charm'};
export const GEAR={
 // shoes
 'moss-sandals':{slot:'shoes',name:'Moss Sandals',affinity:'breath',rarity:0,text:'Recover 1 stamina every 10 steps',masterText:'Every 5 steps',fx:{every:10,sip:1},master:{every:5,sip:1},look:'#b39a5e'},
 'iron-boots':{slot:'shoes',name:'Iron Boots',affinity:'ward',rarity:1,text:'Rocks cannot hurt you, but 5% slower',masterText:'No longer slower',fx:{proof:'rock',speed:-.05},master:{proof:'rock'},look:'#93a3b3'},
 'hare-boots':{slot:'shoes',name:'Hare Boots',affinity:'stride',rarity:0,text:'+8% climb speed',masterText:'Start each climb with a 10-step leap',fx:{speed:.08},master:{speed:.08,startLeap:10},look:'#cfc0aa'},
 'cinder-soles':{slot:'shoes',name:'Cinder Soles',affinity:'ember',rarity:2,text:'Below 25% stamina, +20% speed',masterText:'Below 40% instead',fx:{below:.25,speed:.2},master:{below:.4,speed:.2},look:'#d2482a'},
 'merchant-slippers':{slot:'shoes',name:'Merchant Slippers',affinity:'fortune',rarity:1,text:'+10% steps earned',masterText:'+20% steps earned',fx:{earn:.1},master:{earn:.2},look:'#e2ab35'},
 'pilgrim-wraps':{slot:'shoes',name:'Pilgrim Wraps',affinity:'faith',rarity:0,text:'Checkpoints cut cooldowns by 5s',masterText:'By 12s',fx:{shrineHasten:5},master:{shrineHasten:12},look:'#cdbb97'},
 // clothes
 'linen-shirt':{slot:'clothes',name:'Linen Shirt',affinity:'breath',rarity:0,text:'+15 max stamina',masterText:'+35 max stamina',fx:{maxFlat:15},master:{maxFlat:35},look:'#dcd6c8'},
 'bear-coat':{slot:'clothes',name:'Bear Coat',affinity:'ward',rarity:2,text:'Survive one collapse with 15% stamina',masterText:'With 30% stamina',fx:{rise:.15},master:{rise:.3},look:'#7d5842'},
 'wind-cloak':{slot:'clothes',name:'Wind Cloak',affinity:'stride',rarity:1,text:'Each leap restores 1% stamina',masterText:'Each leap restores 2%',fx:{leapHeal:.01},master:{leapHeal:.02},look:'#4a9a52'},
 'scorched-mantle':{slot:'clothes',name:'Scorched Mantle',affinity:'ember',rarity:1,text:'+30% recovery, but +15% drain',masterText:'Drain penalty halved',fx:{recovery:.3,cost:.15},master:{recovery:.3,cost:.075},look:'#4b3a40'},
 'gilded-robe':{slot:'clothes',name:'Gilded Robe',affinity:'fortune',rarity:3,text:'+1% steps earned per checkpoint this climb',masterText:'+2% per checkpoint',fx:{earnPerShrine:.01},master:{earnPerShrine:.02},look:'#e6b23e'},
 'monk-robe':{slot:'clothes',name:'Monk Robe',affinity:'faith',rarity:1,text:'Timed blessings last 20% longer',masterText:'40% longer',fx:{duration:.2},master:{duration:.4},look:'#8a7a5f'},
 // staffs
 'reed-staff':{slot:'staff',name:'Reed Staff',affinity:'breath',rarity:1,text:'Checkpoints restore 5% more',masterText:'10% more',fx:{shrineHeal:.05},master:{shrineHeal:.1},look:'reed-staff'},
 'stone-crook':{slot:'staff',name:'Stone Crook',affinity:'ward',rarity:0,text:'Hazards drain 20% less',masterText:'35% less',fx:{hazard:-.2},master:{hazard:-.35},look:'stone-crook'},
 'vaulting-pole':{slot:'staff',name:'Vaulting Pole',affinity:'stride',rarity:2,text:'Leap 4 steps every 30 steps',masterText:'Every 20 steps',fx:{every:30,leap:4},master:{every:20,leap:4},look:'vaulting-pole'},
 'burnt-branch':{slot:'staff',name:'Burnt Branch',affinity:'ember',rarity:0,text:'Last Push gives 5 more steps',masterText:'10 more steps',fx:{pushSteps:5},master:{pushSteps:10},look:'burnt-branch'},
 'divining-rod':{slot:'staff',name:'Divining Rod',affinity:'fortune',rarity:0,text:'Golden steps collect themselves',masterText:'All pickups collect themselves',fx:{autoGold:1},master:{autoGold:1,autoAll:1},look:'divining-rod'},
 'gods-finger':{slot:'staff',name:'God\'s Finger',affinity:'faith',rarity:4,text:'First cast after a checkpoint is doubled',masterText:'First two casts',fx:{shrineDouble:1},master:{shrineDouble:2},look:'gods-finger'},
 // charms
 'dew-bead':{slot:'charm',name:'Dew Bead',affinity:'breath',rarity:2,text:'Water restores twice as much',masterText:'And removes 1 fatigue',fx:{water:1},master:{water:1,waterCalm:1}},
 'turtle-shell':{slot:'charm',name:'Turtle Shell',affinity:'ward',rarity:1,text:'Fatigue starts 50 steps later',masterText:'100 steps later',fx:{fatigueAfter:50},master:{fatigueAfter:100}},
 'swallow-feather':{slot:'charm',name:'Swallow Feather',affinity:'stride',rarity:1,text:'+1% speed per checkpoint this climb',masterText:'+2% per checkpoint',fx:{speedPerShrine:.01},master:{speedPerShrine:.02}},
 'demon-tooth':{slot:'charm',name:'Demon Tooth',affinity:'ember',rarity:3,text:'Halves max stamina, but steps cost 60% less',masterText:'Steps cost 65% less',fx:{max:-.5,cost:-.6},master:{max:-.5,cost:-.65}},
 'lucky-coin':{slot:'charm',name:'Lucky Coin',affinity:'fortune',rarity:2,text:'First reroll in each shop is free',masterText:'First two rerolls',fx:{freeRolls:1},master:{freeRolls:2}},
 'prayer-knot':{slot:'charm',name:'Prayer Knot',affinity:'faith',rarity:3,text:'Shrines offer 4 blessings, not 3',masterText:'And new blessings start at rank 2',fx:{shrineChoices:1},master:{shrineChoices:1,newRank:1}}};
