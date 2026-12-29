# Mobile device compatibility test plan

"Works on every phone" is not a testable target. Define supported OS versions and test representative devices before making compatibility claims.

| Group | Hardware characteristics | Required checks |
|---|---|---|
| Entry-level Android | Lower memory, older supported GPU, limited thermal headroom | Startup, memory pressure, touch responsiveness, thermals |
| Mid-range Android | Mainstream mobile GPU and memory | Frame pacing, loading, battery and thermals |
| High-end Android | Recent GPU and high-refresh display | Quality tier, resolution scaling, sustained performance |
| Apple mobile target | Supported Apple GPU/API and OS versions | Rendering parity, memory, thermals, touch/UI |
| Unknown GPU | Driver/API capability not in allowlist | Safe fallback profile and compatibility message |

Record manufacturer/model, OS, SoC/GPU, available RAM, graphics API/driver, display resolution/refresh rate, selected profile, average and 1% low frame rate, peak memory, load time, crashes and thermal state.

## Acceptance policy
- Detect capability at runtime; do not rely only on model names.
- Start conservatively and benchmark a repeatable scene.
- Provide Auto, Low, Balanced and High choices, with Restore Auto.
- Persist the player's preference in the game client.
- Reduce rendering load under thermal or memory pressure.
- Do not claim universal compatibility until a defined device/OS matrix passes.
