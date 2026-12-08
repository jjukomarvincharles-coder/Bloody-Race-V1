# Gameplay systems and progression

## Driver XP and levels

Driver level is derived from persistent XP, not stored as an independent authority. The level threshold uses a triangular curve: `500 × (level − 1) × level ÷ 2`. XP is awarded at race completion based on participation, finishing status, placing, near misses, overtakes, clean jumps, pickups, combat contribution, drift distance and career-event clearance. A race reward is capped to keep one event from jumping the player through an excessive number of ranks.

## Sponsor contracts

Three sponsor contracts are active per ISO week. The active set rotates deterministically using the week number, so the board is stable across restarts and offline sessions. Progress is local and cumulative within the contract cycle. The contract set includes race completion, clean finishes, near misses, combat hits and pickup collection. Completion grants credits and a one-time XP bonus. A new cycle resets progress and claims.

## Vehicle telemetry

Distance travelled is accumulated from player speed over racing frames. The result is converted to kilometres and recorded in the driver record. The profile also reports races, wins, win rate, garage count and credits.

## Existing gameplay retained

Four circuit routes are procedural: Coast Run, Ridge Esses, Neon District and Redstone Canyon. Existing event modes remain: Redline Circuit, Havoc Run, Last Car Standing, Pursuit Breaker, Drift Dominion, Highway Hunter, Stunt Assault and Time Trial. The garage retains paint, livery, finish, wheels, wings, underglow and performance upgrades. Combat options remain distinct: Shockwave Pulse, Reactive Guard, Traction Override, Ghost Line and nitro.

## Intentionally not claimed

There is no online multiplayer service, cloud synchronization, open-world streaming, team/convoy mode, server-side anti-cheat or fully simulated detachable bodywork. These require substantially more architecture than adding another local screen or a few event definitions.
