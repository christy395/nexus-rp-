# NEXUS RP — City-life roleplay feature matrix

**Purpose:** Define a broad, original city-life roleplay target. The gameplay-system reference is sjlehtonen/GTA-RP; the client, server integration and NEXUS content are implemented independently. This is a NEXUS plan, not a claim that every feature exists in the current prototype.

**Status meanings**
- **Prototype:** included in the current local browser demo.
- **Planned:** specified here and still needs implementation and testing.
- **Online gate:** requires authenticated backend, persistent storage, multiplayer networking or moderation services.

## 1. Accounts and characters

| Feature | Status | Notes |
|---|---|---|
| Guest/local profile | Prototype | Saved in the current browser only. |
| Secure account registration and sign-in | Planned · Online gate | Server-verified identity, session expiry and recovery. |
| Character slots and selection | Planned · Online gate | Character ownership linked to a canonical account. |
| Character creator | Planned | Original appearance, outfit and profile options. |
| Character biography and profile | Planned | Display name, roleplay background and public profile choices. |
| Level and experience progression | Prototype | Local demo progression and sample career reward. |
| Skills, achievements and reputation | Planned | Earned through fair participation. |
| Tutorial and onboarding | Planned | Movement, map, public spaces and community rules. |
| Cross-device character continuity | Planned · Online gate | Same character on Android and PC. |

## 2. City and exploration

| Feature | Status | Notes |
|---|---|---|
| Procedural city block | Prototype | Original roads, low-poly buildings, park and plaza. |
| Named service locations and markers | Prototype | Career Centre, City Hall, market, property office and transit hub. |
| Full city districts and landmarks | Planned | Original NEXUS city map and neighbourhood identities. |
| Interiors and public buildings | Planned | Shops, homes, campus, service buildings and community venues. |
| Map and navigation | Prototype preview | Current map panel is a visual preview, not live GPS routing. |
| Minimap and route markers | Planned | Connected to a larger world map and wayfinding. |
| Day/night cycle | Prototype | Simple lighting and sky transition. |
| Weather and seasonal ambience | Planned | Optional weather states and original environment audio. |
| Pedestrian life and NPC residents | Planned | Ambient residents and service interactions. |
| Traffic and road activity | Planned | Performance-budgeted city traffic. |

## 3. Careers and city services

| Feature | Status | Notes |
|---|---|---|
| Career directory | Prototype | Starter career catalogue. |
| Sample work shift and reward | Prototype | Local demo only. |
| Courier and delivery | Planned | Original parcel routes and delivery tasks. |
| Retail and market work | Planned | Customer service, stock and shift tasks. |
| Hospitality and restaurant work | Planned | Service, cooking and venue shifts. |
| Public-space maintenance | Planned | Parks, cleaning and city upkeep tasks. |
| Transport assistant and taxi service | Planned | Passenger service and route-based jobs. |
| Vehicle maintenance | Planned | Inspection bookings and service tasks. |
| City administration | Planned | Public information, permits and local services. |
| Medical and wellbeing service | Planned | Non-graphic clinic and wellbeing roleplay. |
| Fire and rescue service | Planned | Safety education and rescue-service roleplay. |
| Education and campus roles | Planned | Student activities, learning and clubs. |
| News and community media | Planned | Community notices, interviews and event coverage. |
| Career progression and training | Planned · Online gate | Skill levels, eligibility, schedules and server-validated rewards. |

## 4. Vehicles and transport

| Feature | Status | Notes |
|---|---|---|
| Vehicle directory and catalogue | Prototype | Six original catalogue entries; preview only. |
| Local demo vehicle purchase | Prototype | Six catalogue entries can be purchased in the local browser profile; no 3D vehicle spawn. |
| Vehicle ownership records | Planned · Online gate | Persistent account-bound ownership. |
| Dealerships and vehicle selection | Planned | Original catalogue, clear prices and purchase receipts. |
| Garages and vehicle storage | Planned · Online gate | Persistent parking and retrieval. |
| Vehicle customisation | Planned | Paint, wheels and cosmetic options using licensed/original assets. |
| Vehicle maintenance | Planned | Condition, inspections and service bookings. |
| Driving and parking prototype | Planned | Local vehicle physics and accessible controls. |
| Taxi and bus routes | Planned | Public transport and mobility services. |
| City travel and route planning | Planned | Map-connected journeys. |
| Closed-course time trials | Planned | Optional, controlled in-game driving challenges. |

## 5. Homes, property and businesses

| Feature | Status | Notes |
|---|---|---|
| Home directory | Prototype preview | Three sample homes and rent labels. |
| Home selection in local demo | Prototype | Local profile only; not a real contract. |
| Property listings and viewings | Planned | Original neighbourhood listings. |
| Rentals and ownership records | Planned · Online gate | Server-validated agreements and receipts. |
| Home interiors and furnishing | Planned | Place furniture and save room layouts. |
| Personal storage and inventory | Planned · Online gate | Capacity limits and persistent ownership. |
| Business directory | Prototype preview | Sample businesses. |
| Player-owned businesses | Planned · Online gate | Ownership, staffing, opening hours and accounts. |
| Shops, markets and restaurants | Planned | Stock, customer orders and service tasks. |
| Business employees and schedules | Planned · Online gate | Manager roles and audited shift records. |
| Business stock and supply deliveries | Planned · Online gate | Server-authoritative stock changes. |

## 6. Economy and progression

| Feature | Status | Notes |
|---|---|---|
| Local demo virtual dollars | Prototype | Stored in this browser only. |
| Server-authoritative wallet | Planned · Online gate | Never trust a balance sent by the client. |
| Bank account and statements | Planned · Online gate | Transfers, deposits and transaction history. |
| Transaction receipts and audit trail | Planned · Online gate | Every balance change has an idempotent server receipt. |
| Career salary and bonuses | Planned · Online gate | Transparent reward rules and balance tests. |
| Business accounts | Planned · Online gate | Separate business and personal ledgers. |
| Property and vehicle pricing | Planned | Published, balanced virtual prices. |
| Daily tasks and achievements | Planned | Non-violent city-life activities. |
| Player marketplace | Planned · Online gate | Listings, fair trade controls and fraud prevention. |

## 7. Community and social features

| Feature | Status | Notes |
|---|---|---|
| Community organisation directory | Prototype preview | 17 planned civic, career and community groups. |
| Community circles | Prototype | Six local-demo interest groups; membership is saved in the browser profile. |
| Applications, rosters and ranks | Planned · Online gate | Server-validated membership and permissions. |
| Community circles and families | Planned · Online gate | Invitations, shared notices and member management. |
| Friends and contacts | Planned · Online gate | User-controlled requests and privacy settings. |
| Text chat and direct messages | Planned · Online gate | Moderation, reporting and blocking. |
| Public notices and announcements | Planned · Online gate | Service alerts and community news. |
| Events calendar | Prototype preview | Sample data only; no live scheduling yet. |
| Community events and festivals | Planned | Shared activities and rewards. |
| Education, sports and cultural clubs | Planned | Accessible, non-combat group activities. |
| Radio and ambient audio | Planned | Original or properly licensed audio only. |
| Player support and help centre | Planned · Online gate | Tickets, FAQ and response status. |

## 8. Administration, safety and operations

| Feature | Status | Notes |
|---|---|---|
| Staff roles and permissions | Planned · Online gate | Separate technical staff access from in-game group ranks. |
| Moderation queue | Planned · Online gate | Reports, review, notes and appeals. |
| Player blocking and privacy controls | Planned · Online gate | Clear user controls. |
| Audit log | Planned · Online gate | Sensitive changes recorded and reviewable. |
| Server health and status page | Planned | Uptime, maintenance and incident notices. |
| Backups and restore tests | Planned · Online gate | Defined recovery objectives. |
| Account recovery and session revocation | Planned · Online gate | Secure recovery and logout everywhere. |
| Data export and account deletion | Planned · Online gate | Documented privacy workflow. |
| Anti-abuse rate limits | Planned · Online gate | Server-side throttling and spam controls. |
| Admin dashboard | Planned · Online gate | Least-privilege access and audit logging. |

## 9. Android, PC and performance

| Feature | Status | Notes |
|---|---|---|
| Android touch joystick | Prototype | Browser touch control. |
| Touch camera drag | Prototype | Pointer events. |
| On-screen interaction and jump buttons | Prototype | Current local demo actions. |
| PC keyboard and pointer controls | Prototype | Current local demo controls. |
| Responsive panels and menus | Prototype | Needs device-by-device polish. |
| Adaptive render resolution | Prototype | Reduces or raises pixel ratio based on measured frame rate. |
| Instanced city geometry | Prototype | Reduces repeated draw calls in city blocks. |
| Low / Balanced / High quality presets | Planned | Values must come from device testing. |
| Asset streaming and city chunk loading | Planned | Needed as the world expands. |
| Native Android gameplay APK | Planned | Separate from the current Flutter companion app. |
| Shared Android + PC online world | Planned · Online gate | Requires account service and authoritative game server. |
| 500-player capacity | Unverified target | No capacity claim until repeatable production load tests pass. |

## Explicitly out of scope

NEXUS is focusing on civilian, civic, business, home, transport, social and community-life roleplay. It will not reproduce another game's proprietary content, and this feature plan excludes violent gameplay and gambling systems.

## Release rule

A feature is not “done” because it appears in a catalogue or mock UI. It must have implemented client behavior, server validation where needed, persistence, permissions, tests, accessibility checks and documented operational behavior before being described as live.
