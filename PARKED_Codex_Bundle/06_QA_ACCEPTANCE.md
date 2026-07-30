# 06 — QA and Acceptance Checklist

## Build acceptance

- [ ] `npm install` succeeds
- [ ] development server starts
- [ ] production build succeeds
- [ ] no TypeScript errors
- [ ] no obvious console error loop
- [ ] page refresh works
- [ ] app does not require external credentials
- [ ] app does not require a backend

## Home and navigation

- [ ] home screen loads
- [ ] start button works
- [ ] level select works
- [ ] locked levels cannot be opened
- [ ] controls panel is readable
- [ ] sound toggle works
- [ ] reset progress works with confirmation

## Vehicle controls

- [ ] W accelerates
- [ ] S brakes and reverses
- [ ] A/D steer
- [ ] Space brakes strongly
- [ ] car stops when input is released
- [ ] reverse speed is capped
- [ ] car cannot flip
- [ ] car cannot pass through major walls
- [ ] car does not accumulate infinite speed
- [ ] restart places car at exact spawn state

## Camera

- [ ] C cycles cameras
- [ ] chase camera is usable
- [ ] close camera is usable
- [ ] overhead camera is usable
- [ ] camera does not become permanently stuck
- [ ] camera resets correctly on restart

## Collision

- [ ] collision registers once per impact window
- [ ] penalty is visible
- [ ] car loses speed
- [ ] collision count updates
- [ ] continuous scraping does not add dozens of collisions
- [ ] moving obstacles collide consistently

## Parking

- [ ] zone is visible
- [ ] partial entry gives feedback
- [ ] wrong angle is rejected
- [ ] excessive speed is rejected
- [ ] full valid parking starts hold timer
- [ ] leaving the zone cancels hold
- [ ] valid hold completes level
- [ ] reverse-only levels reject forward parking where required

## Checkpoints

- [ ] checkpoints activate in order
- [ ] completed checkpoint disappears or changes state
- [ ] parking cannot finish before required checkpoints
- [ ] restart restores checkpoint sequence

## Timer and pause

- [ ] timer starts only when gameplay starts
- [ ] timer pauses
- [ ] moving obstacles pause
- [ ] timer resumes correctly
- [ ] time expiry fails level
- [ ] failure reason is shown

## Results and progression

- [ ] score is calculated
- [ ] stars are assigned
- [ ] best score saves
- [ ] next level unlocks
- [ ] retry works
- [ ] next level works
- [ ] level select reflects stars
- [ ] final level displays Licence Approved
- [ ] localStorage corruption falls back safely

## Level-by-level smoke test

### Level 1

- [ ] controls are introduced
- [ ] broad forward bay works

### Level 2

- [ ] basement route is navigable
- [ ] reverse parking requirement works

### Level 3

- [ ] auto-rickshaw follows path
- [ ] parallel zone works

### Level 4

- [ ] slalom is clear
- [ ] wedding car movement works

### Level 5

- [ ] ramp is drivable
- [ ] wet grip is noticeably different but controllable

### Level 6

- [ ] bus and rickshaw loops are predictable
- [ ] pickup checkpoint activates final zone

### Level 7

- [ ] hill road is navigable
- [ ] cliff exit fails cleanly
- [ ] incline parking completes

### Level 8

- [ ] all sequence checkpoints work
- [ ] intermediate parallel park works
- [ ] final reverse bay works
- [ ] completion screen appears

## Visual quality

- [ ] no giant empty void visible during normal play
- [ ] scene lighting differs by level
- [ ] player car is visually more detailed than props
- [ ] parking zone is easy to read
- [ ] HUD is not cluttered
- [ ] text remains readable at 1366×768
- [ ] wet levels do not rely on expensive reflections
- [ ] no obvious z-fighting
- [ ] no missing-material magenta surfaces

## Performance

- [ ] playable without severe stutter
- [ ] no runaway particle count
- [ ] no accumulating old level scenes
- [ ] repeated restarts do not progressively slow the game
- [ ] audio nodes do not multiply endlessly

## Final completion report

Codex should report:

1. what was built
2. controls
3. number of playable levels
4. key technical decisions
5. test/build status
6. any genuinely minor known limitations

The report should not claim features that were not implemented.
