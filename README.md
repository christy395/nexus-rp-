# NEXUS RP

NEXUS RP is a roleplay project with two separate game clients sharing a NEXUS identity and backend:

- **PC edition:** GTA V + FiveM FXServer + the Qbox framework.
- **Mobile edition:** an original Android/iOS 3D game client with its own renderer and gameplay systems.
- **Companion app:** a Flutter app for NEXUS account features, server information, organisation directory and player preferences.

> **Important:** Qbox is a FiveM roleplay framework, not a game engine. Qbox runs on the PC FiveM/GTA V stack and cannot be embedded in an Android or iOS APK. The mobile game is a separate client that connects to shared NEXUS backend services. The Flutter app in this repository is a companion-app prototype, not a playable 3D game.

## Status

This is a **starter foundation**, not a finished Grand RP-scale game. It includes architecture notes, a Qbox deployment guide, an organisation-directory resource, a read-only API starter, a Flutter companion-app prototype and mobile GPU-profile specifications. Production authentication, database persistence, a complete mobile game, map/assets, full Qbox gameplay integration, hosting and device certification remain to be built.

## Repository layout

```text
backend/                 Shared API starter (Node.js, no database yet)
docs/                    Architecture, organisations, roadmap and device testing
mobile-app/              Flutter companion-app prototype
mobile-game/             Native 3D mobile-client implementation plan
server/
  qbox-config/           Qbox job overrides and job/gang merge snippets
  resources/[nexus]/
    nexus_organisations/ 17-entry organisation directory resource
  README.md              Qbox + FXServer setup guide
  server.cfg.example     Example configuration (no secrets)
```

## PC server: Qbox + FiveM

Use the maintained **Qbox txAdmin recipe** to install Qbox into FXServer. This repo does not copy upstream Qbox source code; it keeps NEXUS custom resources separate.

1. Provision a suitable Windows or Linux dedicated server.
2. Install a current recommended FXServer artifact and launch txAdmin.
3. Prepare MariaDB **10.9.0 or newer** (Qbox currently recommends MariaDB 12.3 LTS for new installs).
4. In txAdmin choose **Popular Recipes → Qbox Framework** and complete the Cfx.re server-key and recipe prompts.
5. Copy `server/resources/[nexus]/nexus_organisations` to the server's resources folder.
6. Add `ensure nexus_organisations` after Qbox and its dependencies.
7. Test privately before inviting players.

Official references:
- [Qbox installation](https://docs.qbox.re/installation)
- [Qbox core source and licence](https://github.com/Qbox-project/qbx_core)
- [FiveM server setup](https://docs.fivem.net/docs/getting-started/setup-fivem-server/)
- [txAdmin documentation](https://docs.fivem.net/docs/resources/txAdmin/)

Never commit Cfx.re keys, database passwords, txAdmin passwords or API secrets.

## Companion app

Flutter source is in `mobile-app/`. It demonstrates the NEXUS home screen, organisation directory and a local graphics-profile selector UI. The selector is only a prototype: changing it does not affect a game's GPU workload until the native mobile game implements and consumes the settings.

To generate native Android/iOS platform folders:

```bash
cd mobile-app
flutter create --platforms=android,ios .
flutter pub get
flutter run
```

## Mobile 3D game

The engine has intentionally **not** been selected. First confirm whether the existing NEXUS Android game/client is being continued or whether a new mobile client is required. The mobile edition will not run FiveM or Qbox as its game engine; it will connect to shared backend APIs.

A promise that one build works on literally every phone would be misleading. We must set minimum OS/device requirements and test representative GPU families, memory sizes and graphics APIs. See [mobile device profiles](mobile-game/DEVICE-PROFILES.md).

## Full game design

See [Full Game Design Specification](docs/GAME-DESIGN.md) for the world, player journey, organisations, careers, economy, vehicles, property, UI, backend, PC/mobile separation, graphics profiles, moderation, security and launch roadmap.

The current NEXUS game catalogue contains 17 planned organisations across Government, Public Services, Legal Businesses, Fictional Crews and Civilian. Supplemental Qbox job/gang configuration snippets and the organisation-to-Qbox mapping are included. They still need to be merged into a deployed Qbox server and connected to compatible gameplay resources before the organisations are playable. See [Organisation catalogue](docs/ORGANISATIONS.md) and [Qbox integration steps](docs/ORGANISATION-INTEGRATION.md).

## Roadmap and licensing

- [Roadmap](docs/ROADMAP.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Third-party notices](THIRD_PARTY.md)

NEXUS-authored starter files are MIT licensed (see [LICENSE](LICENSE)). Qbox is a separate GPL-3.0-or-later project and retains its own licence and notices.