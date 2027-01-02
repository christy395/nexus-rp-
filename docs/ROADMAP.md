# NEXUS RP roadmap

## Phase 1 — Original NEXUS 3D client

- [x] Establish an original TypeScript, Three.js, Rapier and Vite client.
- [x] Replace the earlier adapted helper utilities with original NEXUS implementations.
- [x] Create the first original NEXUS city block and service markers.
- [x] Add third-person movement, Rapier physics and PC controls.
- [x] Add an Android touch joystick, camera drag and touch actions.
- [x] Add local demo profile, starter careers, home/business previews and progression.
- [x] Add F3 performance overlay and adaptive render resolution.
- [x] Pass the dedicated game-client CI build and type-check.
- [x] Bundle the original 3D client inside the Flutter Android APK through local WebView assets.
- [ ] Test the same build on low-, mid- and high-tier Android devices and a desktop browser.
- [ ] Fix all high-priority crashes, layout problems and movement bugs from device testing.

## GTA-RP roleplay-system port

- [x] Inspect and pin the GTA-RP roleplay reference revision.
- [x] Map its character, job, faction, housing, vehicle, inventory and communication systems to NEXUS domains.
- [ ] Port multi-character lifecycle and server-authoritative ownership into the NEXUS API.
- [ ] Port job lifecycle, eligibility, disconnect cleanup and idempotent reward-ledger rules.
- [ ] Port faction/organisation membership, ranks, permissions and audit trails.
- [ ] Implement persistent housing, vehicle garages and personal inventory through D1-backed APIs.
- [ ] Add moderated phone/chat and typed API event routing.
- [ ] Verify each port with schema migrations, authorization tests and two-device integration tests.

## Phase 2 — Complete the single-player city-life loop

- [ ] Build a character creator and saved local character profiles.
- [ ] Add complete career tasks with route markers and verifiable objectives.
- [ ] Implement an original vehicle model and safe city driving/parking prototype.
- [ ] Add property interiors, rental contracts and home furnishing.
- [ ] Add shop interiors, business profiles and employee/stock prototypes.
- [ ] Add NPC residents, pedestrian routing and city traffic.
- [ ] Add improved map, minimap, navigation and day/night settings.
- [ ] Add accessible settings and device graphics profiles.

## Phase 3 — Shared online world

- [ ] Design authentication, account recovery and character ownership.
- [ ] Choose an authoritative real-time server and persistence store.
- [ ] Connect secure client sessions to the NEXUS backend.
- [ ] Move balances, career progression, property and business records to server authority.
- [ ] Add reconnect, session expiry, backups, restore tests and audit logs.
- [ ] Implement multiplayer presence and moderated social features.

## Phase 4 — City services and community

- [ ] Implement civilian careers, schedules, training and career progression.
- [ ] Implement city administration, medical/wellbeing, fire/rescue and community roles.
- [ ] Implement transport, taxi, delivery, retail and hospitality.
- [ ] Implement property, vehicle ownership and player businesses.
- [ ] Implement organisation applications, ranks, permissions, schedules and leader tools.
- [ ] Implement friends, community circles, text messaging, event calendars and player support.
- [ ] Implement staff moderation, reports, blocking and appeals.

## Phase 5 — Performance, scale and release

- [ ] Profile draw calls, frame time, memory, thermal state and battery on physical devices.
- [ ] Optimise city chunks, instanced geometry, LOD and asset streaming.
- [ ] Test poor network, reconnect, background/resume and server restarts.
- [ ] Run repeatable server/database load tests.
- [ ] Complete security, privacy, moderation, accessibility and licence reviews.
- [ ] Publish player capacity only after measured tests.
- [x] Package the current 3D client into the Android APK for a local playable preview; continue evaluating a native renderer only if profiling shows a clear need.

## Release gates

The current prototype is local-only. No production account, shared multiplayer, 500-player capacity, fixed frame rate, "zero lag" or 24/7 uptime claim is verified.
