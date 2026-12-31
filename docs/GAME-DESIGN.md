# NEXUS RP — Game Design Specification

**Status:** Active design v0.2  
**Game foundation:** Allworld open-source browser-based 3D life simulation  
**Platforms:** Android mobile browser / installable web app and PC browser  
**Important:** This document describes the NEXUS direction. It does not claim planned NEXUS features are already implemented.

## 1. Product vision

NEXUS RP is a persistent city-life roleplay world. Players create a character, explore a city, build a daily routine, choose careers, earn in-game currency, meet other players, join community organisations, rent or furnish a home, travel and take part in civic events.

NEXUS is an original project. It uses the upstream Allworld game as a starting foundation, while its brand, city content, progression, economy and community systems are developed separately. Keep Allworld's copyright notices and licence intact.

## 2. Core design pillars

1. **Life simulation first:** work, homes, transport, community, education, shopping and social activities.
2. **One shared world:** Android and PC connect to the same authoritative game service and saved life.
3. **Mobile-friendly controls:** large touch targets, joystick movement, tap-to-walk, camera gestures and simple driving controls.
4. **Responsive performance:** adaptive quality and lazy loading, verified on real phones rather than promised from screenshots.
5. **Fair progression:** server-validated rewards, transparent prices and no pay-to-win shortcuts.
6. **Original identity:** NEXUS name, visual system, original city content and community rules.
7. **Safe community:** clear conduct rules, privacy controls, reporting, moderation and age-appropriate public spaces.

## 3. Platform model

### Android

The selected foundation is a browser game with mobile touch controls and installable web-app support. It is not currently a native Android gameplay APK. A native wrapper can be considered later only after browser performance, accessibility, privacy and distribution requirements are tested.

### PC

Players use a supported desktop browser with WebGL. The browser game is the same live world as Android, not a separate PC edition.

### Shared game state

The game server is authoritative for lives, money, needs, careers, homes, inventory, social actions, events and civic records. Client-side values are display-only until confirmed by the server.

## 4. World and daily life

The upstream foundation already documents:

- Walkable 3D venue scenes and a city map.
- Character creation and saved appearance.
- City travel and transport.
- Work shifts, careers, needs, missions and in-game currency.
- Shops, food, cooking, homes and furniture.
- Friends, messaging, public venue presence and multiplayer social features.
- Civic elections, campus activities, events and casual table games.

NEXUS may add an original city identity, new venues, city landmarks, original text, sounds and visual assets. Do not copy third-party game assets or branding. Record the source and licence of every imported asset.

## 5. NEXUS career and organisation design

The first NEXUS additions should fit the life-simulation style:

- City Administration and Community Council.
- Medical and Wellbeing Service.
- Fire and Rescue Service.
- Public Transport and Taxi Services.
- Vehicle Maintenance and Roadside Assistance.
- Delivery and Logistics.
- Education and Campus Clubs.
- News and Community Media.
- Housing and Property Services.
- Retail, Markets, Restaurants and Hospitality.
- Parks, Sports, Events and Cultural Clubs.
- Independent civilian careers and player-run businesses.

Organisation features should include applications, membership, ranks, schedules, training, permissions, pay records, leader tools and audit history. All permissions and payouts must be checked by the server. Planned NEXUS departments are not present in upstream Allworld until separately implemented.

## 6. Homes, property and businesses

Build on the existing home and furniture systems. NEXUS additions may include property listings, rental agreements, player-run shops, work schedules, business stock and transaction receipts. Every purchase and transfer must be server-validated and recoverable after restart.

## 7. Economy and progression

Use a transparent in-game currency and auditable server-side ledger. Balance careers using repeatable simulations before enabling salaries or costly assets. Avoid real-money stakes or gambling-style mechanics. Mission rewards, career pay, property prices and recurring expenses should be published and tested.

## 8. Graphics and performance targets

The visual goal is a polished, detailed 3D city that remains responsive on supported Android devices and desktop browsers. This is a target, not a claim that the current Allworld art already matches AAA games.

Measure:
- Initial download size and time to first playable scene.
- Median and 95th-percentile frame time.
- Memory use and battery drain.
- Touch-to-action latency.
- City and venue transition time.
- Network delay and reconnect success.

Use lazy loading, compressed assets, lower-detail models where appropriate, reduced post-processing on weaker devices, on-demand rendering and reduced-motion support. Establish Low / Balanced / High profiles from physical-device tests.

## 9. Multiplayer, privacy and moderation

Use server-authoritative actions and short-lived sessions. Add rate limits, clear reports, blocks, moderation queues, data export/deletion and backups before opening a public server. Avoid collecting unnecessary personal data. Keep public chat and voice opt-in with obvious controls.

## 10. Known limitations

Allworld is early beta. Its upstream reference identifies limitations in production authentication, moderation depth, voice networking, storage and public load testing. The NEXUS account portal/API is not yet linked to Allworld identity. No 500-player capacity or guaranteed Android frame rate has been proven.

See [Allworld integration](ALLWORLD-INTEGRATION.md), [architecture](ARCHITECTURE.md), [organisations](ORGANISATIONS.md) and [roadmap](ROADMAP.md).
