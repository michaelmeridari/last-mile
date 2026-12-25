# Last Mile

A co-op, first-person motorcycle courier game for the browser, set in the fictional Kingdom of Aldmoor. Prototype stage.

- `index.html`: the whole game (three.js r128 from cdnjs).
- `sounds/`: sound clips and `manifest.json`. The game picks a random take of each clip; any missing clip falls back to a simple synth engine.

## Sounds (ElevenLabs)

Same pipeline as ORCA.

- `tools/check/roadside.cjs`: lists every wall, garage, porch, step and garden wall that reaches over a road or a pavement, in all six countries. Run it with node after moving a road or a house: `THREE_JS=/path/to/three.min.js node tools/check/roadside.cjs`.
- `tools/sounds/prompts.json`: one entry per sound: `prompt`, `seconds` (0.5 to 22), optional `loop: true`.
- `tools/sounds/make_sounds.mjs`: calls ElevenLabs' sound-effects API, makes only missing files (4 takes each by default) and updates `sounds/manifest.json`.
- `.github/workflows/make-sounds.yml` ("Make sounds"): runs the script on GitHub and commits the clips. Needs the repository secret `ELEVENLABS_API_KEY`.

To add a sound: add it to `prompts.json`, push, then Actions, Make sounds, Run workflow (leave "only" empty for everything missing). Listen, delete duds from `sounds/`, run again to remake just those.

Locally: `ELEVENLABS_API_KEY=sk_... node tools/sounds/make_sounds.mjs` (PowerShell: `$env:ELEVENLABS_API_KEY="sk_..."; node tools/sounds/make_sounds.mjs`). Options: `--only a,b`, `--takes 4`, `--dry`.

The API key never goes in the repo or a chat.
