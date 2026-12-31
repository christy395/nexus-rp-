# NEXUS RP — Standalone Android Rebuild

## Product decision

NEXUS RP is changing from a FiveM remote-play companion into an original, standalone Android 3D multiplayer roleplay game. Players install the Android app and run the game locally on their phones. No GTA V installation, FiveM client, Windows PC, or remote desktop stream is part of the mobile gameplay path.

This is a new game inspired by the broad open-world roleplay genre. It must use original maps, characters, vehicles, UI, audio and other assets. Do not copy GTA V/Rockstar assets, map data, trademarks, or proprietary code.

## Initial technical direction

- **Game client:** Godot 4.x, GDScript, 3D scenes, Android export.
- **Rendering:** start with Compatibility as the widest-device baseline; test Mobile renderer on supported devices and select profiles based on measured GPU support and frame time. Do not promise high settings on every phone.
- **Multiplayer:** dedicated authoritative Godot server using ENet/UDP for real-time movement and world state. The client sends input intent; the server validates movement and gameplay outcomes.
- **Account and persistent services:** retain the Node.js API as the account, session, player-profile, inventory, economy and admin HTTP API; add PostgreSQL before storing production player data.
- **Content delivery:** versioned asset packs and signed manifests; do not bundle enormous world assets into every small launcher update.
- **Android:** native exported Godot game. Flutter may remain as a temporary launcher/account shell only if it can launch the native game cleanly; avoid a WebView-based game.

Godot's built-in multiplayer API supports ENet and scene replication, but the game must still implement server authority, authentication, validation, rate limits and persistence. Android exports must include Internet permission.

## Server capacity and world design

A target of 500 concurrent players is a long-term capacity goal, not a launch guarantee. Do not place 500 fully simulated players into one unpartitioned scene. Plan for regional/area shards, instanced interiors and separate simulation processes, with shared account/economy services. Benchmark with bots and staged load tests before publishing any capacity claim.

A small web VPS can run account APIs and databases, but it cannot render or stream the Android game. The Android device renders its own game locally.

## Milestones

1. **M0 — Buildable Android prototype:** Godot project opens, exports to Android, boots to an original greybox city block, third-person movement, camera and touch controls.
2. **M1 — Playable offline vertical slice:** one compact original neighbourhood, player character, one drivable prototype vehicle, collision, basic interaction, pause/settings and device-quality profiles.
3. **M2 — Online foundation:** account sign-in, authenticated ENet session, authoritative player movement, reconnect and basic chat.
4. **M3 — Roleplay systems:** character creation, jobs, safe-zone rules, inventory, economy, properties and organisation membership.
5. **M4 — Content and optimisation:** original art/audio, streaming world chunks, LODs, occlusion, profiling on low/mid/high Android devices.
6. **M5 — Public test:** abuse/security review, database backups, monitoring, staged concurrency tests, moderation and release pipeline.

## Acceptance criteria for the first prototype

- Opens and runs on a real Android phone without a PC or streaming service.
- Uses original placeholder geometry and assets.
- Character movement and camera work with touch controls.
- Quality settings can lower resolution, shadows, view distance and effects.
- No FiveM, Qbox, GTA V or remote-play dependency is required to launch the prototype.
- CI must build and upload a Godot Android APK before calling the prototype installable.

## Current status

This document records the new direction. The existing Flutter APK is still a companion/launcher prototype; it is not yet the standalone 3D game. The legacy FiveM/Qbox files remain in the repository for reference and are not part of the new Android gameplay runtime. No playable Android game or 500-player server is claimed until the corresponding milestones are implemented and tested.
