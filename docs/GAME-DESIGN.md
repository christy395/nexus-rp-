# NEXUS RP — Full Game Design Specification

**Document status:** Product and technical specification v0.1  
**Project:** NEXUS RP  
**Design direction:** Persistent multiplayer roleplay / life simulation  
**Target editions:** PC (GTA V + FiveM + Qbox) and a separate native Android/iOS game  
**Important:** This document describes the intended game. It does not claim that every listed feature is already implemented.

---

## 1. Product vision

NEXUS RP is a persistent multiplayer roleplay world where players create characters, choose careers, join organisations, build businesses, own homes and vehicles, take part in community stories and develop a reputation over time.

The experience should feel like a living city rather than a collection of disconnected missions. Players should have meaningful choices whether they want to work in public services, run a business, explore civilian careers, socialise, or participate in fictional organisation storylines.

The design is inspired by the broad open-world roleplay genre. NEXUS must have its own identity, rules, UI, progression, community culture and original mobile-game assets. It must not copy another server's branding, code, maps, paid resources or proprietary art.

### Design pillars

1. **Roleplay first:** systems encourage believable characters, fair interactions and collaborative stories.
2. **Persistent world:** important character, property, vehicle and organisation data is saved reliably.
3. **Choice and progression:** players can change careers, develop skills and build a personal story.
4. **Fair community:** strong moderation, understandable rules and no pay-to-win progression.
5. **Accessible performance:** the mobile client selects safe graphics settings based on tested device capability.
6. **One NEXUS identity:** shared account and community services across editions, while keeping each game client technically separate.

---

## 2. Platform and edition model

NEXUS RP has two game editions and a companion app.

### A. PC edition — GTA V + FiveM + FXServer + Qbox

- GTA V is the PC game and supplies the base world, rendering, vehicles and characters.
- FiveM is the PC multiplayer platform.
- FXServer is the dedicated server runtime.
- txAdmin is used to deploy and manage the server.
- Qbox is the roleplay framework that supplies player/character data and framework systems.
- NEXUS custom resources add the project's own organisations, rules, UI and gameplay.

PC players need a compatible Windows PC, the required GTA V PC edition and the FiveM client. The FXServer host can run on supported server operating systems, but that does not make the player client a phone app.

### B. Native mobile edition — original Android/iOS game

- A separate 3D mobile client must be built.
- It does not run FiveM or Qbox inside the APK/IPA.
- It needs its own game engine, map, characters, vehicles, controls, rendering, audio, UI and networking.
- It connects to NEXUS backend APIs for accounts, character profiles, organisation information and approved shared services.
- The mobile edition must use original or properly licensed assets. Do not bundle GTA V files, Rockstar models, textures, audio or map data.

The existing NEXUS Android game's engine and source should be audited before choosing whether to continue it or build a new mobile client. Do not assume Unreal Engine 5 or another engine without confirming the existing project.

### C. Companion app — Flutter

The Flutter app is a companion/launcher-style app for account and community features. It is not the 3D game and cannot launch a FiveM PC session on a phone.

Planned companion features:
- NEXUS account sign-in and account settings
- Server status and maintenance notices
- Organisation directory and recruitment information
- Character overview when the API supports it
- Announcements, support and player reports
- Device preferences for the future mobile game
- Download/update information for the native mobile app, once a signed release pipeline exists

### Cross-platform policy

At the start, PC and mobile are **separate live game environments**. They can share NEXUS account identity, friends/community features, announcements and selected profile information through the backend. They do not share one real-time FiveM game session, and PC players cannot join the mobile game world as the same rendered session.

Do not automatically share cash, property or competitive progression between editions. First establish a fair economy and compatible data model. Cross-edition shared progression must be explicitly designed and tested.

---

## 3. World and setting

### PC world

The PC edition uses the world supplied by the player's licensed GTA V installation and the FiveM server. NEXUS roleplay rules, server identity and custom gameplay are layered on top through resources and configuration.

### Mobile world

The mobile edition should use an original fictional setting provisionally called **Nexus City**. The city is designed for mobile performance and readable navigation, not as a copy of another game's map.

Proposed districts:
- **Central District:** civic buildings, offices, public transport and main services.
- **Residential District:** apartments, neighbourhood services and community spaces.
- **Commercial District:** shops, restaurants, dealerships and offices.
- **Industrial District:** warehouses, workshops, delivery depots and logistics.
- **Coastal / recreation district:** parks, waterfront, sports and social activities.
- **Outer district:** smaller settlements, countryside roads and low-density activities.

District names and map layout are proposals and can change during world design. Each district needs landmarks, navigation points, safe spawn locations, accessible roads and performance budgets.

### World activity

The city should feel active through:
- Scheduled public events and community activities
- NPC traffic and pedestrians tuned to device/server capacity
- Public service dispatch and service requests
- Business opening hours and player-run activity
- Dynamic weather and day/night settings where performance permits
- Server announcements and seasonal visual events

---

## 4. Core player journey

1. Install the correct edition and accept the applicable privacy, platform and community rules.
2. Create or sign into a NEXUS account.
3. Choose the PC or mobile edition.
4. Create a character and complete a short tutorial.
5. Learn movement, interaction, map navigation, communication and roleplay etiquette.
6. Choose a starting path: civilian, public service application, business employment or another approved roleplay route.
7. Earn in-game currency through supported activities and services.
8. Build reputation, skills and relationships.
9. Apply to organisations, start a business or take part in public events.
10. Develop a long-term story through homes, vehicles, work, community and character progression.

The tutorial should teach the rules and systems without forcing every player into one career. Provide a safe starter area and clear help prompts.

---

## 5. Character system

### Character creation

Planned character fields:
- Character first and last name
- Date of birth for roleplay identity only
- Appearance and clothing presets
- Voice / text preference where supported
- Short optional backstory
- Starting location
- Character slot and active-character selection

The actual account's legal identity should not be exposed to other players. Character profile details are roleplay data and should be moderated for abuse or impersonation.

### Character progression

- Persistent character ID
- Reputation and community history
- Career and skill progression
- Organisation membership and rank
- Owned assets (where implemented)
- Saved appearance and clothing
- Character status and approved sanctions

Progression should reward regular play without requiring unhealthy playtime. Avoid systems that pressure players to remain online for long sessions.

### Character lifecycle

Players may create, switch or request deletion of characters according to published rules. Character deletion should have confirmation, audit logging and appropriate data-retention handling.

---

## 6. Organisations and careers

The current NEXUS RP project catalogue contains **17 planned organisations**. They are part of the current game design and repository configuration. They are not all playable in a live server yet: Qbox still needs to be installed, supplemental jobs and gangs merged, compatible resources configured and the result tested.

### Government
- **NEXUS Government:** city administration, public offices, permits and announcements.
- **Department of Justice (DOJ):** legal representation, hearings and court roleplay.

### Public services
- **Los Santos Police Department (LSPD):** public safety, patrol roleplay, dispatch and department administration.
- **Emergency Medical Services (EMS):** medical response, hospital and character-recovery game systems.
- **Federal Investigation Bureau (FIB):** separate public-service department with recruitment, grades and case administration.
- **NEXUS Defence Service:** structured public-service roleplay, training and roster.

### Legal businesses
- **Mechanic Service:** repair appointments and workshop roles.
- **Taxi Service:** passenger transport and dispatch.
- **NEXUS News Network:** journalism, interviews and city notices.
- **Real Estate Agency:** property listings and viewing roleplay.
- **Vehicle Dealership:** showroom and sales roleplay.
- **NEXUS City Bank:** bank staff and audited business-account roleplay.
- **NEXUS Restaurants:** restaurant shifts and business operations.

### Fictional crews
- **NEXUS Family:** fictional group identity, roster and ranks.
- **NEXUS Street Crew:** fictional group identity, roster and ranks.
- **NEXUS Racing Club:** driver grades and community race events.

### Civilian
- **Civilian:** independent citizen, job-seeking and free-roam roleplay.

### Organisation system planned for each group

- Public organisation information and a consistent directory entry.
- Configurable recruitment / application process.
- Roster and member status.
- Rank ladder with server-side permission checks.
- Leader and deputy roles, separated from technical server administration.
- Announcements and organisation conduct rules.
- Duty / active status where relevant.
- Audited organisation funds and approved business storage where supported.
- Staff review, transfer, leave and removal workflows.

Suggested generic rank ladder for custom roles: Trainee → Member → Senior → Deputy Leader → Leader. Public-service departments can use their own approved rank titles. A roleplay leader never receives technical admin permissions automatically.

See [the full organisation catalogue](ORGANISATIONS.md) and [Qbox integration guide](ORGANISATION-INTEGRATION.md).
---

## 7. Jobs and activities

### Public service roleplay

**Police service**
- Public safety patrol roleplay
- Dispatch and service requests
- Traffic and incident reporting
- Evidence and case record management at a game-system level
- Detention and legal handoff systems following server rules
- Training, ranks and shift management

**EMS**
- Emergency call intake
- Dispatch and response
- Character treatment and recovery game states
- Hospital check-in and discharge
- Medical staff roster, duty and training

**Government / DOJ**
- Public service administration
- Licensing and permits
- Hearings and case schedules
- Legal representation and court roleplay
- Public announcements and policy events

### Civilian work

- Taxi and passenger transport
- Delivery routes
- Mechanic appointments and vehicle service
- News reporting and interviews
- Restaurant and hospitality shifts
- Real estate viewing and property management
- Dealership sales and vehicle handover
- Construction and maintenance tasks
- Player-run businesses

Each activity should have a clear start, objective, completion state, fair reward and anti-abuse checks.

### Social activities

- Community meetups
- Sports and timed races
- Photography and city exploration
- Public festivals
- Music and performance spaces
- Player-created businesses and community groups

---

## 8. Economy and banking

The economy should be understandable, stable and resistant to inflation.

### Currency model

- Cash carried by the character
- Bank balance
- Organisation/business accounts
- Transaction history and receipts
- Optional separate edition currencies during early development

### Sources of income

- Configured job wages
- Completed delivery and service work
- Legitimate business revenue
- Approved organisation budgets
- Community event rewards

### Money sinks

- Vehicle purchase, rental and maintenance
- Property rent and approved purchase costs
- Business operating costs
- Service fees and licences
- Cosmetic customisation
- Optional city fees, if the economy design needs them

### Economy safeguards

- All important transactions are server-authoritative.
- Record who/what initiated high-value transactions.
- Use rate limits and duplicate-transaction protections.
- Provide staff audit tools with privacy controls.
- Balance wages, prices and money sinks through test data.
- No real-money betting or gambling mechanics.
- No paid advantages that bypass roleplay progression.

---

## 9. Vehicles and transport

Planned systems:
- Vehicle dealerships and approved catalogues
- Owned vehicle records
- Garages and vehicle retrieval
- Rental and job vehicles
- Vehicle keys and shared access
- Fuel or energy system if appropriate to the chosen design
- Repair, maintenance and service appointments
- Visual customisation using properly licensed assets
- Impound and recovery workflows
- Vehicle insurance / registration as optional roleplay mechanics

Vehicles must be balanced by class, availability and server economy. Vehicle models, logos, brands and sounds must respect applicable third-party rights.

---

## 10. Property and businesses

Planned property categories:
- Starter apartments
- Player apartments and houses
- Shared organisation facilities
- Business premises
- Garages and storage

Property features:
- Rental or purchase records
- Access permissions and guest lists
- Interior entry and exit
- Storage with server-side limits
- Business ownership and employee roster
- Business opening status and basic sales records
- Rent, maintenance and transfer rules

Property systems must not allow duplication exploits or unaudited transfers.

---

## 11. Inventory, items and interaction

The PC Qbox stack uses ox_inventory and related resources. NEXUS should configure items around roleplay needs: documents, keys, clothing, food, service tools, business stock and other approved objects.

The mobile game requires its own inventory UI and server API. Item ownership, transfers, crafting and consumption must be validated by the server. No real-world hazardous instructions should be embedded in fictional item descriptions or missions.

Interaction should be consistent:
- Context actions near objects and NPCs
- Clear touch targets on mobile
- Keyboard/controller bindings on PC where supported
- Accessibility options for text size, contrast and input
- Confirmation for irreversible actions

---

## 12. User interface

### Shared visual identity

- NEXUS RP brand, original logo and iconography
- Dark interface with restrained neon accents
- Clear typography and readable contrast
- Consistent icons and terminology
- Localised text support from the start

### In-game HUD

- Character status indicators relevant to the game
- Location and navigation
- Current activity / job state
- Notifications and interaction prompts
- Voice/text communication state where supported
- Settings and help access

Do not overcrowd small phone screens. HUD elements must be adjustable and respect notches, safe areas and different aspect ratios.

### In-game phone

A future fictional in-game phone may include:
- Contacts and calls
- Messages
- City services
- Job/organisation pages
- Navigation
- Banking information
- Announcements

Player communication needs block, mute, report and moderation tools. Do not expose real phone numbers or personal account data.

---

## 13. Multiplayer, networking and persistence

### Server authority

The server must be the source of truth for:
- Money and transactions
- Character ownership
- Inventory and item transfers
- Job and gang membership
- Ranks and access permissions
- Vehicle ownership and storage
- Property ownership and access
- Progression and rewards

Never trust a client to grant itself cash, items, ranks, vehicles or admin access.

### Persistence

Planned records:
- NEXUS account and platform identities
- Characters and appearance
- Session history and platform
- Jobs, gangs and organisation ranks
- Cash and bank balances
- Transaction ledger
- Inventory and owned assets
- Vehicle and property records
- Reports, moderation actions and audit events
- App/device settings where the player consents

Use database migrations, backups, restore drills and retention policies. Production data must not be stored in Git.

### Cross-edition integration

Use separate PC and mobile adapters behind a shared API. Do not assume Qbox database tables are a universal NEXUS data model. Map needed profile information through stable NEXUS IDs and explicit adapters. Keep platform-specific game state separate when the rules differ.

---

## 14. Companion app and account services

The Flutter app prototype in this repository is the starting point, not a finished launcher.

Planned screens:
- Welcome / sign-in / registration
- Account profile and security
- PC/mobile edition information
- Character overview
- Organisation directory and applications
- Server status and maintenance
- Announcements and support
- Patch notes and signed update metadata
- Mobile game graphics preferences
- Privacy controls, blocked users and report status

Security requirements:
- Passwords must be securely hashed on the server (never stored in plaintext).
- Use short-lived access sessions and revocable refresh sessions.
- Protect sensitive account changes with re-authentication.
- Rate-limit login and recovery endpoints.
- Do not put server keys, database passwords or API secrets in the app.
- Verify signed mobile updates before installation where supported.

---

## 15. Mobile graphics and device compatibility

The goal is to support a defined range of Android and iOS devices, not to promise compatibility with literally every phone. The final supported OS versions and minimum hardware are release decisions based on tests.

### Graphics settings

- Auto / Low / Balanced / High
- Resolution or render scale
- Texture quality
- Shadow quality
- Effects quality
- View distance / level of detail
- Frame-rate target
- Battery-saver option
- HUD scaling and accessibility preferences

### Runtime detection

The actual 3D game client should detect:
- GPU vendor and model
- Supported graphics API and feature level
- Driver version where available
- Device memory and runtime memory pressure
- Screen resolution and refresh rate
- Thermal state / sustained performance capability
- OS version and platform capabilities

### Profile strategy

- Unknown / low-capability device: start on a conservative safe profile.
- Mainstream device: choose a balanced profile using tested capability data.
- High-capability device: enable higher-quality options only after support checks.
- During play: lower expensive effects or render scale if thermal or memory pressure rises.
- Always allow a player to return to Auto.

The Flutter app's current graphics selector is only a UI prototype. Actual GPU detection, rendering changes and benchmarking must be implemented inside the native game client.

### Performance test requirements

Test low-, mid- and high-tier devices across supported GPU families. Capture startup success, scene frame pacing, 1% low frame rate, memory, heat, battery impact, load times, crashes, touch latency and network stability. Use the [device test matrix](DEVICE-TEST-MATRIX.md).

---

## 16. Audio, language and accessibility

Planned audio:
- Original ambient city sound
- Interface feedback
- Licensed or original music only
- Voice chat only if supported by the client/platform and accompanied by clear moderation controls

Planned accessibility:
- Remappable PC controls where supported
- Adjustable mobile touch layout
- Subtitle and notification controls
- Text scaling and contrast options
- Reduced motion option
- Colour-independent status cues
- Localisation-ready strings

Do not use unlicensed songs, voice recordings, trademarks or sound effects.

---

## 17. Moderation, safety and staff operations

### Community rules

- Respectful roleplay and no targeted harassment
- No real personal information sharing
- No impersonation, scams or cheating
- No exploit abuse or client tampering
- Clear rules for organisation conduct and roleplay boundaries
- Age-appropriate community standards

### Player controls

- Report a player or incident
- Block / mute
- Leave a session or organisation
- View published moderation decisions where appropriate
- Appeal a moderation action through a documented process

### Staff hierarchy

- Owner
- Co-owner
- Head Administrator
- Administrator
- Moderator
- Support staff

Organisation leaders are separate from server staff and cannot grant themselves technical privileges.

### Staff tooling

- Player lookup with permission controls
- Report queue and case notes
- Moderation history
- Organisation review tools
- Server health and restart notices
- Economy and transaction audit views
- Staff action audit log

Every staff action that affects a player, money or access must be logged and reviewable by authorised staff.

---

## 18. Monetisation principles

If monetisation is later introduced:
- Prefer optional visual customisation and community-supporter cosmetics.
- Do not sell power, exclusive competitive advantages or instant high ranks.
- Do not use gambling-style purchases, random paid rewards or betting.
- Publish prices and renewal terms clearly.
- Keep gameplay usable without purchases.
- Follow applicable app-store and platform rules.

Monetisation is not part of the current prototype.

---

## 19. Security, privacy and reliability

Release requirements:
- Secure account authentication and session revocation
- Server-side permission checks
- Input validation and rate limiting
- Audit logs for important actions
- Encrypted transport for API traffic
- Secret management outside Git
- Regular database backups and tested restoration
- Crash and performance monitoring with privacy controls
- Clear privacy notice, terms and retention policy
- Data export/deletion process where applicable
- Incident response and moderation escalation procedure

Do not collect device data that is not necessary for compatibility or service security. Explain diagnostic collection to players.

---

## 20. Qbox / FiveM implementation map

Qbox is the **PC roleplay framework**, not the complete NEXUS game. Its documentation describes player/character data, jobs, gangs and framework integrations. The maintained resource ecosystem has equivalents for selected systems such as police, ambulance, taxi and other jobs, but each resource still needs configuration, compatibility checks and testing.

| NEXUS feature | PC implementation plan | Status in this repository |
|---|---|---|
| Character selection / profiles | Qbox core + NEXUS adapter | Not connected |
| Player data / persistence | Qbox + MariaDB | Not deployed |
| Inventory | ox_inventory stack | Not configured |
| Police | Compatible Qbox resource + NEXUS configuration | Planned |
| EMS | Compatible Qbox medical resources + NEXUS configuration | Planned |
| Taxi / transport jobs | Qbox resources or custom resources | Planned |
| Government / FIB / Defence Service / Bank / Restaurants | Supplemental Qbox jobs merge snippet | Config supplied; not merged into a live server |
| Existing legal jobs (Police, EMS, Mechanic, Taxi, News, Real Estate, Dealership, Lawyer, Judge) | Map to Qbox default job keys and configure in place | Mapped in NEXUS catalogue; live configuration pending |
| Fictional crews | Supplemental Qbox gang merge snippet plus reviewed resources | Config supplied; not merged into a live server |
| Vehicles / garages | Qbox-compatible resources and permitted assets | Not configured |
| Housing / businesses | Selected compatible resources or custom systems | Not configured |
| NEXUS organisation directory | Custom `nexus_organisations` resource | Starter created |
| Shared NEXUS account | NEXUS API and platform adapters | Not implemented |

Qbox setup currently requires MariaDB 10.9.0 or newer according to its installation guide; the guide recommends MariaDB 12.3 LTS for new installs. Install Qbox through the maintained txAdmin recipe and test a clean baseline before adding custom resources.

---

## 21. Current repository implementation vs planned game

### Implemented starter files

- Project README and architecture notes
- Qbox/FiveM deployment instructions
- Example FXServer configuration
- NEXUS organisation directory resource with 17 mapped entries and category lookup exports
- Supplemental Qbox job and gang merge snippets for the new NEXUS roles
- Read-only Node.js API with health and organisation endpoints
- Flutter companion-app UI prototype
- Mobile graphics profile and device test specifications

### Not implemented yet

- Live Qbox deployment or working public game server
- Qbox job/gang snippets merged into a deployed server and validated
- Database and persistent NEXUS account system
- Login, character saving and cross-edition identity
- Complete PC gameplay content and custom UI
- Native mobile 3D game client
- Mobile map, characters, vehicles and world assets
- Runtime GPU detection and real adaptive rendering
- Live app-to-backend integration
- Signed update delivery, production monitoring and moderation console

Treat every item above as a task until it has code, tests and a verified deployment.

---

## 22. Development phases and acceptance criteria

### Phase 1 — Product and technical foundations
- Confirm the existing Android game's engine and code ownership.
- Confirm PC and mobile feature parity boundaries.
- Finalise the original mobile world, visual direction and minimum device target.
- Agree privacy, moderation and monetisation principles.

**Acceptance:** approved architecture, feature list, art direction and platform support policy.

### Phase 2 — PC Qbox baseline
- Provision an appropriately sized dedicated host.
- Install FXServer, txAdmin and MariaDB.
- Deploy the maintained Qbox recipe.
- Confirm player join, character create, save, reconnect and inventory basics on a private server.
- Add the NEXUS organisation resource and verify it loads.

**Acceptance:** clean server startup, no blocking errors, test character persistence and verified backups.

### Phase 3 — Shared NEXUS backend
- Design NEXUS account IDs and database schema.
- Implement secure authentication and sessions.
- Implement character and organisation APIs.
- Add PC adapter and audit logging.
- Add monitoring, rate limits and backups.

**Acceptance:** automated tests for auth, access control, persistence and recovery.

### Phase 4 — PC roleplay systems
- Configure public services and legal jobs.
- Implement organisation ranks, recruitment and staff permissions.
- Add vehicles, property, businesses, UI and city activities.
- Balance the economy.
- Run moderation and performance tests.

**Acceptance:** complete test journeys for civilian, public service and business characters.

### Phase 5 — Mobile 3D client
- Decide whether to continue the existing Android game or build a new renderer/client.
- Create an original mobile city and asset pipeline.
- Implement character, movement, vehicle, interaction and roleplay systems.
- Connect to shared NEXUS APIs.
- Implement adaptive graphics profiles and touch controls.

**Acceptance:** stable gameplay on a defined set of supported low-, mid- and high-tier devices, plus iOS devices if iOS is in scope.

### Phase 6 — Companion app
- Connect sign-in, character view, organisation directory, notices and support.
- Add signed update metadata and safe update flow.
- Test Android and iOS packaging.

**Acceptance:** app screens work against staging APIs; security and privacy tests pass.

### Phase 7 — Closed testing and launch
- Invite a small test group.
- Gather crash, performance and usability reports.
- Fix critical gameplay and security issues.
- Publish community rules and support process.
- Launch gradually and monitor service health.

**Acceptance:** release checklist complete; no known critical security, data-loss or crash blockers.

---

## 23. Key decisions still open

These decisions must be made before claiming the design is final:
1. Continue the existing NEXUS Android game code or start a new mobile client?
2. What engine is the existing Android client built with?
3. What exact minimum Android version, iOS version and device tier should be supported?
4. Which PC and mobile features must be shared, and which remain edition-specific?
5. What is the final mobile city setting, map size and art style?
6. What player capacity should the first PC server target? The hosting plan must be based on testing, not a guessed player count.
7. Which Qbox-compatible resources and custom scripts are approved after licence and security review?

---

## 24. Official technical references

- [Qbox documentation](https://docs.qbox.re/)
- [Qbox installation guide](https://docs.qbox.re/installation)
- [Qbox player data](https://docs.qbox.re/resources/qbx_core/types/player)
- [Qbox resource equivalents](https://docs.qbox.re/migrating/resources)
- [FiveM platform support FAQ](https://support.cfx.re/hc/en-us/articles/8016397932444-FiveM-Client-and-Server-Platform-Support-FAQ)
- [FiveM client installation](https://docs.fivem.net/docs/getting-started/installing-fivem/)
- [FiveM server setup](https://docs.fivem.net/docs/getting-started/setup-fivem-server/)

This specification should be updated whenever a design decision is confirmed or a feature moves from planned to implemented and tested.
