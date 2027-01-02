# GTA-RP gameplay reference adaptation

## Reference reviewed

- Repository: https://github.com/sjlehtonen/GTA-RP
- Inspected revision: `c8fb5bf06c8c362309946c5bb14a997021dceffa` (17 October 2021).
- The repository describes a GTA-MP roleplay gamemode for GTA V. Its project targets .NET Framework 4.5.2 and references the GrandTheftMultiplayer server/shared APIs and MySQL.
- This is a legacy PC GTA-MP server project, not an Android game engine. NEXUS must not compile or embed its C# server in the Flutter/Three.js app.

## Gameplay systems to adapt

| GTA-RP domain | NEXUS implementation target | Porting rule |
|---|---|---|
| Account and character selection | Cloudflare account/session APIs, D1 characters and Flutter account screens | NEXUS-owned schema and secure session checks; never copy sample accounts |
| Jobs and professions | Cloudflare job catalogue/shift APIs plus TypeScript job panels | Server owns shift start/end, eligibility, rewards and XP |
| Factions and ranks | NEXUS civic organisations, role/level requirements and staff permissions | Start with civilian and public-service groups; enforce permissions on the server |
| Houses and housing market | D1 property records, listing/reservation APIs and in-game property UI | Server validates ownership, affordability and transfers |
| Vehicle ownership and garages | Server vehicle records, shop catalogue and eventual Three.js vehicle entities | Client visuals are not proof of ownership; server validates each transaction |
| Inventory and item shops | Server inventory, item catalogue and transaction ledger | Allowlist item IDs and prices; keep balances server-authoritative |
| Phone and social tools | NEXUS contacts, messages, notifications and service-request APIs | Add mute, block, reporting and rate limits before public messaging |
| Roleplay chat | Existing realtime room, bounded messages and moderation hooks | Keep messages filtered, rate-limited and moderated |
| Administration | Audited staff APIs and role-based permissions | Never trust client-supplied roles or permissions |

## NEXUS technical boundary

- Android remains Flutter + Android WebViewAssetLoader + the original Three.js/Rapier game client.
- PC remains the same original web/Three.js client with keyboard and pointer input.
- Cloudflare Worker + D1 + Durable Objects remain the initial online service architecture.
- The optional Node/PostgreSQL backend remains a development/alternate-hosting path, not a reason to import GTA-MP binaries.
- No GTA V map, model, texture, logo, sound, character, story, SQL dump, credential, DLL or GT-MP API binding is imported.

## Implementation order

1. Finish authoritative character selection and profile persistence.
2. Move the current local career catalogue and shift UI onto server-owned job data.
3. Add property listings and ownership transactions.
4. Add vehicle ownership and garage records before building full vehicle driving.
5. Add inventory and item-shop records with server-side allowlists.
6. Add phone/social screens after moderation, mute/block/report and abuse controls are ready.

## Provenance

This document records gameplay-system inspiration only. No source code from GTA-RP was copied into NEXUS for this change. Any future source reuse must be reviewed file-by-file for copyright notices, licence scope, third-party dependencies and compatibility before acceptance.
