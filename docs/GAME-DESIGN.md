# NEXUS RP — Game Design Specification

**Status:** Active original-game design v1.1  
**Platforms:** Android and PC  
**3D foundation:** Original NEXUS TypeScript + Three.js + Rapier + Vite client  
**Roleplay-system reference:** [sjlehtonen/GTA-RP](https://github.com/sjlehtonen/GTA-RP), adapted into NEXUS's own API  
**Implementation status:** First local city-life prototype; online game services remain under development

## 1. Product vision

NEXUS RP is an original persistent city-life roleplay world. Players create a character, explore a city, choose careers, use transport, find a home, visit businesses, meet other residents, join community groups and participate in city events.

Grand RP is a broad roleplay-genre reference only. NEXUS will use its own code, city, characters, identity, text, UI and assets.

## 2. Design pillars

1. **A living city:** distinct neighbourhoods, public places, housing, shops, transport and community spaces.
2. **Player progression:** profiles, levels, skills, careers, reputation and achievements.
3. **Shared world:** Android and PC users are intended to share accounts, characters and world state.
4. **Mobile-first controls:** touch movement, camera gestures, large targets and adaptive graphics.
5. **Fair economy:** server-validated virtual dollars, transparent rewards and receipts.
6. **Community:** social tools, public services, groups, events, support and moderation.
7. **Original content:** distinctive NEXUS city design, characters, buildings, names, sound and UI.

## 3. Current playable prototype

The `game-client/` folder currently contains:

- Procedural original city blocks, roads, low-poly buildings, a public square, park trees and service markers.
- Third-person movement using Rapier physics.
- Android touch joystick and drag-to-look controls.
- PC keyboard and pointer controls.
- Local browser profile with levels, experience and virtual dollars.
- Civilian career selection and sample shift rewards.
- Eight home/property listings and ten business directory entries.
- Six-vehicle catalogue with local-demo purchase records (no 3D driving yet).
- Six community circles with local-demo membership selection.
- Map, transport, organisation and seven event previews.
- An F3 performance overlay and adaptive render resolution.

This is an early local prototype. It is not yet a full online roleplay game. Profile data is local to one browser and cannot be shared across devices.

## 4. Feature roadmap

### Characters and progression
- Account registration, login, recovery and character selection.
- Character creator with original appearance/clothing options.
- Player profile, levels, skills, achievements and reputation.
- Tutorial, map orientation, onboarding and roleplay rules.
- Inventory and saved character preferences.

### Careers and public services
- Civilian jobs: courier, retail, hospitality, groundskeeping, logistics and service work.
- Public service roles: city administration, medical/wellbeing, fire/rescue and community safety.
- Education, campus clubs, news and recreation.
- Career applications, eligibility, schedules, training, ranks and audited pay records.

### Homes and businesses
- Property listings, home rentals, ownership records and furnishings.
- Shops, restaurants, markets and player-run businesses.
- Business profiles, employee rosters, stock, customer orders and receipts.
- Server-validated virtual-dollar transactions.

### Transport and city
- Vehicle ownership, dealerships, garages, maintenance and customisation.
- Taxi, bus and public transport routes.
- City map, navigation, service locations, traffic signals and parking.
- Districts, interiors, landmarks, events, weather and day/night cycle.

### Community and social systems
- Friends, groups, family-style community circles and invitations.
- Text chat, notices, contacts and event calendar.
- Community organisations, public activities, campus and cultural clubs.
- Reporting, blocking, moderation queues, privacy controls and player support.

### Operations and administration
- Staff roles separate from in-game organisation ranks.
- Restricted admin dashboard, audit history and moderation tools.
- Backups, health monitoring, incident handling and patch notes.
- Server-side account, economy and permission validation.

## 5. Mobile and PC experience

Android uses the responsive browser client during the prototype stage. PC uses a modern browser with WebGL. Both are intended to connect to the same online world once authentication and networking are implemented.

A native Android gameplay app may be added after the web prototype has passed device tests. The current Flutter app is a companion/launcher, not the 3D client.

## 6. Economy and progression

Use a virtual-dollar ledger with server-generated receipts. Balance career rewards, property rents, business income and vehicle costs using test data. Do not add real-money stakes or gambling-style mechanics. Rewards should be fair and should not depend on excessive playtime.

## 7. Graphics and performance

The target is a detailed and readable city that remains responsive on supported Android phones and PCs. The prototype uses instanced geometry, simple materials, fixed-step physics, distance fog, no real-time shadows by default and adaptive render resolution.

Measure startup time, frame-time percentiles, draw calls, memory, battery, thermals, touch-to-action latency, network latency and reconnect success. Use Low / Balanced / High quality profiles only after physical-device tests. "No lag" is not a measurable or guaranteed promise.

## 8. Privacy, moderation and safety

Minimise personal data, protect accounts, keep public chat moderated and provide clear reporting, blocking, recovery, data export and account deletion. Community spaces must have clear conduct rules.

## 9. Release gates

No public online launch or player-capacity claim until authentication, persistent server state, moderation, backups, privacy, security, accessibility, licence review and real-device/network tests pass.
