# No Rest

A browser roguelite. A man cursed by a mountain god climbs until he collapses, spends his steps, and climbs again.

No build step: the game is plain HTML, CSS and JavaScript modules, with no libraries.

- **Play locally:** `npm start`, then open http://localhost:8080
- **Check the balance:** `npm test` lets bots play every build and prints how many climbs each mountain takes. Add a build name to test one, such as `node balance.mjs ember`.

| File | What it holds |
|---|---|
| `data.mjs` | All skills, gear, blessings, items, prices, odds and text |
| `core.mjs` | Rules of the climb, shop and levels. `TUNE` at the top sets the difficulty |
| `scene.mjs` | The isometric 2D world, the man, pickups and hazards |
| `icons.mjs` | Icons for gear, blessings and items |
| `sound.mjs` | Music and sound effects |
| `main.mjs` | Screens, controls and saving |

Progress is saved in the player's own browser.

## Art

Everything is drawn in 2D by `scene.mjs`, in isometric projection. Buildings and stairs are painted once into small pictures and then copied each frame, which keeps the game light.

- `Z` holds the twelve colour palettes, one per region
- `B` holds the buildings, `O` the pickups and hazards, and `Man` the climber

An earlier 3D version is in the git history. Its Blender sources are still in `blender/`; the game no longer uses them.
