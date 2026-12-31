# NEXUS RP development environment

This repository currently contains a Flutter companion/launcher prototype and a small Node.js API starter. It does not contain a finished 3D game runtime.

## Backend API

Use Node.js 20 or newer:

```sh
cd backend
npm install
npm run dev
```

The starter exposes `GET /health` and `GET /v1/organisations`. The latter is a static design catalogue, not live player membership.

## Android companion

Install Flutter and Android SDK tooling, then follow [mobile-app/README.md](../mobile-app/README.md).

## Game client

The 3D engine has not been selected. Do not install or run Allworld, FiveM, Qbox, FXServer or a remote Windows game host as part of the current setup. The engine selection process and prototype requirements are in [ARCHITECTURE.md](ARCHITECTURE.md).
