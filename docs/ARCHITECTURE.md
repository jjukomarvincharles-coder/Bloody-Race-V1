# Architecture and source ownership

## Runtime flow

`index.html` is a small shell: canvas, HUD host, menu host and loading surface. CSS is external. The ordered script chain initializes the rendering/geometry primitives, procedural vehicle/world construction, vehicle simulation and AI, race director, HUD/audio/frame loop, and the existing garage/event/settings screens. The feature layer then installs save migration/progression and the replacement home dashboard before `boot()` runs on the window load event.

## Engine script ownership

| File | Responsibility |
|---|---|
| `01-renderer.js` | Math, geometry, shaders, nodes, WebGL2 renderer and render targets |
| `02-vehicle-models.js` | Procedural textures, materials, car geometry and helicopter models |
| `03-tracks-and-world.js` | Track definitions, procedural road mesh, terrain and environment construction |
| `04-vehicle-physics-and-ai.js` | Vehicle dynamics, damage, collision response, rival AI and traffic AI |
| `05-race-director.js` | Cars, modes, career, save defaults, race state, pickups, abilities, scoring and results |
| `06-hud-audio-runtime.js` | HUD, control input, audio synthesis, camera, boot and animation loop |
| `07-menu-and-garage.js` | Event selection, original career/daily/garage/settings/pause/results screens |
| `features/progression.js` | Versioned save migration, XP/levels, weekly sponsor contracts and reward integration |
| `features/home-screen.js` | New command-deck menu, contract board, driver record and accurate build status |

The engine files are classic scripts, not ES modules. The original code relies on shared global lexical bindings, so script order is part of the runtime contract. A future module migration should introduce explicit exports/imports by subsystem and validate startup, race start and pause/resume paths.

## Rendering and game loop

The game uses a custom WebGL2 renderer and procedural assets; it does not require a remote game engine, asset CDN or external JavaScript libraries. Race state is advanced by the engine's fixed-step update path and rendered through the animation loop. Vehicle, track and environment content is generated at runtime.

## Persistence

The new save key is `bloodyrace_v4`. The loader imports the previous `bloodyrace_v2` data when no v4 save exists and normalizes nested stats, career, profile and contract objects. Save writes use guarded localStorage access so a storage quota/private-mode failure cannot prevent the renderer from starting.

## Offline policy

All app scripts and styles are local. The service worker caches the app shell and all runtime files under a versioned cache name, deleting older Bloody Race caches on activation.
