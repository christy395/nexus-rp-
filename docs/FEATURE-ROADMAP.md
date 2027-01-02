# NEXUS RP feature roadmap

This is a design roadmap, not a claim that these features already work. The broad inspiration is the city-roleplay genre. NEXUS will implement original systems and content.

| System | Planned NEXUS features | Status |
|---|---|---|
| Accounts | Sign-up, sign-in, password recovery, sessions, account security | Planned |
| Characters | Character creator, appearance, profiles, saved characters | Planned |
| Progression | Levels, experience, career ranks, achievements | Planned |
| City | Original districts, landmarks, interiors, public spaces, day/night | Prototype foundation only |
| Jobs | Delivery, bus/taxi, mechanic, hospitality, retail, logistics, public services | Planned |
| Organisations | City administration, medical/wellbeing, fire/rescue, community safety, transport, education, media, clubs | Planned |
| Vehicles | Original vehicle catalogue, ownership, rentals, garages, service, dealerships | Prototype driving only |
| Homes | Apartments, houses, rentals, furniture, storage, property listings | Planned |
| Businesses | Shops, restaurants, player-owned businesses, staff and stock management | Planned |
| Economy | Wallet, bank, invoices, salaries, purchases, server-side transaction ledger | Planned |
| Inventory | Clothing, personal items, job equipment and storage | Planned |
| Phone | Contacts, messages, map, navigation, notifications and service requests | Planned |
| Social | Friends, groups, chat, emotes, safe community events | Planned |
| Public transport | Bus stops, routes, taxi trips and schedules | Planned |
| Administration | Staff roles, audit logs, reports, moderation tools and appeals | Planned |
| Multiplayer | Shared accounts, presence, synchronised characters and authoritative server state | Planned |
| Cross-platform | Android touch client and PC keyboard/mouse client in the same world | Planned |

## Gameplay reference and content boundary

The feature-domain reference is [sjlehtonen/GTA-RP](https://github.com/sjlehtonen/GTA-RP): character selection, jobs, property/house markets, vehicle ownership, inventory shops, phone and chat. Its legacy GTA-MP server code, GT-MP API bindings, MySQL schema, client scripts and GTA assets are not part of the NEXUS build. Each system must be independently implemented for the NEXUS TypeScript client and Cloudflare backend.

NEXUS is a civilian city-life roleplay game. It will not reproduce commercial-game source, maps, characters, assets, logos or UI. NEXUS organisations are designed around civic, service, career, business and community activities.

## Release gates

A feature moves from Planned to Implemented only when its code exists, automated tests pass, manual QA is recorded, permissions and persistence are checked, and the feature works on its target devices. A feature moves to Production only after security, moderation, backup and failure-recovery checks.
