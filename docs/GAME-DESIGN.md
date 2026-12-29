# NEXUS RP — Full Game Design Specification

**Document status:** Product and technical specification v0.1  
**Project:** NEXUS RP  
**Design direction:** Persistent multiplayer roleplay / life simulation  
**Target clients:** PC (direct GTA V + FiveM) and Android/iOS (remote play into the same GTA V + FiveM session)  
**Important:** This document describes the intended game. It does not claim that every listed feature is already implemented.

---

## 1. Product vision

NEXUS RP is a persistent multiplayer roleplay world where players create characters, choose careers, join organisations, build businesses, own homes and vehicles, take part in community stories and develop a reputation over time.

The experience should feel like a living city rather than a collection of disconnected missions. Players should have meaningful choices whether they want to work in public services, run a business, explore civilian careers, socialise, or participate in fictional organisation storylines.

The design is inspired by the broad open-world roleplay genre. NEXUS must have its own identity, rules, UI, progression and community culture. Both phone and PC players use the same GTA V/FiveM world; do not create a separate mobile map or bundle GTA V/Rockstar files into the phone app. Respect third-party licences and resource terms.

### Design pillars

1. **Roleplay first:** systems encourage believable characters, fair interactions and collaborative stories.
2. **Persistent world:** important character, property, vehicle and organisation data is saved reliably.
3. **Choice and progression:** players can change careers, develop skills and build a personal story.
4. **Fair community:** strong moderation, understandable rules and no pay-to-win progression.
5. **Accessible performance:** mobile uses adaptive stream quality and responsive touch controls while preserving the same gameplay.
6. **One shared world:** PC and phone players join the same FXServer/Qbox session; the phone is a remote-play access client.

---

## 2. Platform and client model

NEXUS RP has one authoritative GTA V/FiveM roleplay world. Players can join it directly from a PC or remotely from a phone.

### A. PC client — GTA V + FiveM

- GTA V supplies the game world, characters, vehicles and rendering.
- The FiveM PC client connects to the NEXUS FXServer.
- FXServer runs Qbox and NEXUS server resources.
- txAdmin is used to deploy and manage the server.
- Qbox supplies the roleplay framework and server-side player systems.
- PC players render the game locally and may use higher graphics settings.

### B. Phone client — remote play into the same FiveM session

- The Android/iOS app is a remote-play client, not a separate 3D game.
- A remote Windows gaming PC runs the licensed GTA V PC game and official FiveM client.
- That FiveM client joins the exact same NEXUS FXServer/Qbox server used by PC players.
- The phone receives the live gameplay video/audio stream and sends touch/controller input to the remote PC.
- Mobile players see the same map, players, characters, organisations, jobs, vehicles, properties, inventory, economy, events and server rules.
- Mobile may use a lower stream resolution, bitrate and frame target, and a lower remote game graphics preset when needed. The gameplay content remains the same.

**Platform boundary:** Cfx.re documents FiveM as a PC client for GTA V. Qbox is installed into FXServer; it is not an Android/iOS runtime. Therefore the phone app does not run FiveM or Qbox locally. It controls a remote PC FiveM client connected to Qbox. See the [Cfx.re platform support FAQ](https://support.cfx.re/hc/en-us/articles/8016397932444-FiveM-Client-and-Server-Platform-Support-FAQ) and [Qbox installation guide](https://docs.qbox.re/installation).

### C. Remote gaming session

The remote Windows session must be authorised, isolated per player and powerful enough to run GTA V/FiveM. It needs a suitable GPU, CPU, memory, storage and network connection. The session broker, Windows host pool, stream transport and input bridge are not implemented yet. The existing small Linux VPS must not be considered the mobile GTA V rendering host.

### D. Companion app — Flutter

The Flutter app in this repository is a separate companion/account UI prototype. It may later handle sign-in, account settings, organisation directory, notices, support and secure mobile-play session pairing. It does not currently stream gameplay.

### Shared-world policy

PC and mobile are **not separate live game environments**. They must join the same server and see the same players in the same live session. Do not create a mobile-only city, mobile-only server, separate mobile currency or separate jobs. The phone may rearrange controls and interface overlays for touch, but it must preserve the same game features and server permissions.

Qbox/FiveM remains authoritative for live character, inventory, money, job, vehicle and property state. NEXUS identity services manage secure account mapping and mobile-session authorisation.

## 3. World and setting

### Shared GTA V world

PC and mobile players use the same GTA V map through the same FiveM server. Los Santos, surrounding areas, roads, interiors and NEXUS-added server locations are part of one world. Any approved map resource, interior, location or environment update must be available to both PC players and mobile remote-play sessions because both run the same FiveM game client and join the same server.

There is no separate Nexus City map and no mobile-only geography. Mobile display resolution and stream quality may differ, but the map layout, coordinates, server events and world state do not.

### World activity

The shared city should feel active through:
- Scheduled public events and community activities
- NPC traffic and pedestrians controlled by the shared GTA V/FiveM session
- Public service dispatch and service requests
- Business activity and player-run services
- Weather and day/night state supplied by the shared server/game world
- Server announcements and seasonal visual events



## 4. Core player journey

1. Install the correct edition and accept the applicable privacy, platform and community rules.
2. Create or sign into a NEXUS account.
3. Join directly from the PC FiveM client, or choose mobile remote play to connect through an authorised remote Windows FiveM session.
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

The mobile player uses the same Qbox/FiveM inventory and server-side item rules as PC players because the phone is streaming the same game session. Touch-friendly overlays may adapt how inventory is opened and navigated, but item ownership, transfers and use remain validated by Qbox/server resources.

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

### Shared PC/mobile game session

There is one Qbox/FiveM game session and one authoritative game-state path. PC clients connect directly; mobile clients arrive through remote Windows FiveM sessions. The NEXUS API handles account identity, secure pairing, remote-session assignment and companion features. Do not create a second mobile gameplay database or separate mobile game-state adapter. Map NEXUS accounts to the relevant Qbox player/character identifiers through a carefully secured integration.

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
- Mobile stream-quality, data-use and touch-control preferences
- Privacy controls, blocked users and report status

Security requirements:
- Passwords must be securely hashed on the server (never stored in plaintext).
- Use short-lived access sessions and revocable refresh sessions.
- Protect sensitive account changes with re-authentication.
- Rate-limit login and recovery endpoints.
- Do not put server keys, database passwords or API secrets in the app.
- Verify signed mobile updates before installation where supported.

---

## 15. Mobile stream quality and device compatibility

The mobile player sees the same GTA V/FiveM session as PC players. The game renders on a remote Windows gaming PC; the phone receives and decodes its video/audio stream. The goal is to support a defined range of Android/iOS devices and network conditions, not to promise compatibility with literally every phone.

### Stream settings

- Auto / Low / Balanced / High stream profile
- Stream resolution
- Bitrate or data-use preference
- Frame-rate target
- Battery-saver option
- Remote GTA V graphics preset where the host supports changing it
- HUD scale, touch layout and accessibility preferences

### Device and network checks

The mobile app should assess:
- Hardware video-decoder and codec support
- Screen resolution, aspect ratio and refresh rate
- Available memory and runtime pressure
- Battery state and device thermal condition
- Network latency, jitter, packet loss and available bandwidth
- Current stream frame pacing and decoder performance

### Profile strategy

- Unknown or weak network/device: start with a conservative stream profile.
- Mainstream phone/network: choose a balanced profile using tested capability data.
- Strong phone/network: increase resolution or bitrate only after support checks.
- During play: reduce bitrate/resolution under network pressure while prioritising responsive controls.
- Where supported, lower the remote GTA V graphics preset if the remote host cannot maintain stable performance.
- Always allow a player to return to Auto.

The phone GPU primarily decodes and displays the stream; it does not render the full GTA V/FiveM world. Do not label these settings as local mobile GTA graphics optimisation.

### Performance test requirements

Test low-, mid- and high-tier phones over representative Wi-Fi and mobile networks. Capture connection time, end-to-end input latency, stream frame pacing, decoder load, memory, heat, battery use, bandwidth, reconnect behaviour and crashes. Test remote Windows host GPU/CPU utilisation separately. Use the [device test matrix](DEVICE-TEST-MATRIX.md).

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
- Mobile stream-quality profiles and device/network test specifications

### Not implemented yet

- Live Qbox deployment or working public game server
- Qbox job/gang snippets merged into a deployed server and validated
- Database and persistent NEXUS account system
- Login, character saving and cross-edition identity
- Complete PC gameplay content and custom UI
- Mobile remote-play app and stream decoder
- Secure pairing/session broker and isolated Windows gaming hosts
- Low-latency video/audio streaming and touch-input bridge
- Real adaptive stream quality and remote graphics controls
- Live app-to-backend integration
- Signed update delivery, production monitoring and moderation console

Treat every item above as a task until it has code, tests and a verified deployment.

---

## 22. Development phases and acceptance criteria

### Phase 1 — Product and technical foundations
- Confirm one shared PC/mobile world and same-session requirements.
- Confirm the allowed remote Windows FiveM session model and applicable platform terms.
- Define phone controls, streaming quality targets and minimum device/network requirements.
- Agree privacy, moderation and monetisation principles.

**Acceptance:** approved same-world architecture, streaming proof-of-concept plan and platform support policy.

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

### Phase 5 — Mobile remote-play client
- Build a proof of concept with one remote Windows PC running GTA V + FiveM and joining the NEXUS Qbox server.
- Implement secure mobile pairing, session launch and cleanup.
- Add low-latency audio/video streaming, touch controls, text entry and audio routing.
- Add adaptive stream profiles, reconnect handling and optional controller support.
- Verify mobile players meet PC players in the same live world.
- Test isolated multi-session host capacity and operating costs.

**Acceptance:** stable same-session play on a defined set of supported phones and networks, with measured input latency and reliable session isolation.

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
1. Which authorised Windows gaming-host model should run the remote FiveM client: player-owned PC, managed host, or a staged combination?
2. Which stream transport and session-broker design meets latency, security and platform requirements?
3. What minimum Android version, iOS version, device tier and network quality should be supported?
4. What mobile touch layout and controller support are required to operate all PC gameplay systems?
5. What remote-play capacity and operating budget can be validated in load tests?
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
