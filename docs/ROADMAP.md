# NEXUS RP roadmap

## Foundation — started
- [x] Define PC Qbox/FiveM server foundation
- [x] Define one shared world for PC and mobile remote play
- [x] Document the official FiveM PC-client boundary and remote-play design
- [x] Add architecture, licensing and mobile streaming specifications
- [x] Define the 17-organisation catalogue and Qbox configuration snippets
- [x] Add organisation directory resource and read-only API scaffold
- [x] Add Flutter companion-app prototype and initial stream-preference UI

## PC game server
- [ ] Provision a suitable dedicated host
- [ ] Install FXServer and txAdmin
- [ ] Install Qbox using the maintained txAdmin recipe
- [ ] Configure MariaDB and server secrets
- [ ] Merge the NEXUS job/gang snippets into the installed Qbox shared files
- [ ] Install and test the NEXUS organisation resource
- [ ] Verify all 17 organisation mappings on a private server
- [ ] Integrate organisation gameplay, ranks, permissions, recruitment and other roleplay systems
- [ ] Complete vehicles, properties, businesses, economy, inventory and player UI
- [ ] Run private performance and security tests

## Shared services
- [ ] Select database and migration strategy
- [ ] Implement registration, authentication and session expiry
- [ ] Implement secure NEXUS-to-FiveM account/character mapping
- [ ] Implement mobile remote-play session broker and session authorisation
- [ ] Add rate limiting, audit logs, backups and monitoring

## Mobile remote-play client — same PC world
- [ ] Confirm approved GTA V/FiveM remote-session operating model and applicable terms
- [ ] Build a proof of concept: one Windows gaming PC runs GTA V + FiveM and joins the NEXUS Qbox server
- [ ] Prototype secure mobile pairing and remote session launch
- [ ] Prototype low-latency audio/video streaming to Android
- [ ] Implement touch controls, text entry, audio routing and optional controller support
- [ ] Add Auto/Low/Balanced/High stream profiles, reconnect and session cleanup
- [ ] Verify mobile and PC players meet in the same map and live session
- [ ] Test low-, mid- and high-tier phones and different network conditions
- [ ] Evaluate isolated multi-session Windows host capacity and operating cost
- [ ] Add iOS only after its streaming, distribution and platform requirements are validated

## Flutter companion app
- [ ] Add secure authentication
- [ ] Connect to server status and organisation API
- [ ] Add account/character views, announcements and support
- [ ] Add a secure mobile-play session launch/pairing screen
- [ ] Test Android and iOS builds

## Release gates
- [ ] Complete privacy, licensing, security and moderation review
- [ ] Verify backups, recovery, session isolation and crash reporting
- [ ] Load-test both FXServer and remote-play hosts separately
- [ ] Publish only after same-world PC/mobile tests pass

No public launch until authentication, persistence, moderation, backups, privacy, licensing, stability, session security and device/network testing are complete.
