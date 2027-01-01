# NEXUS RP accounts and downloadable city files

## Account service currently used by Android

The Android launcher defaults to the deployed Cloudflare Worker:

`https://nexus-rp-api.christygijo82.workers.dev`

The account form now uses the Worker API contract rather than the old PostgreSQL starter API:
- `POST /api/auth/register`: username and password.
- `POST /api/auth/login`: username and password.
- `GET /api/me`: bearer-authenticated account and current character profile.
- `POST /api/characters`: bearer-authenticated character name.

The Worker requires usernames of 3–20 letters, numbers or underscores and passwords of 12–72 characters. An account can create one character at this stage. Tokens are stored in Android secure storage. The Worker persists user and character records in D1. The account form now shows character name, level, cash, bank and XP after character creation. When the game opens, the app can pass the stored session token directly to the local game WebView in memory; the game then validates the character and joins the Cloudflare city room.

This live service does not currently collect email addresses, so email verification and password-reset-by-email are not available. Add and test those workflows before a broad public launch. Keep passwords private and use HTTPS.

The separate `backend/` folder is a Node.js/PostgreSQL starter for an alternate host; it is not the endpoint used by the current Android build.

## Cloudflare staff configuration

Staff roles are not assigned by editing client code. Configure the Worker environment variables `MAIN_ADMIN_USERNAMES` and `ADMIN_USERNAMES` in the Cloudflare Worker settings with explicit, comma-separated usernames, and keep the main-admin list tightly controlled. The Worker creates its HMAC token secret in the private D1 `nexus_system_secrets` table on first use; do not copy it into the repository. Admin actions are written to the audit table.

The realtime room admission setting `MAX_ONLINE_PLAYERS` defaults to 200. This value is only a configured limit, not a performance test or a promise that the service can sustain that number.

## City content delivery

The Android app checks GitHub Releases for the city pack and SHA-256 checksum. It supports background/resumable transfer, checksum verification and extraction into app-private storage. The game WebView opens the installed local `index.html` when a compatible pack exists.

The Android workflow builds the actual game-client output and publishes the ZIP beside the APK. The artifact size reflects actual content. The latest checked CI content-pack artifact was about 2.46 MB; this is a compact procedural city preview, not a finished large city map. Do not pad it to claim a 2–3 GB world. Build and license real assets first, then split large maps into independently verifiable regional or quality modules.

Cloudflare R2 is not enabled on the connected account. The current content path therefore remains GitHub Releases. GitHub release files have a per-asset size quota; a multi-gigabyte world needs multiple pack assets under the limit or a separate suitable content host. Large downloads also require sufficient free storage for the archive and extracted content, range/resume testing and real Android device tests.

## Mobile startup and performance

The low-memory mobile profile reduces initial render scale and city detail. This is an optimisation starting point, not a fixed-FPS guarantee. Measure startup, frame time, memory, battery and thermal behavior on supported phones.
