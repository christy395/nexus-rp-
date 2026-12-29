# Contributing to NEXUS RP

1. Keep the PC Qbox/FiveM server and native mobile game as separate clients.
2. Keep NEXUS customisations in resources under `server/resources/[nexus]/`; avoid modifying Qbox core for routine configuration.
3. Never commit secrets, licence keys, database credentials, player records or production server data.
4. Mobile performance must adapt to differences in GPU, memory, display refresh rate and graphics API.
5. Document third-party dependencies and licences in `THIRD_PARTY.md`.
6. Test changes on a private development server before production.

Pull requests should explain behaviour changed, tests performed and migration steps.
