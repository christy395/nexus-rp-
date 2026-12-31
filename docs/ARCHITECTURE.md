# NEXUS RP architecture

## Product architecture

NEXUS RP is an original city-life roleplay game targeting Android and PC. Its 3D prototype foundation is the MIT-licensed LEONIDA project, pinned and documented in [LEONIDA integration](LEONIDA-INTEGRATION.md). NEXUS uses a restricted subset of its rendering, physics and city simulation foundations; it does not reuse the upstream fan setting or commercial-game content.

Android gameplay client (touch controls / 3D) and PC gameplay client (keyboard + mouse / 3D) are intended to connect to authenticated game sessions, authoritative game services, persistent accounts and world data, monitoring and moderation.

## Current repository components

- mobile-app/: Flutter companion/launcher prototype and app-update flow.
- backend/: Node.js API starter. Its organisation endpoint returns catalogue data only.
- game/leonida/: local-only checkout of the pinned LEONIDA source, created by scripts/setup-leonida.mjs.
- scripts/setup-leonida.mjs: reproducible upstream checkout and NEXUS system allow-list patch.
- index.html: NEXUS project information portal.
- docs/: product, architecture, feature, privacy and release documentation.

The upstream foundation is desktop-first. Android touch controls, mobile UI, persistent multiplayer, accounts, character storage and production services are not implemented yet.

## System boundary

The initial allow-list includes world, player, camera, vehicles, ambient traffic, pedestrians, navigation, UI, basic economy, interiors and audio. Combat, weapons, damage, wanted/crime, police-combat, robbery, casino/gambling and upstream story/character systems are excluded from the NEXUS client. NEXUS features will focus on civilian careers, public services, transport, property, business, social activity and community safety.

## Server authority and persistence

The client may request an action; the server must validate it before changing a character, balance, career, vehicle, property, inventory or organisation record.

Planned controls include authenticated sessions, short-lived tokens, server-side permissions, idempotent transactions, rate limits, audit records, backups, recovery and account deletion/export. Never treat a browser- or phone-supplied balance, role or user ID as authoritative.

## Android and PC

Android needs touch-first controls, compact UI, safe-area handling, adaptive graphics, careful memory use, asset streaming and background/resume recovery. PC needs keyboard/mouse support and scalable UI. Both clients are intended to reach the same account and shared world after those systems are implemented.

## Performance and scale

Measure frame-time percentiles, memory, draw calls, triangles, physics bodies, initial download size, input latency, network round-trip time, reconnect success, battery and thermal behavior. Run server load tests independently from client graphics tests.

No fixed FPS, zero-lag, 500-player capacity, low-latency region or 24/7 uptime has been proven. Publish those claims only after repeatable tests against the actual game client, networking stack, database and hosting environment.
