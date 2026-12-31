# NEXUS RP — Allworld integration

**Decision:** Allworld is the selected playable-game foundation for NEXUS RP. The previous FiveM/Qbox/remote-play plan is retired from the active roadmap.

## Upstream source

- Repository: https://github.com/kromate/joinallworld
- Pinned source revision: `aa311b97b84de533efe1b21f7c3a8d134fbc9f8b`
- Revision checked: 2026-12-31
- Current upstream licence: GNU AGPL-3.0-or-later
- Runtime: Vue 3, TypeScript, Three.js, Vite, Node.js and WebSockets
- Minimum Node.js: 22.18; Node.js 24 is recommended by upstream

The source-fetch script is `scripts/setup-allworld.mjs`. It checks out the pinned revision into `game/allworld/`. That local checkout is ignored by the NEXUS repository so that Allworld files, notices and licences remain clearly separate from NEXUS-authored files.

## Set up and run

From the NEXUS repository root:

```sh
node scripts/setup-allworld.mjs
cd game/allworld
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://127.0.0.1:5173/`). To run the upstream checks:

```sh
npm run check
```

A Git installation and internet connection are required for the first source fetch. The checkout is large, so use a computer with enough storage and a stable connection. The setup script refuses to overwrite an existing checkout.

## What Allworld already brings

The upstream project documents a playable early-beta life-simulation world with:

- A Three.js 3D city scene, city maps and walkable venue scenes.
- A third-person avatar, character creator, touch joystick, tap-to-walk and camera gestures.
- Careers, shifts, missions, needs, money, shops and daily activities.
- Homes, property, furniture, cooking and home visits.
- Cars and public transport journeys, including taxis, buses, motorcycles and bicycles.
- Friends, messaging, public venue chat, optional experimental voice and multiplayer presence.
- City government and elections, university/campus activities, events and casual table games.
- A phone-style in-game interface, maps, travel, notifications and installable web-app support.

This is a feature foundation, not proof that every feature is production-ready. See upstream `docs/REFERENCE.md` for the live feature inventory and limitations.

## Honest platform and quality limits

- Allworld is a browser game. Its source repository does not provide a finished native Android APK.
- Android use is through a mobile browser / installable web app, with touch controls supported by the upstream game.
- It is an early beta, not a finished Grand RP or GTA 6 equivalent.
- It has 3D scenes and performance-conscious loading/rendering, but realistic AAA graphics and smooth frame rates on every phone are not verified.
- Upstream documents limitations in moderation, voice networking, storage and load testing. Do not publish a 500-player capacity claim without independent tests.
- The NEXUS account portal, API and existing Flutter prototype are not yet connected to Allworld's guest/device identity or saved life. Do not claim single sign-on or shared character data until an adapter is implemented and tested.

## NEXUS integration boundary

Keep the upstream game as a separately versioned checkout. Add NEXUS-specific changes in a small, documented integration layer where practical:

1. Apply NEXUS name, visual identity and community links without removing upstream copyright or licence notices.
2. Connect NEXUS account identity to Allworld only through a server-verified adapter. Never trust a browser-supplied user ID to grant money, careers, property or permissions.
3. Keep the NEXUS portal and API as separate services until authentication, character ownership, data migration and account deletion are reviewed.
4. Add NEXUS city content and civic/community organisations as original data and systems; do not describe planned jobs as existing Allworld features.
5. Profile Android browsers at low, medium and high device capability. Measure frame time, memory, download size, input latency and battery use before choosing default quality.
6. Load-test the authoritative game server separately from the account/API service. Publish player capacity only after reproducible tests.

## Initial NEXUS roleplay additions

The first planned additions should fit Allworld's life-simulation style:

- City Administration and Community Council.
- Medical and wellbeing service.
- Fire and rescue service.
- Public transport, taxi and mobility services.
- Vehicle maintenance and roadside assistance.
- Delivery and logistics.
- News and community media.
- Education and campus clubs.
- Housing and property services.
- Shops, markets, restaurants and hospitality.
- Parks, events, sports and cultural clubs.
- Independent civilian careers and player-run businesses.

These are NEXUS design proposals, not features already implemented in the upstream project.

## Licence obligations

Allworld's current main branch is licensed under **AGPL-3.0-or-later**. Keep its `LICENSE`, `NOTICE.md`, copyright headers and third-party attributions with the checkout. Allworld's map data and dependencies retain their own licences, including CC BY 4.0 and ODbL material described in its notice file.

The NEXUS root `LICENSE` continues to cover NEXUS-authored files only; it does not relicense the separately fetched Allworld source. If NEXUS runs a modified Allworld version as a network service, AGPL section 13 requires offering users of that service the complete corresponding source of the modified version under the same licence. Provide a visible source-code link in the game. Review the full licence and notices before distribution.

## Retired FiveM files

The old `server/`, `qbox-config/`, FiveM and remote-play documents are retained as historical project material only. They are not part of the active NEXUS game setup. Do not deploy or use them as the current game runtime.
