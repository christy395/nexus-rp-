# NEXUS RP development environment

## 3D game client

Use Node.js 22.12 or newer:

```sh
cd game-client
npm install
npm run dev
```

This starts the original NEXUS 3D browser prototype. It uses Three.js and Rapier with Android touch controls and PC keyboard/pointer controls. A browser with WebGL is required.

Build and type-check:

```sh
npm run typecheck
npm run build
```

The profile and career rewards are local demo data only. This command does not start online multiplayer or create an Android APK.

## Backend API

Use Node.js 20 or newer:

```sh
cd backend
npm install
npm run dev
```

The starter exposes `GET /health` and `GET /v1/organisations`. The latter is a static design catalogue, not live player membership.

## Android companion

Install Flutter and Android SDK tooling, then follow [mobile-app/README.md](../mobile-app/README.md). This is currently a companion/launcher prototype rather than the 3D gameplay client.
