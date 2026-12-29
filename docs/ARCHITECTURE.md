# NEXUS RP architecture

## One world, two ways to connect

NEXUS must run **one authoritative FiveM/Qbox roleplay world**. PC players connect directly through FiveM. Phone players connect through a remote-play session that runs the official PC FiveM client on a remote Windows gaming PC.

```text
                         NEXUS identity / account
                                   |
                       Secure session and pairing
                                   |
                       ONE NEXUS FXServer + Qbox
                                   |
                         Shared live game world
                          /                 \
                         /                   \
              PC player's computer       Remote Windows gaming PC
              GTA V + FiveM client       GTA V + FiveM client
                         |                   |
                         |              Video + audio stream
                         |                   |
                         |              NEXUS phone app
                         |              Touch/controller input
                         |                   |
                         +------ same Qbox session ------+
```

## PC player path

- The player owns/uses a supported PC installation of GTA V and installs the FiveM PC client.
- FiveM connects directly to the NEXUS FXServer.
- FXServer runs Qbox and NEXUS server resources.
- Qbox and server-side resources remain authoritative for game state.

## Mobile player path: remote play

The Android/iOS app is not a native FiveM client and does not embed Qbox. It is a remote-play client.

1. The app authenticates with NEXUS and requests a remote-play session.
2. A session broker authorises and pairs the user with a dedicated remote Windows gaming session.
3. The remote Windows session runs a properly licensed GTA V PC installation and the official FiveM client.
4. That FiveM client joins the same NEXUS FXServer/Qbox instance as PC players.
5. A secure, low-latency stream carries video/audio to the phone; touch/controller input and text input travel back to the remote client.
6. The phone displays the actual FiveM session, not a recreated mobile map or separate mobile simulation.

The remote-play technology, session broker, Windows host pool, input bridge, stream transport and mobile decoder are **not implemented yet**. The streaming stack must be selected and tested rather than assumed.

## Exact world and feature parity

The mobile player must join the same live session and receive the same server content as PC players:
- Same GTA V / FiveM map, interiors and NEXUS-added locations
- Same player population and real-time interactions
- Same characters, organisations, jobs, ranks and roleplay permissions
- Same vehicles, garages, properties, businesses and inventory
- Same economy, events, weather, time and server rules
- Same server-side updates and content releases

Do not create a separate Nexus City map, mobile-only jobs, separate mobile economy or second mobile server. The phone app may adapt the controls and interface layout for touch, but it must not remove core gameplay features.

## Graphics and controls

The PC game renders locally on the player's PC and can use higher-quality graphics. The mobile session is rendered by the remote Windows PC and streamed to the phone using a lower device-appropriate resolution, bitrate and frame target. When necessary, the remote game instance can use a lower in-game graphics preset.

The phone's GPU primarily decodes and displays the stream; it does not render the full GTA V/FiveM world itself. Mobile settings should therefore control stream quality and remote-session graphics preferences, not claim to tune a native mobile GTA renderer.

Touch layout must cover movement, camera, interaction, vehicle control, menus, communication and other required game actions. Provide adjustable layouts, controller support where feasible, safe-area handling, text entry, accessibility options and clear reconnection states.

## Shared authority and data

- Qbox and the FiveM server remain authoritative for live game state.
- NEXUS account services handle identity, secure mobile pairing, session authorisation, announcements and support.
- A session broker manages remote Windows session assignment, expiry, isolation and cleanup.
- Never trust phone-submitted input to grant cash, items, ranks, vehicles or permissions.
- Use short-lived pairing/session credentials, secure transport, rate limits, audit logs and explicit logout/revocation.
- Do not expose Cfx.re keys, database credentials, remote desktop credentials or host secrets in the phone app.

## Capacity and operating constraints

Remote play requires a separate Windows gaming environment with a suitable GPU, CPU, memory, storage, licensed game installation and reliable network connectivity. Each active phone session consumes remote gaming capacity in addition to the shared FXServer capacity. The existing small Linux VPS must not be treated as a GTA V rendering or streaming host.

Before public rollout, test one remote session, then multiple isolated sessions. Measure latency, frame stability, bandwidth, stream recovery, host utilisation, session isolation and cost. Do not publish a supported player count until it has been load-tested.

## Companion app

The current Flutter app remains a separate companion/account UI prototype. It may later provide sign-in, session launch/pairing, account settings, organisation directory, notices and support. It does not currently stream gameplay.

## Current implementation boundaries

The repository currently contains a read-only API starter and static project specifications. It does not yet contain a live Qbox deployment, production authentication, session broker, remote Windows host manager, video/audio streaming implementation, touch-input bridge or working mobile game session.
