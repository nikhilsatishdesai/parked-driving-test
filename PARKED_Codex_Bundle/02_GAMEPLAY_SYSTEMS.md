# 02 — Gameplay Systems

## 1. Vehicle model

Use a **kinematic arcade vehicle controller**, not a realistic four-wheel simulation.

### Required movement variables

- position
- yaw rotation
- forward speed
- steering input
- current gear
- grounded state
- collision cooldown

### Input

- `W` or Up Arrow: accelerate forward
- `S` or Down Arrow: brake, then reverse
- `A` or Left Arrow: steer left
- `D` or Right Arrow: steer right
- `Space`: handbrake / strong brake
- `C`: cycle camera
- `R`: restart level
- `Esc`: pause

### Behaviour targets

- smooth acceleration
- stronger braking than acceleration
- capped reverse speed
- steering sensitivity decreases slightly at higher speed
- steering returns toward centre when released
- gentle drift is acceptable on wet levels
- car should not flip
- car should not climb vertical obstacles
- collisions should reduce speed immediately
- reverse steering should feel intuitive and consistent

### Suggested tuning range

These are starting values, not strict physics units:

- maximum forward speed: 8–10
- maximum reverse speed: 3.5–4.5
- acceleration: 5–7
- braking: 9–12
- passive drag: 2–3
- steering rate: 1.6–2.2 radians per second at low speed
- high-speed steering multiplier: 0.45–0.65
- handbrake deceleration: 14–18
- parking speed threshold: below 0.18

Tune by play feel, not realism.

## 2. Collision system

Use simple static colliders for:

- walls
- pillars
- parked vehicles
- barricades
- curbs
- cones
- carts
- railings
- cliff edges
- moving path vehicles

### Collision response

On meaningful collision:

- reduce speed sharply
- increment collision count once
- deduct score
- show a short red edge flash
- trigger subtle camera shake
- play collision sound
- display a concise message

Use a cooldown to prevent one continuous scrape from registering dozens of hits.

### Collision severity

- light touch: small penalty
- medium collision: normal penalty
- heavy collision: larger penalty

A simple approximation based on speed at impact is enough.

## 3. Gear logic

Display:

- `D` when moving or intending forward
- `R` when reverse is engaged
- `N` when nearly stationary with no throttle

Do not simulate transmission ratios.

## 4. Parking validation

Each level contains one target parking zone with:

- centre position
- width and length
- target yaw
- optional forward or reverse entry requirement
- hold duration
- completion threshold

### Completion conditions

The level passes only when:

1. the car’s centre is inside the zone
2. at least 90% of the car footprint is within the zone
3. yaw error is within 12 degrees
4. speed is below 0.18
5. the player holds the position for 1.5 seconds
6. any special objective has been completed

### Player feedback

The zone should communicate status:

- neutral: target visible
- yellow: car partly inside
- blue/accent: alignment improving
- green: valid and holding
- red pulse: wrong orientation or excessive speed

Show three compact indicators:

- Position
- Angle
- Stop

## 5. Route gates

Some levels require the player to pass through checkpoints before parking.

Checkpoint rules:

- ordered sequence
- large, readable trigger area
- clear world marker
- completed gates fade out
- next gate becomes highlighted
- skipping gates does not break the level; it simply prevents completion

## 6. Moving obstacles

Moving vehicles must follow predetermined waypoint loops.

Required features:

- constant or gently varying speed
- stop points
- no complex pathfinding
- collision collider
- reset to initial state on restart
- maximum of three moving obstacles in one level

Examples:

- auto-rickshaw crossing lane
- railway shuttle bus
- slow delivery van
- wedding car
- mall barrier arm

## 7. Timer and failure

Default timer counts down.

Failure conditions:

- timer reaches zero
- optional maximum collisions exceeded
- car leaves playable area
- car falls from hill road
- critical objective is violated

On failure:

- freeze or heavily slow gameplay
- show failure reason
- offer instant restart
- preserve best score

## 8. Score system

Start each level with a base score of 1,000.

Suggested deductions:

- time used: scaled by level
- light collision: -35
- medium collision: -70
- heavy collision: -120
- reset: automatic fail, no score
- poor parking angle: reflected in accuracy score
- excessive correction time inside zone: small deduction

Suggested bonuses:

- no collisions: +150
- finish under par time: +100
- parking accuracy above 95%: +100
- first-attempt clean completion: +50

Clamp score to 0–1,500.

### Stars

Per-level thresholds should be tuned individually:

- 1 star: pass
- 2 stars: competent score
- 3 stars: clean, fast, accurate score

## 9. Parking accuracy calculation

Compute a weighted final accuracy value from:

- position accuracy: 50%
- yaw accuracy: 35%
- final stopping stability: 15%

Display as a percentage.

Avoid mathematically perfect polygon overlap if it complicates implementation. A robust approximation using local-space bounds is acceptable.

## 10. Progression

- Level 1 unlocked initially
- Passing a level unlocks the next
- Stars and best score saved locally
- No account system
- Use `localStorage` only for progress and settings
- Provide “Reset Progress” with confirmation

## 11. Camera system

Provide three camera modes:

### Chase

- behind and above car
- smooth damping
- main driving camera

### Close

- lower, tighter follow camera
- useful for atmosphere

### Overhead

- elevated and slightly angled
- best for parking
- follows car with smoothing

Press `C` to cycle.

Requirements:

- camera must not clip badly into walls
- player can always see the parking zone
- transitions should interpolate rather than snap if easy to implement

## 12. Pause system

Pause screen:

- resume
- restart
- level select
- sound toggle
- controls

Pause should stop timer, vehicle and moving obstacles.

## 13. Audio system

Use generated WebAudio or very small embedded sounds.

Required cues:

- engine loop or pitch-based hum
- reverse beep
- light collision
- heavy collision
- checkpoint
- parking hold
- success sting
- failure tone
- UI click

The game must remain fully playable if audio fails.

## 14. Accessibility and usability

- clear keyboard controls
- readable contrast
- no essential information conveyed by colour alone
- reduced-motion toggle if easy
- mute toggle
- avoid tiny text
- prevent page scrolling during gameplay
- show focus states on menus
