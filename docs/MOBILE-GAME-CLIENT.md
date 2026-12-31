# NEXUS RP mobile and PC game clients

## Goal

Build an original NEXUS 3D city-life game for Android and PC. Both clients are intended to use the same account, character and shared world.

## Current status

The Flutter project in `mobile-app/` is a companion/launcher prototype with an APK update manager. It is not yet the 3D gameplay client. The game engine and real-time networking stack are still open decisions.

## Android requirements

- Touch joystick or accessible tap-based movement.
- Camera gestures and large contextual interaction targets.
- Readable portrait and landscape layouts.
- Safe-area and keyboard handling.
- Adaptive graphics and texture quality.
- Asset streaming and careful memory use.
- Reconnect and background/resume recovery.
- Clear download size, network and privacy information.

## PC requirements

- Keyboard and mouse controls.
- Scalable interface and graphics settings.
- Same character and persistent world as Android.
- Reliable account linking and reconnect behavior.

## Technology selection

Before choosing an engine, build a small original scene and compare Android + PC build support, licence, touch controls, networking, profiling tools, asset pipeline, CI and server-authority options. Do not assume a specific engine or copy a third-party game repository without a clear licence.

## Acceptance tests

A prototype is ready for expansion only after a real Android phone and desktop PC can both launch it, control a character, connect to the same test service, recover from a dropped connection and save/reload a test profile.
