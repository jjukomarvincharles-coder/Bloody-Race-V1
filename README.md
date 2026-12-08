# Bloody Race 4.0 — Redline Reborn

Bloody Race is an offline-first, WebGL2 arcade-combat racer packaged for Android with Capacitor. Version 4.0 focuses on a redesigned command-deck menu, maintainable source layout, driver progression and recurring sponsor contracts.

## What is in this build

- A new main-menu command deck with the current garage car, live performance readout, quick race actions, driver rank and campaign shortcuts.
- Driver XP and levels, shown in the menu, driver record and race results. XP is earned from race participation, placement, clean landings, near misses, overtakes, pickups, combat, drift distance and career clears.
- Rotating local sponsor contracts with persistent cross-race progress, credit rewards and bonus XP.
- A driver record screen with races, wins, win rate, distance, garage size and credits.
- Persistent save migration from the previous `bloodyrace_v2` key to `bloodyrace_v4`. Existing cars, credits, garage customization, career progress and best times are retained.
- Race distance telemetry now contributes to the driver record instead of remaining permanently at zero.
- CSS and JavaScript are split into dedicated files; the legacy engine is segmented at its existing subsystem boundaries.
- The app shell and all styles/scripts are cached for offline PWA use. Remote Google Fonts were removed.

The underlying game retains the procedural WebGL2 renderer, vehicle handling and damage systems, AI rivals, four circuit routes, eight event modes, police pursuit, traffic, weather, daily challenges, garage customization, upgrades, local ghost/time-trial data, keyboard, touch and gamepad input.

## Project structure

```text
bloody-race-apk/
├── docs/
│   ├── ARCHITECTURE.md
│   ├── GAMEPLAY_SYSTEMS.md
│   ├── CONTROLS_AND_ACCESSIBILITY.md
│   ├── QA_AND_RELEASE.md
│   ├── ART_DIRECTION.md
│   └── SAVE_AND_PROGRESSION.md
├── CHANGELOG.md
├── CONTRIBUTING.md
├── scripts/
│   └── check-project.mjs
├── tests/
│   └── feature-smoke.mjs
├── www/
│   ├── index.html
│   ├── css/
│   │   ├── game.css
│   │   └── home.css
│   ├── js/
│   │   ├── engine/
│   │   │   ├── 01-renderer.js
│   │   │   ├── 02-vehicle-models.js
│   │   │   ├── 03-tracks-and-world.js
│   │   │   ├── 04-vehicle-physics-and-ai.js
│   │   │   ├── 05-race-director.js
│   │   │   ├── 06-hud-audio-runtime.js
│   │   │   └── 07-menu-and-garage.js
│   │   ├── features/
│   │   │   ├── progression.js
│   │   │   └── home-screen.js
│   │   └── register-sw.js
│   ├── icons/
│   ├── manifest.webmanifest
│   └── sw.js
├── capacitor.config.json
├── build-apk.sh
└── package.json
```

The engine files are classic scripts and **must remain in the listed order**. The original WebGL runtime shares top-level bindings across these files; do not add `type="module"` or reorder them without first completing a module migration.

## Run locally

Requirements: Node.js 18+, JDK 17, Android SDK and Android platform/build-tools compatible with the included Capacitor 6 configuration.

```bash
npm install
npm run check
npm run apk
```

The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. `npm run apk` also runs the project checks before syncing/building. To add Android from scratch, run `npx cap add android`, then `npx cap sync android`.

## PWA

Serve the `www/` directory over HTTPS. The service worker caches the application shell and engine files. Use a hard refresh or clear the installed app's cache when testing a new version.

## Honest release notes

This package is source code, not a precompiled APK. The current environment did not provide the Android SDK, so an Android build and physical-device test have not been completed here. The game also does not include online multiplayer, server accounts, cloud saves, a seamless open world or fully detachable vehicle body panels. The release and gameplay documentation lists these as incomplete rather than pretending they exist.
