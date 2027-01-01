# NEXUS RP — Feature Catalogue

**Status key:** “Live service” means a Cloudflare API or city-room service exists. The client connection path is now implemented and CI-verified, but two-device testing remains pending. “Local prototype” means the feature still uses demo data rather than authoritative online records.

## 3D prototype — local
- Original procedural city block, roads, buildings, park and service markers.
- Third-person movement with Rapier physics.
- Touch joystick, drag-to-look and action controls; PC keyboard and pointer controls.
- Local browser profile, level, XP and virtual-dollar balance.
- 21-entry civilian career catalogue and sample shifts.
- Eight home listings and ten business directory entries.
- Six-vehicle catalogue with local-demo purchase records; no online vehicle ownership or 3D driving.
- Six community circles, organisation and event previews.
- City map/transport preview, adaptive render scale and performance overlay.

## Cloudflare service — deployed and source-tracked
- Username registration and sign-in with signed bearer sessions.
- Character creation and server-backed character/profile data.
- Civilian job catalogue, active-shift tracking and server-validated shift rewards.
- Faction/organisation directory, applications and level requirements.
- Organisation work sessions and reward ledger.
- Family directory, creation/application/membership flows.
- Leaderboard and protected staff endpoints for account/family administration and audited balance adjustments.
- Realtime WebSocket city room with authenticated sessions, presence snapshots, rate-limited chat and bounded movement updates.
- 3D client connection module: validates the signed-in character, connects through the Android secure-token bridge, sends position updates, displays online state and renders remote-player avatars from snapshots (CI verified; device-to-device test pending).

## Android launcher — code and build
- NEXUS launcher UI and game WebView.
- Account screen connected to the Cloudflare API.
- Character creation and profile display.
- Secure token storage.
- Background city-pack download, resume/progress, checksum verification and install.
- APK updater and GitHub Actions Android build/release workflow.

## Still needed before a full online roleplay launch
- Verify the 3D game session on real Android devices with two separate accounts and characters.
- Add in-game chat controls with mute, block, reporting, filtering and moderation workflows before enabling public chat.
- Smooth remote-player interpolation, reconnect recovery and character-state persistence under variable mobile networks.
- Move the local careers, wallets, homes, vehicles and organisations UI onto authoritative API data.
- Build out authored world regions, interiors, traffic, pedestrians and licensed vehicle/character assets.
- Add account recovery, contact verification if required, deletion/data export, reporting, player support and full moderation workflow.
- Add production observability, database backup/restore drills, reconnect tests, device compatibility testing and server load tests.

## Not in the NEXUS design
The project focuses on civilian and community-life roleplay, not violent gameplay or gambling mechanics.

## Capacity statement
The Cloudflare Worker has a default configured online cap of 200 sessions, but this is only an admission limit. It is not measured throughput. No 200- or 500-concurrent-player capacity is verified.
