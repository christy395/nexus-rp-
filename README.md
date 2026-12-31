# NEXUS RP

NEXUS RP is an original city-life roleplay game project targeting Android and PC.

## Current game foundation

The selected 3D foundation is a **LEONIDA-derived Three.js + Rapier + TypeScript + Vite client**. NEXUS adapts selected MIT-licensed technical utilities from [bridge-mind/LEONIDA](https://github.com/bridge-mind/leonida), while building its own city, UI, player-life systems and content. Required upstream attribution is preserved in `game-client/THIRD_PARTY_LEONIDA_LICENSE.txt`.

The active direction is an original city-life roleplay experience. The commercial Grand RP genre is a broad feature reference only; NEXUS will not copy proprietary code, maps, characters, artwork, music, branding or assets.

## First 3D prototype

The new `game-client/` folder contains the first NEXUS gameplay vertical slice:

- Original procedural city blocks, roads, buildings, a community park and service markers.
- Third-person character movement using Rapier physics.
- Android touch joystick and drag-to-look controls, plus PC keyboard and pointer input.
- Local player profile, levels, experience and virtual-dollar balance.
- Civilian career catalogue with sample shifts and progression.
- Home/property and business previews.
- Community organisation, event, city map and transport previews.
- Adaptive render resolution and performance overlay.

### Run it

Requires Node.js 22.12 or newer:

```sh
cd game-client
npm install
npm run dev
```

The browser local profile is demo storage only. This prototype does not yet have online accounts, shared multiplayer, server-backed economy or production persistence. It is not a finished native Android APK.

## Broader NEXUS feature target

NEXUS is designed to grow toward character creation and progression, civilian careers, transport and vehicle ownership, homes and businesses, community organisations, social features, events, city services, a virtual economy, staff tools, support and moderation. These features are planned unless the repository marks them as implemented and tested.

The focus is a city-life experience. The project will not implement violent gameplay or gambling mechanics.

## Repository components

- `game-client/`: original Three.js/Rapier game prototype and local life-simulation demo.
- `mobile-app/`: Flutter companion/launcher prototype and APK update manager.
- `backend/`: Node.js API starter and planned account/community service boundary.
- `index.html`: NEXUS project information portal.
- `docs/`: game design, feature catalogue, architecture, device testing and roadmap.

## Performance and capacity

The game client uses instanced geometry, simple materials, disabled real-time shadows, distance fog, fixed-step physics and adaptive render scaling. These are optimisation measures, not a promise of zero lag or a fixed frame rate.

No online multiplayer or 500-player capacity is verified yet. Profile the client on real devices and load-test the eventual game server before making performance or capacity claims.

## Licensing

The root MIT licence applies to NEXUS-authored files. Selected helper code adapted from LEONIDA remains under its upstream MIT notice; see `game-client/THIRD_PARTY_LEONIDA_LICENSE.txt`. All future engine, library, model, texture, font, sound and map dependencies must be reviewed and recorded in `THIRD_PARTY.md`. Do not add unlicensed commercial game files or assets.
