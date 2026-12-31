# NEXUS RP mobile and PC game clients

## Selected client technology

The 3D client uses TypeScript, Three.js, Rapier physics and Vite, taking selected technical foundations from the MIT-licensed LEONIDA project. NEXUS preserves the required MIT notice and builds original city content, touch controls, UI and life-simulation systems.

## Android

The initial Android route is a responsive browser client with:
- Virtual movement joystick.
- Drag-to-look camera controls.
- On-screen interaction and jump actions.
- Safe-area-aware layout and touch-sized menus.
- Adaptive render resolution for device performance.

This is not a native Android gameplay APK yet. The existing Flutter app in `mobile-app/` remains a companion/launcher prototype.

## PC

The browser client supports keyboard movement and pointer camera controls. Android and PC are intended to share accounts, characters and online world state after the backend and multiplayer services are implemented.

## Current prototype content

See [game-client/README.md](../game-client/README.md). It includes an original city block, a local profile, sample careers, home/business previews, community organisation/event previews and a performance overlay.

## Acceptance tests

A prototype is ready for expansion only after a real Android phone and desktop PC can both launch it, control a character, keep stable frame pacing, recover from a lost tab/session and save/reload the local demo profile. Online features require a separate authoritative multiplayer service and persistence tests.
