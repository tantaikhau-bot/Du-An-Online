# Character state files

Each fighter has one JavaScript file in this folder. Add a new action only to that fighter's `states` object; use a stable action name such as `fire-uppercut` or `water-shield`.

`ignis.js` also maps visible poses to the 42-frame fire sprite sheet through `spriteClips`. When a sprite sheet is added for another fighter, add that fighter's `spriteClips` mapping to its own file.

The browser loads these files before the game engine, and the online server loads the same files for its simulation.
