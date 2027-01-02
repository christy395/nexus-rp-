# NEXUS RP 3D game client

This is the first original NEXUS city-life gameplay prototype. It uses an original NEXUS **Three.js + Rapier + TypeScript + Vite** client implementation.

## Run locally

Use Node.js 22.12 or newer:

```sh
cd game-client
npm install
npm run dev
```

Open the local Vite address. A browser with WebGL support is required.

## Current prototype systems

- Procedurally generated original city blocks, roads, buildings, park trees and public-service markers.
- Third-person character movement with Rapier physics.
- Android touch joystick, drag-to-look and on-screen interaction/jump buttons.
- PC keyboard movement and pointer camera controls.
- Local character profile, levels, experience and virtual-dollar balance.
- Expanded civilian career catalogue (21 example careers) and sample shift progression.
- Eight home/property listings and ten business directory entries.
- Six-vehicle catalogue with local-demo purchase records (no 3D vehicle driving yet).
- Six community circles with local-demo membership selection.
- Community organisation, city map, seven sample events and transport previews.
- Adaptive render resolution and an F3 performance overlay.
- Local browser save data for the demonstration profile.

The data is local demo state only. It is not a connected account, multiplayer server, live economy, or persistent online character.

## Roleplay-system reference

The roleplay-domain design references [sjlehtonen/GTA-RP](https://github.com/sjlehtonen/GTA-RP) for character, job, faction, housing, vehicle, inventory and communication workflows. That project is a C# GTA-MP server gamemode requiring the GTA-MP server runtime; it is not a renderer and cannot run inside Android WebView. NEXUS is translating suitable domain workflows into its own Cloudflare API and client. No upstream GTA-RP source files are currently copied. See [the integration and compatibility plan](../docs/GTA-RP-INTEGRATION.md).

The NEXUS city layout, marker data, UI, career catalogue, touch controls and life-simulation logic in this folder are original NEXUS code. No third-party game maps, characters, logos, music or proprietary assets are included.

## Performance approach

The prototype uses instanced city geometry, simple materials, no real-time shadows, distance fog, a capped device pixel ratio, fixed physics steps and adaptive render scaling. These choices are intended to help performance; they do **not** guarantee zero lag or a fixed frame rate.

Record the F3 overlay, device model, browser, scene and network conditions when testing. The next gates are profiling on lower-, mid- and higher-tier Android devices and testing a desktop browser.

## Not implemented yet

- Online account sign-in and cross-device character ownership.
- Authoritative multiplayer, chat, friends and live presence.
- Server-backed economy, inventory, careers and property ownership.
- Real vehicle driving, vehicle spawning and public transit simulation.
- Complete organisation applications, ranks, permissions and admin console.
- Online community memberships, friends and messaging.
- Production moderation, reporting, backups and load testing.
- Native Android gameplay APK. The existing Flutter project is still a companion/launcher prototype.

See [the NEXUS roadmap](../docs/ROADMAP.md) for the feature plan and implementation gates.
