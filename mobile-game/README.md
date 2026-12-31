# NEXUS RP standalone Android game

This folder is the new native 3D game client. The target is an original Android open-world multiplayer roleplay game that runs locally on the phone. It does not require GTA V, FiveM, Qbox, a Windows PC, remote desktop or video streaming.

## Engine and rendering

The initial implementation direction is Godot 4.x with GDScript. Start with the Compatibility renderer for broad Android coverage; profile the Mobile renderer on devices that support it. Quality settings must adapt to actual device performance.

## Development status

The standalone rebuild has been approved and is being scaffolded. This is not yet a playable release. The first deliverable is a small original greybox neighbourhood with third-person movement, a follow camera and on-screen touch controls. Multiplayer, vehicles, roleplay jobs, persistence and production art come later.

## Project rules

- Create original maps, buildings, characters, vehicles, sounds and UI.
- Do not include GTA V/Rockstar game files, map data, models, textures, logos or proprietary code.
- Keep important game state authoritative on dedicated servers; never trust client-submitted money, inventory, position or job rewards.
- Treat 500 concurrent players as a benchmark target requiring sharding and load tests, not a current capability.
- Build and test on real Android devices before publishing APKs.

See [Standalone Android rebuild plan](../docs/ANDROID-STANDALONE-REBUILD.md).
