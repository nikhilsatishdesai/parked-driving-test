# PARKED: India’s Most Chaotic Driving Test
## Codex Build Bundle

This bundle is designed for a **single, tightly controlled Codex build** with limited remaining usage. The game must feel finished, not expansive.

## Upload order

1. `00_READ_ME_FIRST.md`
2. `01_PROJECT_BIBLE.md`
3. `02_GAMEPLAY_SYSTEMS.md`
4. `03_LEVEL_DESIGN.md`
5. `04_VISUAL_UI_AUDIO.md`
6. `05_TECHNICAL_PLAN.md`
7. `06_QA_ACCEPTANCE.md`
8. `07_MASTER_PROMPT.md`

Then paste the contents of `07_MASTER_PROMPT.md` into Codex.

## Non-negotiable strategy

Build a polished browser game with:

- one controllable sedan
- eight short handcrafted levels
- three reusable modular environment kits
- arcade parking physics
- deterministic scoring
- local-only progression
- no backend
- no accounts
- no multiplayer
- no external asset dependency
- no open world
- no realistic wheel or suspension simulation
- no procedural traffic system

The game must be playable from start to finish in one browser session.

## Completion hierarchy

Protect these in order:

1. Car control and collision
2. Parking validation
3. Level start, failure, success and restart loops
4. Eight playable levels
5. Scoring, stars and unlock progression
6. Camera modes and polished UI
7. Audio, weather and visual polish

If a decorative feature threatens completion, remove it. Never remove the core loop.

## Definition of success

The build is successful when a player can:

- open the game
- start Level 1
- drive using keyboard controls
- collide with obstacles and receive penalties
- park correctly inside a marked zone
- finish the level
- earn a score and stars
- unlock the next level
- play all eight levels
- restart any level
- complete the final driving test
- refresh the page without the app breaking

The project should end with a passing production build and a concise completion report.
