# Character state files

Each fighter has one JavaScript file in this folder. Add a new action only to that fighter's `states` object; use a stable action name such as `fire-uppercut` or `water-shield`.

`ignis.js` owns Ignis's Lua animation configuration. Source frames live under `assets/ignis/lua`, preserving the same folder names as the supplied Lua folder.

To add an Ignis animation, add a `clips` entry in `ignis.js` with its `folder`, ordered `files`, `fps`, and optional `loop`. Then map the desired input/state in `resolveClip` (or the small Ignis input adapter in `index.html`). Combat behavior stays separate, so animation changes cannot alter hitboxes or online simulation.

The browser loads these files before the game engine, and the online server loads the same files for its simulation.
