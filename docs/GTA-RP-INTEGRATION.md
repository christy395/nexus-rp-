# GTA-RP roleplay-system integration

## Reviewed source

- Repository: https://github.com/sjlehtonen/GTA-RP
- Reviewed branch: `master`
- Reviewed commit: `c8fb5bf06c8c362309946c5bb14a997021dceffa`
- Language: C#
- Project target: .NET Framework 4.5.2
- Multiplayer dependency: `GrandTheftMultiplayer.Server` API `0.1.640.64`
- Database dependency: MySQL
- Upstream README requirement: a GTA-MP server and MySQL.

This is a GTA V multiplayer gamemode plugin. It is not a general-purpose 3D engine, Android game client, Unity/Unreal project, or standalone multiplayer server protocol. Its classes call GTA-MP server/client APIs directly, so the project cannot be compiled into the NEXUS Android app or substituted for the Three.js renderer.

## NEXUS architecture decision

NEXUS will use GTA-RP as a roleplay-domain architecture reference and port suitable workflows into NEXUS's own services. The current client remains an independently maintained TypeScript + Three.js + Rapier + Vite game client inside the Flutter Android shell. The online authority remains the NEXUS Cloudflare Worker, D1 database and Durable Object city room.

No GTA-RP source file, assembly, bundled DLL, map, image, character, or GTA-MP runtime has been copied into NEXUS by this migration. Do not add the upstream runtime to Android builds.

## Feature mapping

| GTA-RP area | NEXUS destination | Port status |
|---|---|---|
| `Players/PlayerManager.cs`, `Character.cs`, `CharacterSelector.cs` | Account and character routes, session ownership, character selection | Account/session and basic character creation exist; multiple character slots and full selection lifecycle remain planned |
| `Jobs/JobManager.cs`, `Job.cs` | Worker job catalogue, start/complete shift actions, job state and reward ledger | Basic server-side jobs and shift rewards exist; full lifecycle, disconnect cleanup and idempotency tests remain |
| `Factions/FactionManager.cs`, `Faction.cs`, `RankedFaction.cs` | Organisation/faction membership, eligibility, ranks and permissions | Directory/applications and organisation work exist; complete rank/permission workflow remains |
| `Houses/HouseManager.cs`, `HouseMarket.cs` | D1-backed property listings, ownership, rent, invitations and access | NEXUS homes are still primarily prototype data; persistent property module remains planned |
| `Vehicles/VehicleManager.cs`, `VehicleShop.cs` | Vehicle ownership, garage, spawn/park and cosmetic records | NEXUS catalogue is local demo data; authoritative ownership and vehicle simulation remain planned |
| `Inventory/Inventory.cs`, `ItemManager.cs`, `ItemShop.cs` | Server-owned item inventory and safe item catalogue | Free resident-style progression is implemented locally; online inventory persistence remains planned |
| `Players/Phone.cs`, `Chat/ChatManager.cs` | City-room chat, contacts, notices and moderated social services | Basic realtime room/chat exists; full UI, moderation, blocking and reporting remain required |
| `Events/EventHandler.cs` | Explicit typed API route handlers with schema validation and authorization | Use typed routes; do not copy reflective event dispatch or trust client-supplied balances/permissions |
| `Database/DBManager.cs` | Parameterized D1 statements and migrations | Use the current NEXUS D1 store; do not port legacy connection/config-file handling |

## Porting rules

1. Reimplement domain behavior against NEXUS's existing Cloudflare/TypeScript API and D1 schema. Do not create a second GTA-MP server stack.
2. Keep money, ownership, inventory, job completion, membership and permissions server-authoritative. The client may request an action; it never decides the resulting balance or entitlement.
3. Use parameterized SQL, explicit input schemas, authorization checks, audit records and idempotency keys. Review all upstream patterns before adapting them; do not copy legacy query construction without a security review.
4. Preserve disconnect cleanup and clear job/session state when a player leaves or loses connection.
5. Only port NEXUS-scoped civilian, civic, business, transport, housing and community systems. Do not add weapon, gambling or violent systems.
6. Add unit tests for domain rules, API tests for permission boundaries, D1 migration tests and two-device tests for online state before marking a port complete.

## Licence and provenance

GitHub's repository metadata reports the ISC licence. The inspected root `LICENSE.txt` contains a jBCrypt/.NET-port copyright notice, so the provenance and applicable notice for each file must be checked before any source-code reuse. This migration uses the repository as an architectural reference only; it does not copy its source files. Any future code adaptation requires a file-by-file licence review and preservation of applicable copyright and licence notices.

## Next implementation order

1. Expand the character lifecycle and account-to-character ownership.
2. Harden the job lifecycle: start, objective validation, completion, disconnect cleanup and one-time reward application.
3. Complete organisation membership, rank and permission rules.
4. Design persistent property and vehicle ownership tables and APIs.
5. Add an online inventory and moderated social/phone interfaces.
6. Validate with tests and real Android/PC sessions. Do not claim capacity until load-tested.
