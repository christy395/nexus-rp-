# Adaptive mobile graphics profiles

The mobile game client should evaluate runtime capabilities and expose automatic and manual quality choices.

| Setting | Low | Balanced | High |
|---|---|---|---|
| Render scale | Conservative | Dynamic | Higher when supported |
| Texture quality | Low-memory assets | Standard assets | High-resolution assets |
| Shadows | Off or minimal | Reduced | Higher quality where supported |
| Reflections | Off | Simplified | Higher quality where supported |
| Effects | Reduced | Standard | Full supported effects |
| View distance | Shorter | Medium | Longer where memory allows |
| Frame pacing | Conservative cap | Stable target | Higher target only when sustained |

These are relative profiles, not guaranteed frame rates. Final values must come from profiling real devices and scenes.

## Auto profile selection
1. Detect OS, GPU vendor/model, graphics API, available memory and supported GPU features.
2. Check the device against a tested compatibility table.
3. Run a repeatable benchmark or use validated device data.
4. Choose a safe profile that meets memory, frame-pacing and thermal limits.
5. Re-evaluate during sustained play; reduce settings under thermal or memory pressure.
6. Let players override Auto, with a Restore Auto action.

## Controls
- Auto / Low / Balanced / High
- Render scale, texture quality, shadow quality, effects quality, view distance
- Frame-rate target and battery-saver option

Do not force high settings on unknown GPUs. Drivers, memory, cooling and OS versions matter as much as GPU model. The Flutter companion-app settings prototype does not apply these settings to gameplay yet; the future game client must implement and consume this profile model.
