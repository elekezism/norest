// The six affinities. Matching 2, 4 or 6 of one switches on its bonuses. Effects are explained in effects.md.
export const AFFINITIES={
 breath:{name:'Breath',color:'#58c4dc',bonus:[['+10% to all recovery',{recovery:.1}],['Checkpoints restore 15% more',{shrineHeal:.15}],['Every blessing cast also restores 5%',{castHeal:.05}]]},
 ward:{name:'Ward',color:'#9fb0b8',bonus:[['Hazards drain half',{hazard:-.5}],['Blocks one hazard after each checkpoint',{shrineBlock:1}],['Fatigue grows 30% slower',{fatigue:-.3}]]},
 stride:{name:'Stride',color:'#4fb565',bonus:[['+5% climb speed',{speed:.05}],['Free 2-step leap every 20 steps',{every:20,leap:2}],['Leaps carry you 40% further',{leapLength:.4}]]},
 ember:{name:'Ember',color:'#ee5a38',bonus:[['Below 25% stamina, steps cost 15% less',{below:.25,cost:-.15}],['Below 25%, climb 25% faster',{below:.25,speed:.25}],['First collapse gives 25 free steps',{rise:.02,free:25}]]},
 fortune:{name:'Fortune',color:'#f0be3c',bonus:[['+10% steps earned',{earn:.1}],['Pickups are worth double',{pickupValue:1}],['Golden steps appear 3 times as often',{goldOdds:2}]]},
 faith:{name:'Faith',color:'#c07ab8',bonus:[['Cooldowns 10% shorter',{cooldown:-.1}],['Checkpoints reset all cooldowns',{shrineReset:1}],['Every third cast is doubled',{thirdCast:1}]]}};
