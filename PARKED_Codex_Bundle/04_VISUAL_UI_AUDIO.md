# 04 — Visual, UI and Audio Direction

## Overall visual style

Create a **premium stylised low-poly 3D game**.

The game should look intentional, not like placeholder geometry.

### Visual principles

- clean silhouettes
- strong lighting
- readable road geometry
- restrained colour palette per level
- simple materials
- carefully placed Indian environmental cues
- no asset-store visual mismatch
- no photorealism
- no cartoon outlines
- no excessive bloom
- no cluttered HUD

## Geometry strategy

All required assets should be generated from primitives:

- boxes
- cylinders
- planes
- extruded simple shapes
- grouped components

Reusable prop components:

- compact sedan
- parked sedan
- parked SUV
- auto-rickshaw silhouette
- scooter silhouette
- bus
- delivery van
- traffic cone
- barricade
- pillar
- street lamp
- shopfront
- wedding arch
- barrier gate
- road sign
- tree
- guardrail
- hill rock
- puddle plane

The player car deserves the most detail.

## Player car art

Build a compact modern sedan from grouped geometry:

- body shell
- cabin
- windows
- front and rear lights
- four visible wheels
- bumpers
- side mirrors
- number plate shape
- brake lights
- reverse lights

Requirements:

- wheels rotate visually
- front wheels visibly steer
- brake lights activate while braking
- reverse lights activate in reverse
- body colour should contrast with environments
- no licensed brand resemblance

## Materials

Use simple physically based materials where practical:

- matte concrete
- rough asphalt
- painted metal
- slightly reflective wet ground
- translucent windows
- emissive lights

Do not use remote textures. Procedural or CSS/canvas-generated textures are optional but not required.

## Lighting

Use a simple reliable setup:

- hemisphere or ambient light
- one primary directional light
- selective point or spot lights
- fog where useful
- contact shadows only if performance remains stable

Per-level lighting:

- Level 1: clear daylight
- Level 2: cool fluorescent
- Level 3: warm late afternoon
- Level 4: warm night lighting
- Level 5: cool rainy interior
- Level 6: dusk
- Level 7: misty morning
- Level 8: rainy night

## Weather

Keep weather inexpensive.

### Rain

Use a small particle field or simple line particles around the camera.

### Wet surfaces

Use higher roughness/metalness balance and transparent reflection-like planes. Do not build real-time planar reflections.

### Mist

Use scene fog and layered transparent planes if needed.

## Camera presentation

Home screen may show the car parked in a small rotating diorama.

Result screen should:

- slow camera orbit
- preserve visible parked car
- avoid large transitions
- display clear performance stats

## UI style

The UI should feel like a premium driving-test interface.

### Style

- dark translucent panels
- off-white text
- one warm accent colour
- rounded but not bubbly
- thin borders
- large readable numerals
- minimal iconography
- subtle motion

### Avoid

- neon cyberpunk UI
- giant gradients
- excessive glassmorphism
- crowded mobile-game buttons
- fake advertisements
- loot-box aesthetics

## Required screens

### 1. Home

- logo
- subtitle
- primary start button
- level select
- controls
- sound toggle
- reset progress

### 2. Level select

Eight cards showing:

- number
- location
- locked/unlocked
- best score
- stars

### 3. Level briefing

- location
- objective
- special rule
- par time
- start button

### 4. Gameplay HUD

Top-left:

- objective
- next checkpoint

Top-centre:

- timer

Top-right:

- collisions
- pause

Bottom-left:

- speed
- gear

Bottom-centre:

- parking status when near target

Bottom-right:

- camera mode
- control reminder

### 5. Pause

- resume
- restart
- controls
- level select
- sound

### 6. Results

- pass/fail
- score
- stars
- time
- collisions
- accuracy
- best score
- retry
- next level

## Motion design

Use short transitions only:

- menu fade: 150–250 ms
- result card entrance: 250–400 ms
- star reveal: staggered
- parking hold progress: smooth ring/bar
- collision flash: under 200 ms
- success camera: 2–3 seconds maximum

## Audio direction

No copyrighted music.

Use WebAudio synthesis or tiny embedded original sound cues.

### Engine

- low-frequency oscillator hum
- pitch rises with absolute speed
- volume lower at idle
- smooth interpolation
- mute-safe

### Reverse

- periodic soft beep
- only when reversing

### Impacts

- short noise burst
- stronger low-frequency body for heavy impacts

### Success

- short two- or three-note positive sting

### Failure

- restrained descending tone

### Ambience

Optional lightweight loops or synthesis:

- rain
- station hum
- distant traffic
- wind
- wedding ambience

The absence of ambience must never block completion.

## Copy style

Keep all writing under one or two lines.

Examples:

- “Reverse into the marked bay.”
- “Wait for the lane to clear.”
- “Too fast. Stop inside the zone.”
- “Angle incorrect.”
- “Position locked.”
- “Test passed.”
- “Time expired.”
