# NEXUS RP Android companion

Flutter Android companion/launcher prototype for NEXUS RP. The current build includes project-facing screens and an APK update manager.

## Build

The GitHub Actions workflow generates the Android project and builds a CI APK artifact. See the repository workflow for its triggers and artifact name.

## Automatic app updates

The app checks the GitHub Releases API for the newest non-prerelease tag beginning with `mobile-v`. It downloads the APK with Android background scheduling, resumes transfers when the OS permits, and verifies the published SHA-256 checksum before opening Android's package installer.

Android controls installation. The user must review and confirm every update. The app does not silently install APKs.

## Persistent release signing

Public releases need one persistent release keystore and the repository Actions secrets documented in [ANDROID-APP-UPDATES.md](../docs/ANDROID-APP-UPDATES.md). Never commit keystores, passwords or signing configuration.

## Gameplay boundary

This Flutter app is currently a companion/launcher prototype, not the 3D city gameplay runtime. It does not bundle or stream another commercial game. A separate original game client and shared multiplayer services remain to be developed.

## Current limitations

- Account sign-in and session entitlement are not fully integrated.
- Organisation information is project-catalogue data until connected to persistent backend records.
- Graphics controls are preferences until a game runtime exists.
- The APK update flow needs a first properly signed release before seamless signed upgrades can be tested.
