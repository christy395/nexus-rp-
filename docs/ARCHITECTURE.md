# NEXUS RP architecture

## Selected 3D client foundation

NEXUS uses a **LEONIDA-derived technical foundation** with TypeScript, Three.js, Rapier physics and Vite. The project adapts the small MIT-licensed seeded-random and performance-counter utilities from LEONIDA and preserves its MIT notice in `game-client/THIRD_PARTY_LEONIDA_LICENSE.txt`.

The NEXUS game world, city layout, player-life logic, UI, touch controls and content are original NEXUS work. The implementation does not import LEONIDA's full game systems or its setting/characters.

## Current repository components

- `game-client/`: original browser 3D client. The first vertical slice contains a generated city block, third-person movement, Android touch controls, local demo profile, starter careers, home/business previews, city markers and adaptive render scaling.
- `mobile-app/`: Flutter companion/launcher prototype with APK update support. It is not yet the 3D gameplay client.
- `backend/`: Node.js API starter and a planned boundary for accounts, community data and authoritative game services.
- `index.html`: project information portal.
- `docs/`: game design, feature inventory, architecture, device matrix and roadmap.

The current game client is a local browser prototype. It does not yet provide online accounts, shared multiplayer, a persistent online character database or a production game server.

## Intended online architecture

```text
Android touch client                PC keyboard/mouse client
        \                                  /
         \                                /
          authenticated NEXUS game session
                         |
               authoritative game server
             /             |              \
      character/profile  economy       world state
             \             |              /
                    persistent database
                         |
             moderation, audit and support
```

This is the target architecture, not a live deployment. The browser must request an action; the server will validate it before changing a character, balance, career, home, business or organisation record.

## Engine and performance design

- Use Three.js for rendering and Rapier for collision/physics.
- Keep scene geometry instanced and use chunking as the city grows.
- Reuse objects in update loops; avoid repeated allocations and scene-wide traversals in hot paths.
- Keep real-time shadows disabled on the initial mobile profile; add optional quality settings only after device testing.
- Use distance fog, adaptive render resolution, simple materials and streamed city content.
- Keep physics on a fixed timestep with a bounded number of catch-up steps.
- Measure median and 95th-percentile frame time, memory, draw calls, input delay, battery and thermal behavior.

The aim is responsive play on supported phones and desktop PCs. Zero lag, universal compatibility and fixed FPS cannot be guaranteed. A practical first gate is a stable, measurable 30 FPS low-quality profile on the defined baseline phone, then higher profiles where the hardware supports them.

## Android and PC

Android currently uses the browser client with an on-screen joystick, drag-to-look and touch actions. PC uses keyboard movement and pointer camera controls. Both clients are intended to use the same authenticated world when online services are implemented.

A native Android gameplay APK is not provided by the current 3D client. The existing Flutter app remains a companion/launcher prototype.

## Shared game authority and security

The future server must own canonical character identity, progression, virtual dollars, careers, homes, business records and organisation permissions. Use short-lived sessions, server-side validation, idempotent transactions, audit records, rate limits, backups, recovery, account deletion and data export.

Do not trust browser-supplied balances, user IDs, ranks or permissions. Keep staff/admin access separate from in-game community membership.

## Scale and multiplayer

The 500-player goal remains an ambition, not a supported capacity claim. The local prototype has no multiplayer networking. Before publishing capacity, load-test the exact production server, database and network, and measure action latency, socket stability, persistence, CPU, memory and recovery.

## Content boundary

NEXUS focuses on original city-life systems: civilian careers, transport, homes, businesses, public services, education, social features and community events. The project does not build violent gameplay or gambling systems.
