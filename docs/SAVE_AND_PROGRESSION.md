# Save data and progression

## Storage

The game stores local progress in browser/Android WebView `localStorage` under `bloodyrace_v4`. The loader falls back to `bloodyrace_v2` when a v4 save is absent. The old key is retained; a successful save writes the merged v4 representation.

No network account is used. Clearing app data or browser storage removes local progress. Cloud backup and cross-device synchronization are not implemented.

## Schema additions

```js
profile: {
  xp: 0,
  level: 1
},
contracts: {
  cycle: "YYYY-Www",
  progress: {},
  claimed: {}
}
```

The loader merges newly introduced nested fields with defaults so old saves missing profile/contracts continue to load. It also preserves garage ownership, credits, customization, upgrades, best records, challenges, race statistics and career completion.

## Driver levels

The XP threshold for level `L` is:

`500 × (L − 1) × L ÷ 2`

Level starts at 1 and is capped at 100. Race XP is awarded from participation, finishing, placement, near misses, overtakes, clean driving, pickups, combat activity, drift distance and first-time career clears. A single race award is bounded to prevent extreme values from one stat dominating progression.

## Sponsor contracts

Three contracts are active in each local ISO week. Their selection rotates through a pool of five objectives. Progress accumulates after each result screen, is capped at the target, and a completed contract is paid only once in that cycle. Rewards consist of credits and XP.

The contract cycle is calculated from the device date. Changing the device clock can affect the apparent weekly cycle; this is a local offline feature, not a tamper-resistant server event.

## Distance telemetry

While a race is in its active state, the player vehicle's simulated speed is integrated over frame delta and stored as race distance. The result screen adds the converted kilometres to the driver's record. Paused/result time is not counted.
