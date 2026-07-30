# 01 — Project Bible

## Working title

# PARKED: India’s Most Chaotic Driving Test

## One-line pitch

A stylish 3D precision-driving game where the player must survive increasingly absurd Indian parking situations without wrecking the car, missing the timer or failing the examiner.

## Product goal

Create a short, replayable browser game that feels like a polished mobile parking title translated into a premium desktop web experience.

This is not a vehicle simulator. It is an **arcade precision game** built around:

- spatial judgment
- controlled steering
- camera management
- obstacle timing
- clean parking
- score optimisation

## Player fantasy

The player is taking the most chaotic driving test imaginable. Each level presents an exaggerated but recognisable parking problem:

- narrow apartment basements
- crowded market lanes
- wedding traffic
- monsoon parking
- railway pickup chaos
- hill-road parking
- a final test under a city flyover

The tone is playful and confident, not slapstick or meme-heavy.

## Target experience

- First-time completion: 20–35 minutes
- Individual level length: 60–180 seconds
- Replayability: improve score and earn three stars
- Platform: desktop browser
- Orientation: landscape
- Input: keyboard
- Audience: casual players, driving-game fans and people who enjoy short challenge games

## Design pillars

### 1. Precision over speed

The fastest player should not always win. Clean movement and accurate alignment matter.

### 2. Readable chaos

The scene may look busy, but the player must always understand:

- where to go
- what is dangerous
- where the parking zone is
- why a penalty occurred

### 3. One excellent car

There is one compact sedan. It must feel responsive, predictable and enjoyable.

### 4. Short handcrafted levels

Every level introduces one new idea. No filler, no procedural map generation.

### 5. Indian identity through environment

Use grounded details:

- auto-rickshaws
- compact apartment parking
- monsoon surfaces
- wedding lighting
- railway pickup lanes
- flyovers
- painted curbs
- multilingual-style signage without copying real brands

Avoid stereotypes, cluttered memes or offensive caricatures.

## Core game loop

1. Choose an unlocked level.
2. Read a concise objective card.
3. Drive through the route or obstacles.
4. Avoid collisions and time penalties.
5. Enter the parking zone in the required direction.
6. Stop and hold position.
7. Receive score, star rating and performance breakdown.
8. Unlock the next level or replay for a better score.

## Session structure

### Home screen

- game logo
- “Start Driving Test”
- level select
- controls
- sound toggle
- reset progress

### Level intro

- location name
- objective
- special rule
- target time
- short camera preview of the route if easy to implement

### Gameplay HUD

- timer
- current speed
- gear: D / R / N
- collision count
- objective text
- parking alignment status
- restart and pause buttons
- camera indicator

### Result screen

- pass/fail
- score
- stars
- time
- collisions
- parking accuracy
- best score
- retry
- next level
- level select

## Game modes

Only one mode is required:

### Driving Test

Eight sequential levels with local progression.

Do not add:

- endless mode
- multiplayer
- career economy
- car upgrades
- vehicle shop
- online leaderboards
- user profiles

## Tone

Visual tone:

- modern
- colourful
- slightly stylised
- urban
- cinematic but readable

Writing tone:

- dry examiner humour
- short
- confident
- never cringe

Example messages:

- “Good. The pillars survived.”
- “Parking is not interpretive dance.”
- “That was technically inside the lines.”
- “The wedding can continue.”
- “The examiner has stopped shouting.”

## Final level payoff

The final level combines:

- lane navigation
- reversing
- moving obstacles
- a ramp
- a parallel parking step
- a final precision bay

On completion, show:

**LICENCE APPROVED**

Followed by a short celebratory camera orbit and the player’s total star count.

## Hard scope lock

The following are explicitly forbidden:

- open-world city
- full traffic AI
- pedestrians with navigation
- damage deformation
- realistic drivetrain simulation
- wheel colliders
- manual transmission
- car customisation
- multiple cars
- multiplayer
- login or cloud save
- external map APIs
- external art-generation pipeline
- cutscenes requiring character animation
- complex narrative dialogue
- in-game advertisements
