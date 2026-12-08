# Contributing

## Before changing the runtime

1. Read `docs/ARCHITECTURE.md` and `docs/GAMEPLAY_SYSTEMS.md`.
2. Keep the ordered classic script tags in `www/index.html` synchronized with `scripts/check-project.mjs` and `www/sw.js`.
3. Do not convert these scripts to ES modules without migrating shared global state and the boot sequence as a deliberate project change.
4. Keep player-facing feature claims synchronized with the build-status screen and `docs/QA_AND_RELEASE.md`.
5. Run `npm run check` before submitting a change.

## Module ownership

- `01-renderer.js`: WebGL context, shader programs and rendering pipeline.
- `02-vehicle-models.js`: vehicle definitions and procedural model geometry.
- `03-tracks-and-world.js`: route geometry, environment and world objects.
- `04-vehicle-physics-and-ai.js`: vehicle handling, collisions and opponent behavior.
- `05-race-director.js`: event setup, race state, scoring and results.
- `06-hud-audio-runtime.js`: HUD, sound and application boot/runtime loop.
- `07-menu-and-garage.js`: legacy screens and garage interactions.
- `features/`: additive player-facing features layered on top of the stable runtime.

## Quality bar

A new feature should have a clear player-facing purpose, deterministic state transitions where possible, save migration/default handling when persistent, input support for touch and keyboard, offline behavior, and at least one automated smoke test. Never advertise a nonfunctional button or simulated online service as implemented.
