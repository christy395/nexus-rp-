# NEXUS RP mobile and PC game clients

## Selected client technology

The 3D client is original NEXUS code using TypeScript, Three.js, Rapier physics and Vite. Roleplay backend features are being adapted from the character/job/faction/property/vehicle architecture in [GTA-RP](https://github.com/sjlehtonen/GTA-RP); that repository's GTA-MP runtime is not embedded in Android.

## Android APK

The Flutter Android APK bundles the production Vite build under `mobile-app/assets/game/`. At runtime, the app opens those local files in an embedded Android WebView, so the local demo does not need a hosted website or remote-play stream.

The client provides a virtual movement joystick, drag-to-look camera, interaction and jump actions, touch-sized menus, adaptive render resolution and a local demo profile. Android support depends on the device's WebView/WebGL implementation and must be verified on physical phones.

The APK workflow runs game-client tests, TypeScript checks and a production build before copying the files into Flutter assets. It then runs Dart diagnostics/tests and builds the APK.

## PC

The same game client can be run in a desktop browser with WebGL, keyboard movement and pointer camera controls. Android and PC are not yet connected to shared accounts or shared world state.

## Acceptance tests

Install the APK on physical low-, mid- and high-tier Android devices. Confirm the local asset page opens, WebGL initializes, Rapier loads, movement and touch gestures work, the profile persists, orientation changes do not break the view, and frame pacing/memory/thermal behaviour are acceptable. Online features require a separate authoritative multiplayer service and persistence tests.
