# Skyline Courier — Morning Mail Run

[![make.fun · best-flight-game-20261126-0057](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![rank](https://make.fun/badge/best-flight-game-20261126-0057/kakashihcm/makefun-flight-game-20261126/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![reward](https://make.fun/badge/best-flight-game-20261126-0057/kakashihcm/makefun-flight-game-20261126/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)

This is my entry for the make.fun bounty "Make the best flight game": https://make.fun/bounty/best-flight-game-20261126-0057

An original 2D flight game for the make.fun "Make the best flight game"
bounty. You fly the mail plane **SK-01** from Meadow Field across the bay
and over Cinder City, threading 8 gold delivery rings and landing on the
runway past the city — before the fuel runs out.

## How to play

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome (no network needed — every file the game loads lives under `game/`):

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Or open `game/index.html` directly from disk.

| Key | Action |
| --- | --- |
| Up / W | Climb |
| Down / S | Descend |
| Right / D | Throttle up |
| Left / A | Throttle down |
| Mouse move | Steer toward the pointer |
| Mouse click | Boost |
| Enter / click | Start / fly again |
| P | Pause |
| R | Restart the run |
| M | Mute |

Fly through the gold rings (+100 each, +50 more for a dead-centre pass),
grab the green **F** rings to top up fuel, then land gently on the runway
once all 8 rings are done: slow, level, and over the strip. Touching a
hillside, a rooftop or the bay — or running dry — ends the flight.

The HUD shows altitude (feet), airspeed (knots), heading (degrees), score,
rings and fuel, plus lit altimeter, airspeed and attitude instruments.
Engine hum, ring chimes and the landing fanfare are all synthesised with
WebAudio; there are no audio files.

## Files

- `main.ts` — hand-in program (Node 22): copies `game/` and `screenshots/`
  to `/output` and writes `/output/dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/index.html` — the page; `game/styles.css` — page styling.
- `game/src/config.js` — tuning, route, rings and mission data.
- `game/src/world.js` — terrain, sky, clouds, city, rings and runway.
- `game/src/plane.js` — flight physics and the aircraft drawing.
- `game/src/hud.js` — HUD readouts and lit instruments.
- `game/src/audio.js` — synthesised WebAudio sounds.
- `game/src/input.js` — keyboard and mouse input.
- `game/src/main.js` — game loop, states, collisions and scoring.
- `screenshots/` — 4 real renders of the game (the first is the cover).
