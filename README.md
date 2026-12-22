# No Rest

A browser roguelite. A man cursed by a mountain god climbs until he collapses, spends his steps, and climbs again.

No build step: the game is plain HTML, CSS and JavaScript modules, plus a bundled copy of three.js.

- **Play locally:** `npm start`, then open http://localhost:8080
- **Check the balance:** `npm test` lets bots play every build and prints how many climbs each mountain takes. Add a build name to test one, such as `node balance.mjs ember`.

| File | What it holds |
|---|---|
| `data.mjs` | All skills, gear, blessings, items, prices, odds and text |
| `core.mjs` | Rules of the climb, shop and levels. `TUNE` at the top sets the difficulty |
| `scene.mjs` | Lays out and lights the 3D world from the Blender models; items and hazards are built in code |
| `icons.mjs` | Icons for gear, blessings and items |
| `vendor/` | three.js 0.170 (MIT licence), the 3D library |
| `sound.mjs` | Music and sound effects |
| `main.mjs` | Screens, controls and saving |

Progress is saved in the player's own browser.

## Models

The man and the canyon pieces are modelled, rigged and animated in Blender by the scripts in `blender/`.

- `blender/no-rest.blend`: the staged scene, to open and look around in
- `blender/hero.py`: the man, his skeleton and the four animations (Climb, Idle, Kneel, Fallen)
- `blender/kit.py`: steps, cliffs, plants, ruins and the shrine gate
- `blender/export.py`: rebuilds `models/*.glb`, which the game loads (`pip install bpy`, then `python blender/export.py`)

Edits made by hand in the .blend are not picked up by `export.py`; change the scripts, or export a .glb over the files in `models/`.
