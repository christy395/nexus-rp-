# NEXUS RP companion app

Flutter starter for the Android/iOS companion app. It currently contains a local UI prototype with Home, Organisations and Device Preferences sections.

## Run

Install Flutter, then from this folder run:

```bash
flutter create --platforms=android,ios .
flutter pub get
flutter run
```

This creates the Android/iOS platform folders that Flutter needs to build. Commit those generated folders after reviewing them.

## Current limitations

- No account registration or sign-in is connected.
- Organisation information is local preview data; the backend API is not connected yet.
- Stream-quality options are prototype preferences only. They do not connect to a remote gaming session yet.
- This app is a companion/launcher prototype, not the mobile remote-play streaming client.
