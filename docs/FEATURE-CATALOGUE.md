# NEXUS RP — Public Feature Catalogue

**Status:** Design catalogue. A listed feature is planned unless the repository explicitly identifies a working implementation and it has been verified in a deployed test environment.

## Player experience
- Account registration and sign-in
- Character creation, selection and saved profiles
- Introductory tutorial and roleplay rules
- Character progression, reputation and skills
- Player support, announcements and community events

## Shared world
- One authoritative FXServer + Qbox world
- PC access through the official FiveM PC client
- Intended mobile remote play into the same session
- Shared players, locations, jobs, organisations, vehicles, properties and economy
- Server-authoritative character, inventory, money and permission state

## Careers and organisations
See [ORGANISATIONS.md](ORGANISATIONS.md) for the complete 17-entry catalogue. Planned categories include government, justice, public services, legal businesses, fictional crews and civilian life.

## Economy and assets
- Balanced in-game currency and transactions
- Employment and business activity
- Banking and audited business accounts
- Vehicle ownership, dealerships, garages and repair
- Property listings, ownership and housing
- Inventory and persistent character assets

These systems require compatible resources, persistence, permissions, economy design and testing.

## Mobile remote-play
- Secure account sign-in and session pairing
- Remote Windows session assignment and isolation
- Video/audio streaming and touch/controller input
- Text entry, chat and audio routing
- Adaptive stream quality and reconnect handling

The streaming stack, session broker, remote host pool and input bridge are not implemented yet. A phone is not a native FiveM/Qbox runtime.

## Operations and trust
- Staff roles separated from in-game organisation ranks
- Reports, moderation and appeals
- Audit logging and restricted admin tools
- Backups, monitoring, recovery and incident response
- Privacy, licensing and security review
- Load tests for game server and remote-play hosts independently

## Capacity statement
No specific concurrent-player capacity is currently verified. Capacity must be published only after measured load tests with the production resource set, database, network and expected client mix.
