# NEXUS RP

NEXUS RP is a cross-platform city-life roleplay project. Its selected playable-game foundation is [Allworld](https://github.com/kromate/joinallworld), an open-source browser-based 3D life simulator.

The active direction is **Android-friendly browser gameplay + PC browser gameplay in one shared world**. FiveM/Qbox and remote Windows game streaming are no longer part of the active plan.

## Game foundation

The upstream Allworld source is fetched at a pinned revision into `game/allworld/`:

- Source: https://github.com/kromate/joinallworld
- Pinned commit: `aa311b97b84de533efe1b21f7c3a8d134fbc9f8b`
- Current upstream licence: AGPL-3.0-or-later
- Runtime: Vue 3, TypeScript, Three.js, Vite, Node.js and WebSockets
- Node.js 22.18 or newer is required; Node.js 24 is recommended upstream.

### Run the game locally

From the NEXUS repository root:

```sh
node scripts/setup-allworld.mjs
cd game/allworld
npm install
npm run dev
```

Open the local URL printed by Vite. To run the upstream type, build and test checks, use `npm run check` inside `game/allworld/`.

The first setup needs Git, internet access and enough local storage for the upstream source. The script pins a specific commit and will not overwrite an existing checkout.

## What the foundation provides

Allworld is an early-beta 3D life-simulation game. Its documented systems include:

- Walkable 3D city and venue scenes, character creation and touch movement controls.
- City maps, travel, transport and vehicles.
- Careers, work shifts, missions, needs, shops and in-game money.
- Homes, furniture, cooking, property and house visits.
- Friends, messages, multiplayer presence, public chat and experimental voice.
- Community government, elections, campus activities, events and casual table games.
- A phone-style interface, maps, notifications and installable web-app support.

See [Allworld's live feature reference](https://github.com/kromate/joinallworld/blob/main/docs/REFERENCE.md) and the [NEXUS integration notes](docs/ALLWORLD-INTEGRATION.md). Features in the upstream reference are not all equivalent to production-ready Grand RP systems.

## Platforms and current limitations

- **Android:** use a mobile browser / installable web app and the upstream touch controls. Allworld does not currently provide a finished native Android APK.
- **PC:** use a modern desktop browser.
- **Graphics:** Allworld uses a 3D Three.js world and performance-conscious scene loading. It is not GTA 6-level realism, and smooth performance on every phone has not been verified.
- **Multiplayer capacity:** the upstream project's load and storage limits must be tested independently. NEXUS does not claim 500 concurrent players.
- **Accounts:** the NEXUS account portal/API and the upstream Allworld guest/device identity are not yet connected. Do not assume NEXUS single sign-on or cross-device character transfer works.
- **Organisations:** NEXUS-specific departments and expanded career systems are planned additions, not features already implemented by Allworld.

## NEXUS-specific services

- `backend/`: NEXUS API starter and service integration work.
- `docs/`: design, architecture, integration, organisation plans and roadmap.
- `game/`: Allworld source setup instructions; the actual upstream checkout is kept locally and ignored by Git.
- `mobile-app/`: Flutter companion-app prototype. It is not yet a native client for Allworld gameplay.
- `scripts/`: development setup utilities.
- `server/`: historical FiveM/Qbox files retained for reference only; they are not the active game runtime.

## Important documents

- [Allworld integration and licence notes](docs/ALLWORLD-INTEGRATION.md)
- [Game design](docs/GAME-DESIGN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [NEXUS organisations and careers plan](docs/ORGANISATIONS.md)
- [Roadmap](docs/ROADMAP.md)
- [Third-party notices](THIRD_PARTY.md)

## Licensing

The NEXUS root [MIT licence](LICENSE) applies to NEXUS-authored files only. The separately fetched Allworld source is licensed under **AGPL-3.0-or-later** and keeps its own `LICENSE`, `NOTICE.md`, copyright notices and third-party asset attributions. If NEXUS operates a modified Allworld version as a network service, AGPL section 13 requires offering users the complete corresponding source of that modified version under the same licence. Read [the integration licence notes](docs/ALLWORLD-INTEGRATION.md#licence-obligations) before deploying or distributing it.

The old FiveM/Qbox documents are historical references only. They are not active setup instructions for NEXUS RP.
