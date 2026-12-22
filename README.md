# No Rest

A cursed man climbs a mountain stair until he collapses. Steps are money. Spend them, grow stronger, climb again.
Play: https://elekezism.github.io/norest/

Plain JavaScript and pictures. No libraries, no build step. To run it on your computer: `npm start`, then open http://localhost:8080.

## Where things are

| Folder | What is in it |
|---|---|
| `content/` | Everything the game is made of: gear, items, blessings, skills, mountains, prices, story. Text and numbers only |
| `assets/` | Every picture, one file each, named after the thing it shows |
| `src/rules/` | How a climb, the shop and the save work. Never names a piece of gear or a region |
| `src/view/` | Draws the world and the man |
| `src/ui/` | Screens, buttons, sound |
| `tools/` | `check.mjs` finds missing pictures and typos, `balance.mjs` plays the game with bots, `cut.py` cuts art sheets into game pictures |

After any change, run `npm test`. It lists exactly what is missing or misspelled.

## Replace one picture

Save the new picture over the old one, with the same name and size. Done.

## Replace the character

1. Make a folder `assets/characters/<name>/` with the same files as `stonemason/`: ten strips (`climb`, `stand`, `collapse`, `lie`, `leap`, `bless`, `look`, `hurt`, `push`, `rise`), frames side by side, facing right.
2. Beside each strip put its mask, `climb.mask.webp` and so on. Red marks clothes, green shoes, blue the staff, yellow the hand on the staff. This is what lets gear change his look. An all-black mask turns recolouring off.
3. In `character.json` give for each strip: `frames`, `size` of a frame, `foot` (where he touches the ground), `fps`, and for every frame a `rig` entry with `staff` (bottom and top of the staff) and `back` (where a bag hangs).
4. Set `CHARACTER` in `content/setup.mjs` to the folder name.

## Add or replace gear

1. Add an entry in `content/gear.mjs`. Effects are words such as `max:.2` or `leap:3`, all explained in `content/effects.md`.
2. Add its icon, `assets/icons/gear/<id>.webp`, 160 by 160.
3. `look` is how it shows on the man: a colour for clothes and shoes, or the name of a picture in `assets/worn/` for a staff. For a new staff, also add its bottom point to `assets/worn/worn.json`.

Items, blessings, skills and bags work the same way, in their own files. Removing gear is safe: saves simply forget it.

## Replace the world

To restyle one region, replace the ten pictures in `assets/worlds/mountain/regions/<region>/`: the stair (`stair`, `stair-door`) and eight rocks. Its sky, mist, weather and moss colours are in `content/mountains.mjs`.

For a whole new world, copy `assets/worlds/mountain/` to a new folder, replace the pictures, and set `WORLD` in `content/setup.mjs`. If the new pictures have other sizes, update `sprites.json` in that folder. Its `stair` entry says how the stair repeats: `step` is how far one step moves in pixels, `first` is the middle of the first step, `section` is how many steps one picture holds.

New regions, hazards, guardians and mountains are entries in `content/mountains.mjs`.

## Cut new art sheets

`tools/recipe.py` lists which sheet holds which pictures. With Python, pillow, numpy and scipy installed:

    python tools/cut.py <folder with the sheets> [man worn regions props icons ui]
