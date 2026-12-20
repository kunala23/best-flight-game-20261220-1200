# Ember Strait Courier

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261220-1200.svg?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)](https://make.fun/c/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/kunala23/best-flight-game-20261220-1200/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/kunala23/best-flight-game-20261220-1200/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

A dawn mail-plane flight game for the desktop browser. Thread amber courier
rings along a terracotta coast, skim past the Vesper lighthouse, then put the
little amphibian down on a floating strip — minding fuel, hull, wind and stall.

## Play

Serve the static files and open the page (no network, no build step):

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

## Controls

- **W / S** — throttle up / down
- **Arrow keys or A/D** — pitch and bank; **mouse** over the sky also steers
- **G** — landing gear · **F** — flaps · **C** — chase / cockpit camera
- **1 / 2 / 3** — choose mission · **P** — pause · **M** — sound · **R** — retry
- **Enter** — take off / next sortie

## Missions

1. **Dawn Ring Courier** — thread 8 amber rings along the strait.
2. **Lighthouse Low Pass** — skim 5 low rings past Vesper Light.
3. **Floating Strip Landing** — clear 3 rings, then land gear-down, flaps set,
   slow and level on the floating strip.

The HUD and lit cockpit gauges always show altitude, airspeed and heading,
plus fuel, throttle, hull and an artificial horizon. Original code, art,
names and sound; MIT licensed.
