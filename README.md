# NEXUS RP

NEXUS RP is an original cross-platform city-life roleplay game project for Android and PC.

## Current direction

The project owner has chosen **Grand City Mobile RP** as a broad design reference for the kind of mobile roleplay experience NEXUS should aim for: a character-driven city, careers, transport, homes, businesses, social features and a persistent economy.

That reference is inspiration only. NEXUS is not affiliated with the commercial game and does not copy its source code, maps, characters, artwork, audio, UI assets or branding. The exact public product name is ambiguous across similarly named listings, and no third-party game repository has been cleared for reuse. See [Product direction and IP boundaries](docs/PRODUCT-DIRECTION.md).

**Allworld, FiveM, Qbox and remote-play are retired.** They are not part of the active project architecture.

## What is in this repository now

- `mobile-app/`: Flutter Android companion/launcher prototype and APK update manager.
- `backend/`: small Node.js API starter with a public project catalogue and health endpoint.
- `index.html`: NEXUS project information portal.
- `docs/`: architecture, feature design, organisation catalogue, device testing and roadmap.
- `mobile-game/`: planned mobile gameplay client specifications.

**Important:** There is not yet a complete playable 3D game client or production multiplayer world in this repository. The 3D engine and real-time networking stack are deliberately not selected until a small Android + PC prototype can be tested and the relevant licences can be verified.

## Planned NEXUS experience

- Original character creation, player profiles and progression.
- A persistent, explorable 3D city with Android touch controls and PC keyboard/mouse support.
- Civilian careers, public services, transport, delivery and hospitality.
- Vehicle ownership, vehicle care, travel and dealerships using original or properly licensed assets.
- Homes, rentals, furniture, property listings and player businesses.
- Community organisations, education, events, news and social activities.
- Multiplayer presence, chat, support, reporting, moderation and account safety.
- Server-validated balances, purchases, careers, properties and progression.

All items above are design goals unless explicitly marked as implemented and verified.

## Development

### Backend API

```sh
cd backend
npm install
npm run dev
```

The starter API exposes `GET /health` and `GET /v1/organisations`. It is a project catalogue, not a production game server or live player database.

### Android companion app

See [mobile-app/README.md](mobile-app/README.md) for Flutter setup, CI builds and signed APK update requirements.

### Game client

See [Mobile game client plan](docs/MOBILE-GAME-CLIENT.md). The game engine is still an explicit architecture decision; do not assume Unreal, Unity, FiveM, Allworld or another engine until the prototype and licence review are complete.

## Important documents

- [Product direction and IP boundaries](docs/PRODUCT-DIRECTION.md)
- [Game design](docs/GAME-DESIGN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Feature catalogue](docs/FEATURE-CATALOGUE.md)
- [Organisations and careers](docs/ORGANISATIONS.md)
- [Mobile game client plan](docs/MOBILE-GAME-CLIENT.md)
- [Device test matrix](docs/DEVICE-TEST-MATRIX.md)
- [Roadmap](docs/ROADMAP.md)
- [Security and privacy](docs/SECURITY-AND-PRIVACY.md)

## Capacity and quality

The long-term ambition is a stable shared world with room to grow. No 500-player capacity, guaranteed frame rate, low-latency region or production uptime has been proven. Publish those claims only after repeatable tests against the actual game client, networking stack, database and hosting environment.

## Licensing

The root MIT licence applies to NEXUS-authored files in this repository. Every future engine, library, sound, model, texture, font and map asset must be checked against its own licence and recorded in [THIRD_PARTY.md](THIRD_PARTY.md). Do not add proprietary game files or assets without explicit permission.
