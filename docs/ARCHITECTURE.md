# NEXUS RP architecture

## Two clients, one identity

```text
                  NEXUS account / identity
                           |
                  Shared NEXUS API + DB
                    /             \
                   /               \
       PC FiveM adapter         Mobile game API adapter
              |                       |
     FXServer + Qbox             Native 3D mobile client
              |                       |
     Qbox jobs/gangs              Android / iOS renderer

                 Flutter companion app
                   (account / status /
                  organisations / settings)
```

### PC edition

GTA V is the game, FiveM is the multiplayer platform, FXServer hosts the server and Qbox supplies roleplay framework systems. NEXUS resources integrate custom organisations, interfaces and server rules without treating Qbox as a mobile runtime.

### Mobile edition

Android/iOS needs its own 3D client and platform-specific rendering, input, audio and UI. It connects to shared NEXUS backend APIs. The mobile client engine remains undecided until the existing Android project's engine and code ownership are confirmed.

### Companion app

The Flutter app is not the 3D game. It is a companion-app prototype for account-related features and settings. Secure authentication and game-launch integration are not implemented yet.

## Shared backend boundaries

- Account identity and sessions
- Character profiles and progression
- Organisation directory and membership
- Server discovery/status
- Announcements and support
- Platform-specific session adapters

Never trust client-submitted money, inventory, job rank, permissions or progression. Validate authoritative state on the server. Use separate adapters for FiveM and mobile so one client cannot impersonate the other.

## Current implementation boundaries

The backend currently exposes only health and public organisation-directory endpoints. It has no database, registration, login, character persistence, FiveM bridge, mobile session service or admin permissions. Those are roadmap items, not existing features.
