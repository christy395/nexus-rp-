# NEXUS RP Android client

Flutter Android client for NEXUS RP. The current build includes the companion interface and an APK update manager.

## Build

The GitHub Actions workflow generates the Android project and builds the release APK:

- Push a change under `mobile-app/**` to build an installable CI artifact.
- Download the `nexus-rp-android-companion` artifact from the workflow run.
- Tagged mobile releases use the `mobile-vX.Y.Z` tag format and publish `nexus-rp.apk` plus its SHA-256 checksum.

## Automatic app updates

The app checks the GitHub Releases API for the newest non-prerelease tag beginning with `mobile-v`. It downloads the APK with `background_downloader`, which uses Android background scheduling, shows download notifications when permission is granted, and resumes large transfers when the OS schedules them.

Before opening the Android package installer, the app verifies the APK against the SHA-256 checksum published with that release. Android always controls installation: the user must review and confirm the update. The app does not silently install APKs.

### Persistent release signing is required

Android only accepts an in-place APK update when the new APK has the same application ID and is signed with the same signing certificate as the installed app. The tagged-release workflow therefore requires these GitHub Actions repository secrets:

- `NEXUS_ANDROID_KEYSTORE_BASE64`
- `NEXUS_ANDROID_KEYSTORE_PASSWORD`
- `NEXUS_ANDROID_KEY_ALIAS`
- `NEXUS_ANDROID_KEY_PASSWORD`

Create and back up one release keystore securely, convert its bytes to Base64, then store the Base64 value and its passwords in GitHub Actions secrets. Never commit the keystore or put signing passwords in source code, issues, chat messages, or build logs. Do not replace the key after the first public release.

Normal branch CI builds use a temporary debug signing identity and are for testing only. They are not suitable as the base for seamless APK upgrades.

## Mobile gameplay boundary

This Android app does not run GTA V, FiveM, or Qbox locally. Full PC gameplay parity means streaming the authorised Windows FiveM session to the phone. The mobile client still needs a production session broker, Windows gaming host pool, low-latency video/audio transport, secure touch/controller input bridge, account/session authentication and operational monitoring. Those systems are not implemented by this companion/update build.

## Current limitations

- Account sign-in and session entitlement are not connected.
- Organisation information remains preview data until the backend API is integrated.
- Stream-quality settings are preferences only until a remote-play session is connected.
- The APK update UI becomes usable after the first signed `mobile-vX.Y.Z` release has been published.

## Remote-play status screen

The Play tab calls `GET /v1/remote-play/status` and displays the backend's readiness and outstanding requirements. Configure the API base URL at build time:

```bash
flutter build apk --release --dart-define=NEXUS_API_BASE_URL=https://YOUR-API-HOST
```

The app accepts HTTPS service URLs (HTTP is allowed only for localhost/Android emulator development). The current backend status endpoint deliberately reports `ready: false`; it is a status contract, not a session broker or video stream.
