# LEONIDA integration for NEXUS RP

## Decision

Use the public bridge-mind/leonida repository as a technical starting point for its Three.js renderer, Rapier physics wrapper, procedural city systems, player/camera foundation, traffic, pedestrians, vehicles, navigation and UI scaffolding.

Pinned upstream revision: c09af18f0a19145930cfb7654498c3ae5e9cba91.

Upstream repository: https://github.com/bridge-mind/leonida

## Licence and attribution

The inspected upstream revision includes an MIT licence. The setup script clones the exact revision and retains the upstream LICENSE and notices. NEXUS-authored code remains separate and must be identified as such. Check the upstream licence again before changing the pinned revision or distributing a release.

The upstream project is a non-commercial fan project and its source describes a fictional setting and characters associated with another commercial game. NEXUS must not reuse that setting, character names, logos, maps, artwork, sounds, UI or branding. The local setup script changes the page title to NEXUS RP; a complete original city and content pass remains required.

## NEXUS system boundary

The setup script applies a strict allow-list to the upstream system loader. The initial local client loads only:

- World, player and camera.
- Vehicles and ambient traffic.
- Pedestrians.
- Navigation and UI.
- Basic economy and interiors.
- Audio.

Combat, weapons, damage, wanted/crime, police combat, robberies, casino/gambling, chop-shop and the upstream story/character systems are not loaded in the NEXUS client. NEXUS additions should focus on civilian careers, public services, property, transport, businesses, community activities and safe social roleplay.

## Platform reality

The upstream README currently documents desktop Chrome/Edge/Firefox with WebGL2 and keyboard/mouse; it explicitly says there is no mobile support. Android touch controls, safe-area UI, mobile graphics profiles, pause/resume recovery and Android browser/device testing are therefore new work, not inherited features.

The upstream world is a stylised low-poly prototype, not a finished high-detail commercial game. Its own progress notes list known bugs and say browser play-testing is incomplete. NEXUS must run browser smoke tests, device profiling and hands-on QA before claiming the foundation is production-ready.

## Setup

Requires Git and Node.js. From the repository root, run:

- node scripts/setup-leonida.mjs
- npm ci --prefix game/leonida
- npm run typecheck --prefix game/leonida
- npm test --prefix game/leonida
- npm run build --prefix game/leonida
- npm run dev --prefix game/leonida

The cloned upstream source is local-only and ignored by Git. The script refuses to overwrite an existing game/leonida folder.

## Performance plan

No-lag performance cannot be guaranteed. Optimisation is measured on representative Android and PC devices:

1. Establish frame-time, draw-call, triangle, memory and physics-body baselines.
2. Add quality tiers, resolution scaling and conservative mobile defaults.
3. Pool repeated entities and effects; cap distant pedestrian and traffic simulation.
4. Use city streaming/visibility budgets and avoid loading every district at once.
5. Profile network traffic separately from local rendering.
6. Test sustained thermal performance, battery use, reconnects and slow networks.
7. Run multiplayer load tests before stating a supported player count.

## Not implemented yet

This integration does not add a production multiplayer server, accounts, persistent characters, touch controls, jobs, property ownership, dealerships, a complete phone, moderation, cross-platform sessions or 500-player capacity. Those are separate NEXUS milestones and must be tested individually.
