# NEXUS RP

NEXUS RP is an original Android + PC city-life roleplay game project.

## Current technical direction

The selected 3D prototype foundation is [LEONIDA](https://github.com/bridge-mind/leonida), pinned to the revision documented in [the integration notes](docs/LEONIDA-INTEGRATION.md). NEXUS uses it for a limited technical foundation: Three.js rendering, Rapier physics, procedural-world scaffolding, player/camera, ambient pedestrians, vehicles, traffic, navigation and UI.

The upstream MIT licence is retained. NEXUS will create its own city, characters, branding, models, sounds, interface and game systems. No commercial game assets or source are copied.

The setup script restricts the loaded systems to a civilian foundation. Combat, weapons, wanted/crime, robbery, casino/gambling and upstream story/character systems are excluded.

## Current status

- mobile-app/: Flutter companion/launcher prototype and APK update manager.
- backend/: Node.js API starter; not yet a production multiplayer backend.
- game/leonida/: generated locally by the setup script; not committed to this repository.
- docs/: product design, architecture, feature roadmap and quality gates.

The upstream LEONIDA client is desktop-first and does not support mobile touch controls yet. Android controls and device optimisation are new development work. This repository does not yet contain a complete NEXUS mobile game or production multiplayer world.

## Prepare the local game client

Requires Git and Node.js.

1. Run node scripts/setup-leonida.mjs
2. Run npm ci --prefix game/leonida
3. Run npm run typecheck --prefix game/leonida
4. Run npm test --prefix game/leonida
5. Run npm run build --prefix game/leonida
6. Run npm run dev --prefix game/leonida

See [LEONIDA integration](docs/LEONIDA-INTEGRATION.md) for the pinned revision, licence, system boundary, platform limitations and performance plan.

## Planned city-life systems

Accounts, character creation, progression, careers, civic organisations, vehicles, transport, homes, property, businesses, inventory, economy, phone, chat, events, administration and moderation are planned. See [the feature roadmap](docs/FEATURE-ROADMAP.md).

## Performance and capacity

The target is stable frame pacing and responsive controls, not an unsupported zero-lag promise. Performance must be profiled on actual Android devices and PCs. Multiplayer capacity, server latency and uptime must be load-tested before any number is advertised.

## Other docs

- [Architecture](docs/ARCHITECTURE.md)
- [Product direction and IP boundaries](docs/PRODUCT-DIRECTION.md)
- [Feature roadmap](docs/FEATURE-ROADMAP.md)
- [Organisations](docs/ORGANISATIONS.md)
- [Security and privacy](docs/SECURITY-AND-PRIVACY.md)
- [Third-party software](THIRD_PARTY.md)
