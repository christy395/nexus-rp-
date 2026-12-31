# Third-party software and assets

## LEONIDA

- Project: https://github.com/bridge-mind/leonida
- Upstream licence: MIT
- Upstream copyright: Copyright (c) 2026 BridgeMind
- NEXUS use: adapted seeded-random and performance-counter helper utilities in `game-client/src/engine/`; Three.js + Rapier + TypeScript + Vite were selected as the technical stack.
- Notice: `game-client/THIRD_PARTY_LEONIDA_LICENSE.txt`
- NEXUS changes: original city generation, touch controls, local profile, career catalogue, demo UI and life-simulation flow.

The MIT notice is retained for the adapted helper code. NEXUS does not import LEONIDA's full game systems or its setting/characters. No commercial game maps, characters, logos, music or other proprietary game assets are included.

## Dependency policy

Before adding third-party software or content, record its name, version, source, copyright owner, licence, required notices, modification status and redistribution/network-service obligations.

Do not import content from a commercial game or an unlicensed public repository. Public visibility on GitHub is not a substitute for a licence. Keep third-party licences and attribution notices alongside every approved dependency.
