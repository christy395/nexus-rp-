# NEXUS RP roadmap

## Foundation — started
- [x] Define PC Qbox/FiveM and mobile-client separation
- [x] Add architecture and licensing notes
- [x] Add starter organisation catalogue
- [x] Add read-only API scaffold
- [x] Add Flutter companion-app prototype
- [x] Add mobile device-profile requirements

## PC server
- [ ] Provision a suitable dedicated host
- [ ] Install FXServer and txAdmin
- [ ] Install Qbox using the maintained txAdmin recipe
- [ ] Configure MariaDB and server secrets
- [ ] Install and test the NEXUS organisation resource
- [ ] Integrate jobs, gangs, ranks and permissions
- [ ] Add player-facing UI, economy and persistence
- [ ] Run private performance and security tests

## Shared services
- [ ] Select database and migration strategy
- [ ] Implement registration, authentication and session expiry
- [ ] Implement characters and progression
- [ ] Add FiveM and mobile adapters
- [ ] Add rate limiting, audit logs, backups and monitoring

## Companion app
- [ ] Add secure authentication
- [ ] Connect to server status and organisation API
- [ ] Add account/character views, announcements and support
- [ ] Test Android and iOS builds

## Native mobile game
- [ ] Confirm whether to continue the existing Android game's engine/client
- [ ] Choose a supported mobile rendering engine
- [ ] Build original world, characters, vehicles and interface assets
- [ ] Add touch controls and accessibility options
- [ ] Implement adaptive quality and GPU/device profiles
- [ ] Connect to the shared backend
- [ ] Define minimum supported OS/device requirements
- [ ] Test representative low-, mid- and high-tier devices
- [ ] Prepare store-compliant builds and privacy disclosures

No public launch until authentication, persistence, moderation, backups, privacy, licensing, stability, crash reporting and device testing are complete.
