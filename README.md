# No Rest

A browser roguelite. A man cursed by a mountain god climbs until he collapses, spends his steps, and climbs again.

No build step and no dependencies: the game is plain HTML, CSS and JavaScript modules.

- **Play locally:** `npm start`, then open http://localhost:8080
- **Check the balance:** `npm test` lets bots play every build and prints how many climbs each mountain takes. Add a build name to test one, such as `node balance.mjs ember`.

| File | What it holds |
|---|---|
| `data.mjs` | All skills, gear, blessings, items, prices, odds and text |
| `core.mjs` | Rules of the climb, shop and levels. `TUNE` at the top sets the difficulty |
| `art.mjs` | Pixel art, scenery and icons |
| `sound.mjs` | Music and sound effects |
| `main.mjs` | Screens, controls and saving |

Progress is saved in the player's own browser.
