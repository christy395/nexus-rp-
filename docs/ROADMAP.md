# NEXUS RP roadmap

## Foundation — selected

- [x] Select Allworld as the active playable-game foundation.
- [x] Pin the upstream Allworld source revision and document its AGPL licence.
- [x] Add a safe source-fetch script that does not overwrite an existing checkout.
- [x] Mark the old FiveM/Qbox/remote-play plan as legacy.
- [ ] Fetch the pinned source on a development computer.
- [ ] Run the upstream local game and complete its documented checks.
- [ ] Verify the Android browser experience and touch controls on real devices.

## NEXUS branding and game experience

- [ ] Apply NEXUS title, logo, colour system and community links while preserving upstream notices.
- [ ] Design a NEXUS welcome/onboarding flow that works on phone and desktop.
- [ ] Create original NEXUS city content and venue scenes.
- [ ] Tune mobile layout, safe areas, touch targets and landscape/portrait behavior.
- [ ] Add accessibility settings, reduced motion and clear connection/reconnect states.

## Accounts and shared services

- [ ] Review the existing NEXUS portal/API and the Allworld account model together.
- [ ] Choose one canonical identity and character ownership model.
- [ ] Build a server-verified identity adapter with short-lived tokens.
- [ ] Implement account linking, logout, recovery, export, deletion and session revocation.
- [ ] Add audit logs, backups, rate limits and moderation review.
- [ ] Do not duplicate authoritative cash, inventory or progression across services.

## NEXUS careers and organisations

- [ ] Start with civilian jobs, transport, delivery, vehicle maintenance and hospitality.
- [ ] Add civic administration and community council roles.
- [ ] Add medical, wellbeing, fire and rescue public-service careers.
- [ ] Add education, campus clubs, news, housing and property services.
- [ ] Add organisation rosters, recruitment, ranks, permissions and leader tools.
- [ ] Add server-side work shifts, pay, skill progression and audit receipts.
- [ ] Balance the economy with simulation tests before enabling salaries or expensive properties.

## Android performance and PC support

- [ ] Measure loading, draw calls, frame time, memory, input latency and battery use.
- [ ] Establish Low / Balanced / High quality profiles based on actual device tests.
- [ ] Lazy-load cities, venues, models and optional features.
- [ ] Test reconnect, background/resume and poor-network behavior.
- [ ] Verify the same account and life can be reached from Android and PC after identity linking.
- [ ] Decide later whether a native Android wrapper is necessary; do not describe the current browser game as a native APK.

## Multiplayer and launch readiness

- [ ] Choose and document the production host for the Allworld game server.
- [ ] Test persistence, backups, restart recovery and moderation operations.
- [ ] Run repeatable load tests and publish only measured player capacity.
- [ ] Review the upstream storage and moderation limitations before opening a public server.
- [ ] Review AGPL source-offer obligations and all third-party notices before deploying a modified network service.
- [ ] Run privacy, security, accessibility, gameplay and device testing before release.

## Release gates

No public launch or capacity promise until authentication, persistence, moderation, backups, privacy, licence notices, stability and real-device/network testing are complete. The previous 500-player ambition remains a target for investigation, not a tested capacity.
