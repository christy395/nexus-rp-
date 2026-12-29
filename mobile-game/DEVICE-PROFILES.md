# NEXUS RP mobile stream-quality profiles

The mobile app displays the same live GTA V + FiveM + Qbox session as PC players. The full game renders on a remote Windows gaming PC; the phone decodes and displays the stream. These profiles tune the **stream and remote session**, not a locally rendered mobile version of GTA V.

| Setting | Low | Balanced | High |
|---|---|---|---|
| Stream resolution | Lower supported resolution | Standard phone-friendly resolution | Higher resolution on capable networks/devices |
| Bitrate | Data-saving | Balanced clarity and data use | Higher clarity when bandwidth is stable |
| Frame target | Conservative | Smooth target supported by host/network | Higher target only when sustained |
| Remote game preset | Lower preset if host permits | Balanced preset | Higher preset if host permits |
| Battery/data saver | Enabled | Optional | Usually off |

These are relative profiles, not guaranteed frame rates or bitrates. Final values must come from testing real phones, remote GPUs and network conditions.

## Auto profile selection

1. Detect phone screen size, decoder capabilities, battery state and network quality.
2. Check the phone against a tested device/decoder compatibility table.
3. Measure stream latency, packet loss, available bandwidth and sustained frame pacing.
4. Select a safe stream profile.
5. Reduce bitrate or resolution under network pressure; preserve responsive input.
6. Offer a manual override and Restore Auto action.

The mobile GPU decodes the stream; it does not render the full GTA V/FiveM world. GPU detection is still useful for codec and decoder support, but do not label this as local GTA graphics rendering.

## Controls

- Auto / Low / Balanced / High stream profile
- Stream resolution and data-use preference
- Frame target
- Battery saver
- Remote game graphics preset where available
- HUD scale, safe areas and touch-control layout

The Flutter companion-app selector is currently only a UI prototype. It does not connect to a stream or remote gaming session yet.
