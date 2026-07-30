# MASTER PROMPT FOR CODEX

You are building a complete browser game titled:

# PARKED: India’s Most Chaotic Driving Test

The workspace contains the full project documents. Read them in this order:

1. `00_READ_ME_FIRST.md`
2. `01_PROJECT_BIBLE.md`
3. `02_GAMEPLAY_SYSTEMS.md`
4. `03_LEVEL_DESIGN.md`
5. `04_VISUAL_UI_AUDIO.md`
6. `05_TECHNICAL_PLAN.md`
7. `06_QA_ACCEPTANCE.md`

## Mission

Build the entire game from scratch in the current workspace and leave it in a complete, playable, production-buildable state.

This is a limited-budget build. Work decisively. Do not spend substantial time debating architecture, researching alternative stacks, writing speculative plans or reanalysing the same files. Inspect the workspace once, choose the shortest reliable implementation path and execute.

## Product requirement

Create a polished 3D arcade parking game with:

- one controllable compact sedan
- eight sequential handcrafted levels
- three reusable modular environment kits
- responsive arcade driving
- collision penalties
- checkpoint sequences
- reverse and parallel parking
- parking-angle and position validation
- timers
- scores
- one-to-three-star ratings
- local progression
- three camera modes
- success and failure flows
- a final “LICENCE APPROVED” completion screen

The game must run entirely in the browser with no backend, accounts, API keys or external services.

## Required stack

Use:

- Vite
- React
- TypeScript
- Three.js
- `@react-three/fiber`
- `@react-three/drei`
- `@react-three/rapier`

Avoid additional dependencies unless absolutely necessary.

## Critical implementation decision

Do not build realistic wheel physics.

Use a manually controlled kinematic arcade vehicle:

- compute speed, steering and yaw each frame
- move a kinematic rigid body
- use simple colliders
- keep the car upright
- reduce speed on impact
- visually rotate wheels and steer front wheels
- prioritise predictable parking control over realism

## Controls

- W / Up: accelerate
- S / Down: brake, then reverse
- A / Left: steer left
- D / Right: steer right
- Space: strong brake
- C: cycle chase, close and overhead cameras
- R: restart
- Esc: pause

Prevent browser scrolling during gameplay.

## Level requirements

Implement all eight levels described in `03_LEVEL_DESIGN.md`:

1. The Learner’s Bay
2. Basement Geometry
3. Market Lane Parallel
4. The Wedding Entrance
5. Monsoon Mall
6. Railway Pickup Panic
7. Hill-Side Nerves
8. Mumbai Final Test

Do not leave empty level stubs.

All art may be constructed with Three.js primitives and reusable low-poly components. Do not depend on downloading remote 3D models or textures.

## Parking validation

A successful park requires:

- car mostly inside the target zone
- correct target orientation
- very low speed
- required checkpoints completed
- valid position held for approximately 1.5 seconds

Show clear Position, Angle and Stop feedback.

Support reverse-entry and parallel-parking targets.

## Progression

- only Level 1 unlocked initially
- passing unlocks the next level
- save stars and best scores in localStorage
- handle missing or corrupt saved data safely
- provide reset progress with confirmation

## UI

Build:

- home screen
- level select
- level briefing
- gameplay HUD
- pause menu
- pass/fail result screen
- final campaign completion screen

Keep the UI premium, dark, clean and uncluttered. Avoid a generic debug-dashboard look.

## Visual direction

Use a polished stylised low-poly look:

- clear silhouettes
- deliberate level lighting
- concrete basement environments
- compact Indian urban streets
- auto-rickshaw, bus and delivery-van silhouettes
- wedding lights
- monsoon wet surfaces
- railway pickup lane
- misty hill road
- rainy flyover finale

Do not imitate licensed vehicles or real brands.

## Audio

Implement lightweight audio only if it does not threaten completion:

- engine hum responsive to speed
- reverse beep
- collision cue
- checkpoint cue
- success cue
- failure cue

The game must still work if audio is unavailable.

## Hard exclusions

Do not add:

- open world
- traffic AI with pathfinding
- pedestrian AI
- multiple cars
- car shop
- upgrades
- multiplayer
- online leaderboard
- backend
- authentication
- cloud save
- realistic drivetrain
- manual gearbox
- damage deformation
- external asset pipeline
- generated documentation unrelated to implementation

## Completion priorities

Protect these in this order.

### P0

- app boots
- car controls work
- collisions work
- parking validation works
- success, failure and restart work
- all eight levels are playable

### P1

- scoring
- stars
- local progression
- camera modes
- moving obstacles
- final completion screen

### P2

- audio
- rain particles
- decorative props
- camera shake
- celebratory camera
- extra ambience

If time or context becomes constrained, reduce P2 polish. Do not sacrifice P0 or replace completed systems.

## Working method

1. Inspect the current workspace.
2. Initialise or repair the Vite React TypeScript project.
3. Install only required dependencies.
4. Implement the game architecture.
5. Implement the vehicle and parking loop first.
6. Implement all eight levels using reusable environment kits.
7. Implement UI, scoring and progression.
8. Add bounded polish.
9. Run the production build.
10. Fix all build and TypeScript errors.
11. Perform a concise manual smoke test of the core flow.
12. Finish with a factual completion report.

Do not stop after writing a plan. Do not ask me to approve intermediate steps. Do not repeatedly explain what you are about to do. Work directly in the repository.

## Acceptance standard

The task is complete only when:

- the game opens
- the player can finish Level 1
- parking validation is reliable
- the next level unlocks
- all eight levels can be selected and completed
- restart and pause work
- the final level shows “LICENCE APPROVED”
- progress survives refresh
- the production build succeeds

If a specific decorative idea proves unstable, simplify it immediately and preserve playability.

At the end, report:

- completed features
- controls
- level count
- build result
- smoke-test result
- any minor remaining limitations

Now build the complete game.
