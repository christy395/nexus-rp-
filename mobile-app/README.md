# NEXUS RP Android game APK

The Flutter Android app opens the original NEXUS Three.js/Rapier city-life prototype inside an Android WebView using game files bundled locally in the APK. The local preview does not need a hosted website to start.

## Build pipeline

The Android APK workflow installs Node dependencies, runs game-client tests and TypeScript checks, creates the production 3D build, copies it into the Flutter asset bundle, runs Dart diagnostics and Flutter tests, and builds a release-mode APK. Pull requests compile the APK without publishing a release. Pushes to main publish a preview release containing the APK and SHA-256 checksum.

## Play

Install the APK, open NEXUS RP and tap **Play NEXUS RP**. Use the left virtual joystick to move, drag the game view to look around, and tap the on-screen actions to interact with nearby city markers or jump.

## Automatic app updates

The app checks GitHub Releases for the newest stable tag beginning with `mobile-v`. It downloads the APK with Android background scheduling, resumes transfers when the OS permits, and verifies the published SHA-256 checksum before opening Android's package installer. Android controls installation; the user must review and confirm updates.

Preview APKs are prereleases for testing. Persistent release signing requires the keystore and Actions secrets documented in [ANDROID-APP-UPDATES.md](../docs/ANDROID-APP-UPDATES.md).

## Player accounts

The launcher includes username, display name, email and password registration, username/email sign-in, and a securely stored login token. Deploy the backend with PostgreSQL and AUTH_TOKEN_SECRET, then set the GitHub Actions variable NEXUS_API_BASE_URL to the HTTPS API base URL before building the APK. See [account and content setup](../docs/ACCOUNT-AND-CONTENT-SETUP.md). Email verification and password recovery are not implemented yet.

## Downloadable city content

Each Android release also publishes nexus-city-pack.zip and a SHA-256 file. The app can download that pack in the background, verify it, extract it to private app storage and load its local game page. The pack size is read from the actual release asset. The current prototype pack is small; a 2–3 GB map does not exist in the repository yet.

## Current limits

This is a playable local 3D prototype, not the finished online RP world. Online accounts, shared characters, real-time multiplayer, live chat, server-backed economy, online organisation ranks and moderation tools are not connected. Catalogue purchases and progression remain local demo data; 3D vehicle driving is not implemented. Android WebView/WebGL performance varies by phone and must be tested on physical devices. No zero-lag, 500-player capacity or 24/7 uptime claim is verified.

The app uses a local embedded WebView as a packaging bridge for the current Three.js client; it does not open an external browser or stream a PC game.
