# Third-party software and assets

## GTA-RP roleplay-system reference

- Upstream: https://github.com/sjlehtonen/GTA-RP
- Reviewed ref: `master` at `c8fb5bf06c8c362309946c5bb14a997021dceffa`.
- GitHub repository metadata reports the ISC licence.
- Use in NEXUS: architecture and feature reference for characters, jobs, factions, housing, vehicles, inventory, phone/chat and event routing.
- No upstream GTA-RP source files or binaries are currently copied into NEXUS. The planned implementation is a clean adaptation into the existing NEXUS API and Android/PC client.
- The inspected upstream root `LICENSE.txt` contains a jBCrypt/.NET-port copyright notice. Review the upstream licensing files and provenance again before copying or adapting any source code; preserve every applicable notice.

## NEXUS-owned client code

The NEXUS city layout, rendering, controls, life-simulation systems, UI, mobile wrapper and original assets are maintained as NEXUS code. The rendering stack is TypeScript, Three.js, Rapier and Vite; it is developed independently by NEXUS.

## Dependency review

For every dependency or asset added later, record its name, version, source, copyright owner, licence, required notices, modification status, redistribution obligations and whether it is safe for the intended Android/PC distribution.

Public availability is not permission. Do not import content from a commercial game or an unlicensed repository.
