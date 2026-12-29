# NEXUS RP

NEXUS RP is **one shared roleplay world** with two ways to join it:

- **PC:** Grand Theft Auto V (GTA V) + FiveM client, connected to the NEXUS FXServer running Qbox.
- **Mobile:** an Android/iOS remote-play client that streams a Windows FiveM client session connected to that **same NEXUS Qbox server**.
- **Companion app:** Flutter account, community, organisation and player-support features.

> **Important technical detail:** Qbox runs on the FXServer. The official FiveM player client is for PC versions of GTA V; it is not a native Android/iOS runtime. The phone app therefore will not contain a port of FiveM or Qbox. It will securely connect to a remote Windows PC session that runs the real GTA V + FiveM client. That remote client joins the same Qbox server as PC players. The phone receives the live video/audio stream and sends touch/controller input back to the remote client.

## The cross-platform promise

PC and mobile are intended to use the same:
- Los Santos map and world locations
- Live FiveM server and player population
- Characters, organisations, jobs, ranks and roleplay rules
- Vehicles, properties, businesses, inventory and economy
- Events, weather, day/night state and server announcements
- Other players and the same real-time roleplay session

There will be **no separate mobile city or second mobile-only game world**. Mobile is the same PC game session viewed and controlled from a phone.

The visual quality can differ by device. PC players can use higher local graphics settings. The mobile remote-play app can use a lower stream resolution, bitrate and frame target, and the remote PC can use a mobile-friendly graphics preset when needed. Gameplay rules and world content must not be removed just because the player joined from a phone.

## How mobile joining is intended to work

1. A player opens the NEXUS mobile app and signs into their NEXUS account.
2. The app securely pairs the player with an authorised remote Windows gaming session. This can be the player's own PC or a future managed cloud PC session.
3. That Windows session runs the licensed GTA V PC game and the FiveM client.
4. FiveM connects to the same NEXUS FXServer + Qbox world that PC players use.
5. The phone receives the game stream and maps touch/controller actions to the remote PC controls.
6. The player sees and interacts with the same players, map, characters and server systems as PC players.

This design depends on a capable Windows gaming PC or cloud gaming host. A small Linux VPS is suitable for neither rendering the GTA V client nor acting as the mobile streaming PC. Cloud gaming capacity, licensing, cost, latency, security and provider terms must be validated before public release.

## Status

This repository is a **starter foundation and design specification**, not a finished playable game. It includes Qbox/FiveM setup notes, a 17-entry organisation catalogue, Qbox job/gang snippets, a read-only API starter, a Flutter companion-app prototype and the cross-platform remote-play design.

Not implemented yet: a deployed Qbox server, complete playable organisations, production database/authentication, mobile remote-play streaming, remote Windows session management, touch-input bridge, production game UI, and tested PC/cloud gaming capacity. Do not describe mobile streaming or full gameplay as working until it has been built and tested.

## Repository layout

```text
backend/                 Shared API starter (Node.js, no database yet)
docs/                    Game design, architecture, parity and roadmap
mobile-app/              Flutter companion-app prototype
mobile-game/             Mobile remote-play client specification
server/
  qbox-config/           Qbox job overrides and job/gang merge snippets
  resources/[nexus]/     NEXUS organisation directory resource
  README.md              Qbox + FXServer setup guide
  server.cfg.example     Example configuration (no secrets)
```

## PC server: Qbox + FiveM

Use the maintained Qbox txAdmin recipe to install Qbox into FXServer. This repo does not copy upstream Qbox source code; it keeps NEXUS custom resources separate.

1. Provision a suitable dedicated game server.
2. Install a current recommended FXServer artifact and launch txAdmin.
3. Prepare MariaDB 10.9.0 or newer (Qbox currently recommends MariaDB 12.3 LTS for new installs).
4. In txAdmin choose **Popular Recipes → Qbox Framework** and complete the Cfx.re server-key and recipe prompts.
5. Copy the NEXUS resources into the server's resources folder, merge the supplied job/gang snippets carefully, and test privately.

Never commit Cfx.re keys, database passwords, txAdmin passwords or API secrets.

## Mobile remote-play client

The mobile app is a streaming/input client for the real PC FiveM client, not a separate 3D game. It must provide secure pairing, low-latency video/audio, responsive touch controls, optional controller support, chat/text input, reconnection handling and stream-quality settings. See [Mobile Remote-Play Specification](docs/MOBILE-REMOTE-PLAY.md) and [Mobile stream profiles](../mobile-game/DEVICE-PROFILES.md).

The phone must not download or bundle GTA V game files or Rockstar assets. The game runs on the authorised remote Windows PC; the phone displays its stream.

## Flutter companion app

Flutter source is in `mobile-app/`. It currently demonstrates a NEXUS home screen, organisation directory and local preference controls. It is not yet connected to production authentication, the game server or a remote-play session.

To generate native Android/iOS platform folders:

```bash
cd mobile-app
flutter create --platforms=android,ios .
flutter pub get
flutter run
```

## Full design and status

- [Full Game Design Specification](docs/GAME-DESIGN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [17-organisation catalogue](docs/ORGANISATIONS.md)
- [Qbox organisation integration](docs/ORGANISATION-INTEGRATION.md)
- [Roadmap](docs/ROADMAP.md)
- [Third-party notices](THIRD_PARTY.md)

The 17 organisations are in the current project catalogue and configuration; they are not all playable until merged into a deployed Qbox server and connected to their gameplay systems.

## Platform references

- [Cfx.re FiveM client and server platform support](https://support.cfx.re/hc/en-us/articles/8016397932444-FiveM-Client-and-Server-Platform-Support-FAQ)
- [Qbox installation guide](https://docs.qbox.re/installation)
- [FiveM server setup](https://docs.fivem.net/docs/getting-started/setup-fivem-server/)

NEXUS-authored starter files are MIT licensed (see [LICENSE](LICENSE)). Qbox and all other third-party resources retain their own licences and notices.
