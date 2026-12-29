# NEXUS RP mobile remote-play specification

## Product decision

The phone must show **the same live NEXUS RP world as the PC edition**. It is not a separate mobile game, alternate map or second server.

The mobile app will act as a remote-play client. The real game session remains GTA V + FiveM running on a remote Windows PC, connected to the same NEXUS FXServer + Qbox server used by PC players.

## Important platform boundary

Cfx.re documents the FiveM client as a PC client for GTA V. Qbox is installed into FXServer. Therefore:
- Do not claim that FiveM or Qbox runs natively inside the Android APK or iOS app.
- Do not build a second mobile-only world to imitate the PC one.
- Run the official GTA V/FiveM client on an authorised Windows gaming PC, then stream that session to the phone.
- The phone app handles authentication, secure pairing, stream playback, touch/controller input and mobile-friendly overlays.

Reference: [Cfx.re FiveM platform support FAQ](https://support.cfx.re/hc/en-us/articles/8016397932444-FiveM-Client-and-Server-Platform-Support-FAQ).

## Shared-world requirements

The mobile player must experience the exact same server content:
- GTA V map, roads, interiors, locations and NEXUS custom map resources
- Same online players and real-time session
- Same character identity and saved character
- Same 17-organisation catalogue and server-side organisation features once those are implemented
- Same jobs, ranks, business activities, properties, vehicles and garages
- Same inventory, economy, progression, events, weather and time
- Same moderation, roleplay rules and server updates

A phone player must be able to meet and interact with PC players in the same places and at the same time. Qbox/FiveM server logic must not branch into a separate mobile ruleset.

## Connection flow

1. Sign into the NEXUS mobile app.
2. Request a mobile play session.
3. NEXUS verifies the account, device/session limits and remote-play entitlement.
4. A session broker assigns an isolated remote Windows gaming session.
5. The session launches the licensed GTA V PC installation and FiveM client.
6. FiveM connects to the normal NEXUS FXServer/Qbox server.
7. The app receives the live audio/video stream and sends approved input events back to the remote session.
8. On disconnect, pause/reconnect according to policy, then securely end and clean up the remote session.

The player should not have to create a second character or mobile-only account.

## Mobile controls and interface

- Adjustable touch controls for movement and camera.
- Contextual interaction controls that correspond to the same game actions available on PC.
- Vehicle controls and optional external controller support.
- On-screen keyboard and text-entry handling for chat and menus.
- Voice-chat controls and audio routing where supported.
- HUD scaling, safe-area handling, text size and accessibility preferences.
- Clear network-quality, reconnecting and session-ended states.
- Optional overlay controls must not hide important game information or block normal gameplay.

The interface can rearrange controls for a phone screen, but it must preserve the underlying gameplay features and permissions.

## Graphics and stream quality

PC players render locally with their chosen PC quality settings. Mobile players receive a stream. Mobile quality controls should include:
- Auto / Low / Balanced / High stream profiles
- Stream resolution
- Bitrate or data-use preference
- Frame target
- Battery/data saver preferences
- Remote game graphics preset where the host supports changing it

A mobile profile lowers visual delivery cost, not the world simulation or available features. The remote session may reduce game graphics to maintain responsiveness, but it still joins the same server and sees the same world.

The phone GPU mainly decodes the video stream. Do not describe the phone as locally rendering GTA V or using a native Qbox engine.

## Remote host requirements

Each active remote-play session needs a suitable Windows gaming environment. The host must have:
- Compatible Windows environment and GPU acceleration
- Properly licensed GTA V PC game installation
- Official FiveM client and required NEXUS connection configuration
- Secure per-user isolation and session cleanup
- Sufficient CPU, GPU, memory, storage and network capacity
- Monitoring for latency, frame stability, resource use and failures

A small Linux VPS can host some server-side services but cannot be treated as the phone's GTA V rendering machine. Remote-play host costs and capacity are separate from FXServer costs.

## Security and reliability

- Use short-lived pairing tokens and revoke them on logout.
- Authenticate every session assignment.
- Isolate each remote Windows session from other users.
- Encrypt stream/control traffic using the selected transport's secure mode.
- Never expose host credentials, server keys or database passwords to the phone.
- Apply connection limits, abuse controls, audit logs and safe session termination.
- Recover gracefully from temporary network loss without duplicating a character or spawning multiple active sessions.

## Implementation status

This file is a design specification only. There is no implemented streaming transport, session broker, Windows host pool, remote client launcher, touch-input bridge or working mobile gameplay build in the repository yet.
