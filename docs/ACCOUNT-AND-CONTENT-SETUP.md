# NEXUS RP accounts and downloadable city files

## Account service deployment

The Android app includes username registration and sign-in screens. The backend stores accounts in PostgreSQL and returns a signed 30-day bearer token. Passwords are stored as scrypt hashes; the app keeps the session token in Android secure storage.

Deploy the backend/ folder as a Node.js 20+ service. Set these environment variables in the hosting panel (do not commit real values):

- PORT: use the port provided by the host.
- HOST: 0.0.0.0.
- DATABASE_URL: PostgreSQL connection string. Include the SSL option required by your database provider.
- AUTH_TOKEN_SECRET: a randomly generated secret with at least 32 characters.
- DB_POOL_SIZE: optional connection-pool limit, default 10.

The API creates the nexus_accounts table and case-insensitive unique indexes automatically on the first account request. Back up the database regularly. Use HTTPS for the public API URL.

In the GitHub repository, add the Actions variable NEXUS_API_BASE_URL with the HTTPS base URL of the deployed API (for example, https://api.example.com, without /v1). The Android workflow passes this value into the APK at build time. If the variable is blank, the account screen explains that the API has not been connected.

Available endpoints:

- POST /v1/auth/register: username, display name, email and password.
- POST /v1/auth/login: username or email and password.
- GET /v1/auth/me: current account, using Authorization: Bearer token.
- GET /health: service status and account-configuration status.

Email is collected as the account contact field, but email verification, password reset and account deletion workflows still need to be added before a public launch. Do not expose the API over plain HTTP on the public internet.

## City content delivery

The Android app checks the latest GitHub Release for nexus-city-pack.zip and its SHA-256 checksum. The Android background downloader retrieves the pack, supports resumable large-file transfers, verifies SHA-256, and extracts it to app-private storage. The game WebView opens the installed local index.html instead of the APK-bundled preview when a pack is installed.

The Android workflow builds the content ZIP from the actual game-client production build and publishes it alongside the APK. The displayed size always comes from the published release asset.

**Current content size is not 2–3 GB.** The repository currently contains a compact procedural city prototype and does not include a finished multi-gigabyte city map, high-resolution textures, building interiors, vehicles or audio library. The workflow does not fabricate or pad assets to reach a target size. The download system can deliver a future larger pack, but the world content must be created, optimized, licensed and uploaded first.

A multi-gigabyte download requires sufficient free storage for both the ZIP and extracted files, a stable connection, a CDN/release host that supports large files and range requests, and testing on real Android devices. GitHub release assets must each be under 2 GiB, so a 2–3 GB world pack must be split into separately verified modules (each below that limit) or delivered from a different content host; a single 2–3 GB ZIP cannot be published as one GitHub release asset. See GitHub's [release storage and bandwidth quotas](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases#storage-and-bandwidth-quotas). Keep the pack split into regional/quality modules as the world grows rather than forcing every player to download optional high-resolution assets.

## Mobile startup and performance

The initial mobile render scale is now reduced on devices reporting 4 GB or less memory or four CPU cores or fewer. Adaptive quality can increase the scale after the frame rate is consistently strong. This is a conservative starting profile, not a guarantee of a fixed frame rate. Test on target phones and profile scene-build time, memory, frame time and thermal behavior.
