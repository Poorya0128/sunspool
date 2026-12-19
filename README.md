# SUNSPOOL — The Last Daylight Airline

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/Poorya0128/sunspool/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/Poorya0128/sunspool/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

Entered in the make.fun bounty:
https://make.fun/bounty/best-flight-game-20261219-1200

A 3D flight game about carrying daylight home. Twelve sorties over the
flooded Vesper Basin: take off at dusk, thread your aircraft through the
solar looms strung between the two aerodromes, weave a thread of light
between them, discharge it into a dark district, and land before the sun
is gone. Restored districts stay lit, earn credits and stars, unlock two
more aircraft, and buy workshop upgrades. Progress persists in
`localStorage`.

Built with Three.js r160 (vendored in `game/vendor/`, no runtime network
requests) and hand-written JavaScript — every aircraft, building, loom
and instrument is procedural. Runs fully offline from `game/index.html`.
All assets are original and generated in code; no external media.

Screenshots are genuine unedited 1280×800 captures of real gameplay
states reached by flying the campaign (cover: under-viaduct loom
approach with thread connected; final: cockpit approach; workshop:
Bellfounder selected after seven victories with purchased upgrades;
daylight: completed-campaign debrief).

## Play

```sh
node serve.ts        # then open http://127.0.0.1:8080
# or, offline with Python:
python3 -m http.server 8080 --directory game
```

Or open `game/index.html` directly in a browser. No network is used at
runtime either way.

Controls: **Shift/Ctrl** throttle, **W/S** pitch (S climbs; arrow keys ↑/↓ alias), **A/D** bank (←/→ alias),
**Q/E** rudder, mouse drag to steer, wheel for throttle,
**Space** weave the solar thread, **F** flaps, **G** gear, **B** brake,
**C** chase/cockpit camera, **P/Esc** pause, **M** sound, **H** help.

Cross each loom near its centre, at its bank angle and in its speed band
for PERFECT/CLEAN grades; holding Space between looms links them for
bonus light. Deliver at the receiver, then land on the destination
runway — gentle, centred and slow earns a VELVET LANDING.

## Layout

- `game/` — the game: `index.html` plus one script per system
  (aircraft, basin, sky, looms, flight model, contracts, career,
  HUD, cockpit, screens, sound) and vendored Three.js.
- `screenshots/` — four genuine 1280×800 captures of real gameplay.
- `main.ts` — hand-in entrypoint: copies `game/` and `screenshots/`
  into `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json`
  via the unchanged kit in `vendor/makefun-game.ts`.
- `tools/` — dev-only, not shipped: `test.mjs` regression suite,
  `validate.mjs` geometry checks, `lab.html` art inspection laboratory,
  `debug.html` physics/map/profile debug world, `capture.mjs` +
  `runs/` screenshot replay recipes, `perf.mjs` draw-call/triangle audit,
  `requirements.md` frozen specification, `review/` reduced previews.
- `SPEC.md` — the frozen Phase 00 specification.

## Package

```sh
MAKEFUN_OUTPUT_DIR=/tmp/sunspool-out node main.ts
```

Deterministic: sorted copies, no timestamps; two runs produce identical
output. Requires Node 22+.
