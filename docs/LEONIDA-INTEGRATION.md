# LEONIDA technical foundation

## What NEXUS uses

NEXUS uses LEONIDA as a **technical reference**, not as a wholesale game-source import. The current NEXUS client is its own TypeScript, Three.js, Rapier and Vite project. It adapts selected MIT-licensed helper patterns for seeded random generation and performance counters. The exact upstream MIT notice is retained in game-client/THIRD_PARTY_LEONIDA_LICENSE.txt.

The NEXUS client has its own generated city block, character controller, touch input, UI, local profile and life-simulation data. It does not import the upstream game's map, characters, story, branding, combat or gambling systems.

## Why not clone the full upstream game?

The upstream LEONIDA project is documented as a desktop-first WebGL2 keyboard/mouse prototype with no mobile support. It also contains fan-fiction setting/character references and systems that are outside NEXUS's intended civilian city-life scope. NEXUS keeps its own mobile-friendly client rather than replacing it with a desktop-only full-game clone.

## Current NEXUS prototype

- Original procedural city block and public-service markers.
- Third-person character movement using Rapier.
- Android touch joystick, drag-to-look and on-screen action controls.
- PC keyboard and pointer controls.
- Local profile, level, experience and demo virtual dollars.
- Starter civilian careers and sample shifts.
- Home and business directories.
- Community organisation, city map, event and transport previews.
- Adaptive render resolution and F3 performance overlay.

All demo profile data is local to the browser. There are no connected accounts or multiplayer sessions yet.

## Planned next systems

The broader roadmap includes account/character persistence, additional careers, vehicle ownership and driving, public transport, property, business ownership, inventory, social tools, moderation, server-authoritative economy and shared Android/PC multiplayer.

## Performance and mobile testing

The current client uses instanced geometry, simple materials, disabled real-time shadows, distance fog, fixed-step physics and adaptive render scaling. These are optimisation measures, not a zero-lag guarantee.

Next tests must measure frame-time percentiles, memory, draw calls, input delay, battery and thermal behavior on actual Android devices and desktop PCs. Mobile touch controls exist in the prototype but still need device QA.
