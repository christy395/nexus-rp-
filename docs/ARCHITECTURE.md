# NEXUS RP architecture

## Product architecture

NEXUS RP is an original city-life roleplay game targeting Android and PC. The named commercial reference is used for broad feature expectations only; NEXUS does not reuse its source code or assets.

The 3D game engine and real-time networking stack are **not selected yet**. Choose them only after a small prototype runs on a representative Android device and desktop PC, the licence is reviewed, and the team has tested the intended multiplayer model.

```text
 Android gameplay client                 PC gameplay client
 touch controls / 3D                     keyboard + mouse / 3D
             \                              /
              \                            /
                authenticated game session
                           |
                authoritative game services
                 /          |           \
          account/profile  economy   world state
                 \          |           /
                  persistent data store
                           |
                 monitoring + moderation
```

## Current repository components

- `mobile-app/`: Flutter companion/launcher prototype and app-update flow.
- `backend/`: Node.js API starter. Its organisation endpoint returns catalogue data only.
- `index.html`: project information portal.
- `mobile-game/`: client and device-profile specifications.
- `docs/`: product, architecture, feature, privacy and release documentation.

There is currently no production 3D renderer, real-time game server, connected character database, or playable shared city in this repository.

## Engine selection gate

Compare candidate engines using a small, original vertical slice. Require:

1. Supported Android and PC builds from the same codebase.
2. Verified licence terms for the intended distribution and hosting model.
3. Reliable mobile touch input, camera controls and accessibility.
4. Multiplayer networking options with server authority.
5. Asset streaming, lower-end device profiles and profiling tools.
6. A maintainable content pipeline and reproducible CI builds.

Do not assume Unreal, Unity, a browser engine or a third-party roleplay framework until this comparison is complete.

## Server authority and persistence

The client may request an action; the server must validate it before changing a character, balance, career, vehicle, property, inventory or organisation record.

Planned controls include authenticated sessions, short-lived tokens, server-side permissions, idempotent transactions, rate limits, audit records, backups, recovery and account deletion/export. Never treat a browser- or phone-supplied balance, role or user ID as authoritative.

## Android and PC

Android needs touch-first controls, compact UI, safe-area handling, adaptive graphics, careful memory use, asset streaming and background/resume recovery. PC needs keyboard/mouse support and scalable UI. Both clients are intended to reach the same account and shared world after those systems are implemented.

## Performance and scale

Measure frame-time percentiles, memory, initial download size, input latency, network round-trip time, reconnect success, battery and thermal behavior. Run server load tests independently from client graphics tests.

The previous 500-player ambition is a target for investigation, not a verified capacity claim. Do not promise fixed FPS, low lag or 24/7 availability until the chosen deployment has passed repeatable tests.

## Retired technology

Allworld, FiveM, Qbox, FXServer and desktop remote-play are not active dependencies. Their setup scripts, game configurations and runtime files are being removed from the active NEXUS branch.
