# Art direction and interface system

## Product identity

**Bloody Race — Redline Reborn** is an arcade-combat racer with a hard-edged underground motorsport identity. Its UI should feel like a race-control terminal built for a driver, not a generic mobile-game lobby.

## Main-menu hierarchy

1. **Brand and navigation** — product identity, World Tour, Black Circuit, sponsor contracts, garage and settings.
2. **Campaign hero** — the central promise, one primary event action and a low-friction test drive.
3. **Current machine** — selected vehicle, class, performance index, baseline top speed and four performance meters.
4. **Driver identity** — level and credits, plus a quick route into the persistent driver record.
5. **Return hooks** — campaign completion, weekly sponsor objective, daily challenges and progression.

The WebGL scene remains behind the DOM interface to keep the garage/race world visually present while the menu stays legible and interactive.

## Visual language

- Background: deep ink/navy with layered vignette and restrained grid/track-line motifs.
- Primary accent: signal red (`#ff343d`) for action and danger.
- Secondary accent: cool cyan for telemetry and selected states.
- Typography: condensed display treatment for identity and headings; system sans-serif fallback for readable body copy. No remote font request is required.
- Surfaces: translucent dark panels with thin borders and restrained glow. Avoid excessive gradients and full-screen modal clutter.
- Motion: short fades, meter transitions and hover/focus response. Respect reduced-motion preferences.

## Interaction rules

- All main actions are actual buttons, not clickable decorative text.
- Navigation is reachable with touch and keyboard.
- Secondary content stays below the primary race actions.
- Driver XP and contract progress are always tied to saved state; no placeholder percentage is shown as earned progress.
- The menu never claims that online multiplayer, open-world driving or detachable body panels exist.

## Responsive behavior

The desktop layout uses a wide command-deck composition. At narrower breakpoints, the navigation wraps, the hero and vehicle panels stack, the ride stats become a compact grid and the bottom tiles reduce to two columns before becoming a single column on small phones. Race orientation remains landscape in the installed Android manifest because the underlying driving HUD is designed for landscape play.
