# Effects

Gear, skills and affinity bonuses describe what they do with the words below, in `fx`. You can mix them freely, and use a list for several separate effects: `fx:[{speed:.1},{below:.25,cost:-.2}]`.

A number like `.2` means +20%, and `-.2` means 20% less.

| Word | What it does |
|---|---|
| `max`, `maxFlat` | Max stamina, by share or by points |
| `cost` | Stamina cost of a step |
| `speed`, `speedPerShrine`, `speedMissing` | Climb speed: always, per checkpoint this climb, or growing as stamina falls |
| `recovery` | All healing |
| `fatigue`, `fatigueAfter` | How fast fatigue grows, and how many steps before it starts |
| `hazard`, `proof` | Damage from hazards, or a kind of hazard that cannot hurt |
| `earn`, `earnPerShrine`, `xp`, `price` | Steps earned, XP, shop prices |
| `pickups`, `pickupValue`, `goldOdds`, `goldPay` | How many pickups, their worth, golden steps |
| `water`, `waterCalm` | Extra from water, fatigue removed by water |
| `autoGold`, `autoAll` | Golden steps, or all pickups, collect themselves |
| `cooldown`, `duration`, `freeCast`, `castHeal`, `thirdCast` | Blessings: cooldown, length, chance of no cooldown, healing per cast, every third cast doubled |
| `blessings`, `shrineChoices`, `newRank`, `sellBlessing` | More blessings held, more offered, better starting rank, sell one for steps |
| `shrineHeal`, `shrinePause`, `shrineStill`, `shrineHasten`, `shrineReset`, `shrineDouble`, `shrineBlock`, `shrineLeap` | What a checkpoint gives |
| `leapLength`, `leapHeal`, `startLeap`, `gustLeap`, `doubleStep` | Leaps |
| `pushSteps`, `pushWidth`, `pushTwice` | The Last Push |
| `fireHeal`, `overheal`, `bloodSteps`, `halfSteps`, `unhurtPay`, `freeRolls` | Special cases |

Conditions, added to the same effect:

- `below:.25` works only under that share of stamina.
- `every:10` with `sip` (points), `heal` (share) or `leap` (steps) happens every that many steps.
- `rise:.3` with optional `free` (steps) and `calmHalf` saves him once per climb.

Blessings and items use `do` instead, for things that happen at once: `heal`, `sip`, `calm`, `leap` (with `times`), `guard`, `rebound`, `free`, `burn` (with `burnAbove`), `dropTo`, `rain`, `still`, `rush` (with `by`, `rushCost`), `vow` (with `rise`, `riseFree`), `golden` (with `times`), `magpie` (with `call`, `magpieDouble`, `steal`), `echo`, `hasten`, `resetLongest`, `sand`, `pauseFatigue`, `swift`, `burnMouth`, `purse`, `chest`, `evolve`.
