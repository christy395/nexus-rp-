# NEXUS RP architecture

## Client and gameplay reference

The NEXUS client is an original TypeScript + Three.js + Rapier + Vite application embedded in the Flutter Android wrapper. Its code and helper utilities are maintained within the NEXUS project.

The roleplay-system reference is [sjlehtonen/GTA-RP](https://github.com/sjlehtonen/GTA-RP), inspected at commit `c8fb5bf06c8c362309946c5bb14a997021dceffa`. GTA-RP is a legacy GTA-MP/GT-MP C# server gamemode requiring .NET Framework 4.5.2 and MySQL. Its code is not compatible with the Android client; NEXUS uses it only to guide independent implementations of character, job, property, vehicle, inventory and communication domains.

## Current components

- `game-client/`: browser 3D city prototype, touch and PC input, local demo profile and city-life preview systems.
- `mobile-app/`: Flutter Android launcher, account sign-in, character creation, secure token storage, background content download and APK updater. It bundles the web client; it is not a native 3D engine build.
- `cloudflare/nexus-rp-api/index.js`: source snapshot of the deployed Cloudflare Worker.
- `backend/`: separate Node.js/PostgreSQL API starter; not the default production endpoint for the Android APK.
- `docs/`: design, feature inventory, testing and deployment notes.

## Cloudflare services

The active API URL is `https://nexus-rp-api.christygijo82.workers.dev`. The deployed Worker is named `nexus-rp-api` and binds:
- D1 database `nexus-rp-db` for users, characters, progress, job runs, virtual-dollar ledger, organisations/factions, families, and admin audit records.
- Durable Object class `CityRoom` via `CITY_ROOMS` for authenticated WebSocket sessions, player presence, position snapshots and chat.

The Worker supports API routes for account registration/login, profile, character creation, career shifts, faction applications, families, organisation shifts, leaderboard and protected staff actions. Check the Worker source and [Cloudflare deployment notes](CLOUDFLARE-DEPLOYMENT.md) for exact routes/configuration.

## Integration boundary

The Android account screen calls the deployed Worker and the embedded game receives the bearer token from secure storage through an in-memory WebView bridge (not a URL or localStorage). The 3D client validates `/api/me`, joins `/realtime`, sends bounded movement packets and renders nearby players from room snapshots. The local career, home, business, vehicle and most profile menus remain demo data. End-to-end phone testing with two signed-in characters, reconnect testing and movement/persistence checks are still required.

## Authority and trust

The Worker validates bearer sessions, account creation, character names, job durations and reward claims on the server. Wallet changes, XP and faction/family actions are server-owned. Do not trust browser-supplied balances, IDs, ranks or permissions. Staff access is based on explicit Worker environment allow-lists and auditable actions; do not hard-code staff usernames into source.

Before a public launch, add and test account recovery, email/contact verification if required, account deletion/data export, moderation/report flows, operational backups and disaster recovery. Use HTTPS only and never commit secrets.

## Networking and capacity

The current city Durable Object is a useful initial realtime room. Its configured online cap defaults to 200 unless overridden. A single Durable Object city room and the current implementation are not evidence of 200 or 500 player performance. Load-test the actual service and redesign/shard rooms if required; measure reconnects, update frequency, CPU, memory, persistence, network latency and failure recovery.

## Performance

Use instancing, chunking, reusable objects, simple materials, disabled real-time shadows on the mobile profile, adaptive render resolution, distance fog and fixed-step physics with bounded catch-up. Measure device startup, median/p95 frame time, memory, draw calls, input latency, battery and thermal behavior. Do not promise zero lag or fixed FPS.

## Content delivery

The Android launcher can download a city pack in the background, resume transfers, check SHA-256 and install it into app-private storage. The current procedural prototype pack is small; a true multi-GB world requires authored and licensed content, modular packs and a suitable CDN. Cloudflare R2 is not enabled in the connected account, so current release delivery is via GitHub Releases.
