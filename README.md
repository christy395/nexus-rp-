# NEXUS RP

NEXUS RP is being rebuilt as an **original standalone Android open-world multiplayer roleplay game**. Players will install the Android app and render the game locally on their phones. The new mobile gameplay path does not require a PC, GTA V, FiveM, Qbox, remote desktop or game streaming.

## Current direction

- **Android game client:** Godot 4.x / GDScript, native 3D Android export.
- **Rendering:** Compatibility baseline for broad device support, with measured Mobile-renderer profiles where supported.
- **Multiplayer:** dedicated authoritative game servers; clients send input intent and the server validates gameplay state.
- **Backend:** Node.js API for accounts, player profiles, persistence, economy and administration; PostgreSQL is required before production player data.
- **Game world:** original NEXUS maps, characters, vehicles, audio, UI and roleplay systems.

NEXUS RP may be inspired by the open-world roleplay genre, but it must use original assets and code. Do not bundle or redistribute GTA V/Rockstar game files, map data, models, textures, logos or proprietary code.

## Important status

The current released Flutter APK is a **launcher/companion prototype**, not the standalone 3D game. The standalone Godot project is now being scaffolded. The first target is a small greybox Android prototype with a third-person character, camera and touch controls. Multiplayer, vehicles, jobs, persistence, original art and production optimisation are later milestones. Do not claim the game is playable or online until those features have been built and tested on real Android devices.

A long-term target of 500 concurrent players is not a launch guarantee. It requires sharded simulation, capacity planning, staged load tests, monitoring and a suitable server budget.

## Repository layout

```text
backend/                 Node.js account/API starter
docs/                    Game design, security and implementation plans
mobile-app/              Existing Flutter launcher/companion prototype
mobile-game/             New Godot standalone Android game project
server/                  Legacy FiveM/Qbox reference files (not used by Android game)
```

## Start the standalone rebuild

Read [Standalone Android rebuild plan](docs/ANDROID-STANDALONE-REBUILD.md), then open the `mobile-game/` folder in Godot 4.x. The initial prototype is intentionally a greybox; replace placeholder geometry with original art only after movement, controls and performance are stable.

The existing Qbox/FiveM documentation and server files are retained for historical reference only. They are not dependencies of the new Android game.

## Existing Android companion

The Flutter source remains in `mobile-app/`. It can be retained as a temporary account/launcher shell, but the game itself must run as a native Godot Android project rather than inside a WebView.

## Licensing

NEXUS-authored starter files are MIT licensed (see [LICENSE](LICENSE)). All third-party libraries and assets retain their own licences. Only use assets that NEXUS owns or is licensed to distribute.
