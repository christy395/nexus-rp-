# NEXUS RP device and network test plan

Test the local 3D gameplay client and shared online services separately. A statement such as "works on every phone" is not a testable acceptance criterion.

| Group | Characteristics | Required checks |
|---|---|---|
| Entry-level Android | Lower memory, modest GPU and limited thermal headroom | Launch, scene load, input response, memory, battery, heat and reconnect |
| Mid-range Android | Mainstream mobile hardware | Sustained frame pacing, touch, UI, data use and reconnect |
| High-end Android | Recent GPU and high-refresh display | Higher quality profile, frame pacing and thermal stability |
| Desktop PC | Integrated or discrete GPU | Keyboard/mouse, resolution scaling, graphics settings and long-session stability |
| Weak or unstable network | Variable bandwidth, jitter and packet loss | Login, action latency, reconnect and graceful offline state |
| Background/resume | App switching, lock and OS suspension | Session recovery, duplicate prevention and save consistency |

Record model, OS, CPU/GPU, RAM, resolution, graphics profile, scene, frame-time percentiles, memory, temperature, battery impact, download size, network type, round-trip time, reconnect time, crashes and test duration.

## Acceptance policy

- Maintain a known-device matrix for supported Android versions.
- Start with a conservative graphics profile.
- Offer Low / Balanced / High only after real-device measurement.
- Keep touch targets accessible and UI legible at supported sizes.
- Test first launch, asset updates, interrupted downloads and app resume.
- Test account/session expiry and reconnect without duplicating player state.
- Load-test the game server separately from local rendering.
- Do not claim universal phone compatibility until a defined matrix passes.
