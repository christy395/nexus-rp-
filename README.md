# NEXUS RP

NEXUS RP is an original Android + PC city-life roleplay project.

## Technical foundation

The NEXUS 3D client is an original TypeScript + Three.js + Rapier + Vite project, embedded in the Flutter Android app. Its procedural city, physics, touch controls, UI and helper utilities are maintained as NEXUS code.

Gameplay-system planning now uses [sjlehtonen/GTA-RP](https://github.com/sjlehtonen/GTA-RP) as a reference for character slots, jobs, housing, vehicles, inventory, phone and roleplay communication. That repository is a legacy GTA-MP/GT-MP server gamemode written in C# for .NET Framework 4.5.2 and MySQL; it is **not** an Android engine or a drop-in NEXUS runtime. NEXUS adapts system design to its existing Android/PC client and Cloudflare backend. No GTA-RP source, database, GTA assets or credentials are copied into this repository.

## What is in the repository now

### 3D city prototype (`game-client/`)
- Procedurally generated streets, city blocks, buildings, a community park and service markers.
- Third-person movement with Rapier physics.
- Android touch joystick and drag-to-look, plus PC keyboard and pointer controls.
- A local demo profile, sample level/XP/dollar progression, career catalogue, home and business listings, vehicle catalogue, community circles, map and event previews.
- Adaptive render scale and a performance overlay.

Career, home, vehicle and style-shop data still includes local prototype state. The client contains an authenticated realtime connection path, but two-device Android multiplayer and end-to-end character persistence still require manual testing.

### Android launcher (`mobile-app/`)
- Flutter Android launcher with NEXUS branding.
- Securely stored account session token.
- Username registration and sign-in against the deployed NEXUS Cloudflare API.
- Character creation and display of character level, cash, bank and XP.
- Background city-pack download, checksum verification, installation and APK update flow.

The current launcher embeds the built web 3D prototype. It is not a native game engine build.

### Cloudflare services (`cloudflare/nexus-rp-api/`)
The deployed Worker source is tracked in this repository. The existing Cloudflare deployment uses D1 for account/character and city-life data, and a Durable Object city room for authenticated WebSocket sessions, presence snapshots and chat. See [Cloudflare deployment notes](docs/CLOUDFLARE-DEPLOYMENT.md).

The API includes account registration/login, character creation, career shifts, organisation applications/work, family features, leaderboard/admin endpoints and a realtime room. The 3D client now connects to that room for authenticated movement and nearby-player snapshots; local careers, homes and vehicles still need server-backed UI integration.

### Node backend (`backend/`)
A separate Node.js/PostgreSQL API starter is retained for local development or an alternate hosting path. The shipped Android app defaults to the deployed Cloudflare Worker, not this PostgreSQL service.

## Build and test

Game client (Node.js 22.12+):
```sh
cd game-client
npm ci
npm test
npm run typecheck
npm run build
```

Android:
- GitHub Actions builds and tests the Flutter application.
- The latest successful build and APK download are available from the [GitHub Actions runs](https://github.com/christy395/nexus-rp-/actions).

## City content size

The downloader currently publishes the real production build as a compact city pack (the latest verified CI artifact was about 2.46 MB). This is a procedural prototype, **not a finished 2–3 GB city world**. We do not pad files to fabricate a larger map. A future multi-gigabyte world should be split into independently verified regional/quality modules. GitHub release assets have a per-asset size limit; R2 is not enabled on the connected Cloudflare account, so the current release path remains GitHub Releases.

## Capacity and launch readiness

The Cloudflare city room is a first realtime service, not proof of a production-scale game server. Its configured limit currently defaults to 200 online sessions unless changed with the Worker setting. **No 200- or 500-player capacity is verified.** Test real devices, database persistence, reconnects, network latency and repeatable load before publishing concurrency figures.

## Project boundaries

NEXUS focuses on civilian careers, mobility, housing, businesses, public services, community groups and city events. The design does not include violent gameplay or gambling mechanics. All third-party models, textures, fonts, sounds and code must be licensed and recorded in `THIRD_PARTY.md`.
