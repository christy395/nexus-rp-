# Cloudflare deployment notes

## Existing deployment (read from the connected account)

- Worker: `nexus-rp-api`
- Public Worker URL: `https://nexus-rp-api.christygijo82.workers.dev`
- D1 binding: `DB` → `nexus-rp-db`
- Durable Object binding: `CITY_ROOMS` → `CityRoom`
- WebSocket path: `/realtime`
- Default online admission cap: 200 (Worker environment setting `MAX_ONLINE_PLAYERS`).

This document describes the already-existing deployment. The Worker source here is a snapshot fetched from that deployment; updating this GitHub file alone does not deploy code to Cloudflare.

## API surface

The deployed Worker implements:
- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/me`
- `POST /api/characters`
- `GET /api/jobs`, `POST /api/jobs/start`, `POST /api/jobs/complete`, `POST /api/jobs/cancel`
- `GET /api/factions` and faction application endpoints
- `GET /api/families`, family creation, application, membership and leave flows
- `GET /api/organization-work` and organization-work start/complete endpoints
- `GET /api/leaderboard`
- Protected staff APIs for faction applications, account listing, audited balance changes and family administration
- `/realtime` WebSocket endpoint for authenticated city-room sessions.

For exact request/response shapes and current behavior, read `index.js`. The Android account screen currently uses registration, login, profile and character creation. The 3D game client is not yet wired to the realtime endpoint.

## Worker settings requiring an owner decision

The Worker reads `MAIN_ADMIN_USERNAMES`, `ADMIN_USERNAMES`, and `MAX_ONLINE_PLAYERS` from its environment. Configure admin allow-lists in Cloudflare Dashboard only after confirming the exact account usernames and intended staff roles. Do not grant staff to an assumed or guessed username. The existing Worker creates a random HMAC signing secret and stores it in the private D1 `nexus_system_secrets` table; do not copy that secret into GitHub or source control.

The online admission limit defaults to 200 if `MAX_ONLINE_PLAYERS` is unset. That is an admission setting, not a tested capacity. Do not set it to 500 or advertise 500 concurrent players until the full service passes repeatable load tests.

## Content delivery and costs

The connected account has an existing D1 database and Worker. R2 requests returned Cloudflare error 10042: R2 must first be enabled in the Cloudflare Dashboard. No R2 bucket was created and no paid service was enabled. Until the owner enables and configures R2, the project continues to use GitHub Releases for APK and city-pack delivery.

## Safe deployment process

1. Review changes to `index.js` and test them in a staging Worker/D1 namespace before production.
2. Preserve the existing `DB` D1 binding and `CITY_ROOMS` Durable Object class/migrations. Do not upload a new version that drops bindings or changes Durable Object migration history.
3. Keep production secrets in Cloudflare Worker secrets/settings, never in Git.
4. Smoke-test health, auth, character creation, job lifecycle, authorization failures, WebSocket reconnect and persistence.
5. Back up and test restoration of D1 data before schema migrations.

The tracked source is a point-in-time snapshot of the deployed Worker, not an automated deploy pipeline.
