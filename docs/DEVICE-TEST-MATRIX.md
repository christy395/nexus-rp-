# Mobile remote-play device and network test plan

"Works on every phone" is not a testable target. Define supported OS versions and test representative devices, decoders and network conditions before making compatibility claims.

| Group | Device/network characteristics | Required checks |
|---|---|---|
| Entry-level Android | Lower memory, older supported video decoder, limited thermal headroom | Stream starts, decoder compatibility, touch response, battery, thermals and reconnect |
| Mid-range Android | Mainstream SoC, decoder and memory | Stable stream, input latency, audio, data use and sustained playback |
| High-end Android | Recent decoder and high-refresh display | Higher stream profile, frame pacing, latency and sustained playback |
| Apple mobile target | Supported Apple OS/device and hardware decoder | Stream playback, audio, touch/UI, safe areas and recovery |
| Weak or unstable network | Variable bandwidth, jitter and packet loss | Adaptive bitrate/resolution, responsive input and graceful reconnect |
| Unknown device/decoder | Unsupported or unverified codec capability | Safe fallback and clear compatibility message |

Record manufacturer/model, OS version, SoC/GPU, video-decoder capabilities, available RAM, screen resolution/refresh rate, network type and measured quality, selected stream profile, end-to-end input latency, stream frame pacing, bitrate/data use, audio stability, battery impact, thermal state, reconnect time and crashes.

Record the remote Windows session separately: GPU/CPU utilisation, memory, frame pacing, encoding load, network upload and session isolation. Mobile device results alone cannot establish remote-host capacity.

## Acceptance policy

- Detect decoder and network capability; do not rely only on model names.
- Start with a conservative stream profile and test a repeatable game scene.
- Provide Auto, Low, Balanced and High stream choices, with Restore Auto.
- Adapt bitrate/resolution under network pressure while prioritising responsive controls.
- Verify touch layout, text entry, voice/audio routing, safe areas and accessibility.
- Test disconnect/reconnect and session termination without creating duplicate player sessions.
- Load-test the remote Windows hosts separately from FXServer.
- Do not claim universal phone compatibility until a defined device, OS and network matrix passes.
