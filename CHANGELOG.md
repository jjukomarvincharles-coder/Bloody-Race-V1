# Changelog

## 4.0.0 — Redline Reborn

- Replaced the previous generic main menu with a responsive racing command deck.
- Added persistent driver XP, levels and result-screen XP feedback.
- Added a rotating weekly local sponsor board with cumulative objectives and one-time rewards.
- Added a driver record with race count, wins, win rate, driven distance, garage size and credits.
- Added race-distance telemetry and included it in career statistics.
- Added save migration from `bloodyrace_v2` to `bloodyrace_v4` with nested default merging.
- Split the inline app into ordered renderer, vehicle, world, physics/AI, race director, HUD/audio and menu/garage scripts.
- Split the stylesheets, removed the remote Google Fonts dependency and versioned the offline cache.
- Added project documentation and automated static/feature smoke checks.

## 3.x baseline

The preceding package contained the procedural WebGL game as a single inline HTML runtime. The 4.0 work preserves its implemented driving systems and reorganizes the source around them; it does not claim to add an online backend or a seamless open world.
