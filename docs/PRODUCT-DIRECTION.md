# NEXUS RP product direction

**Decision:** Build an original Android + PC city-life roleplay game. Grand RP is used only as a broad genre reference for permissible everyday-life features.

## Selected technical foundation

NEXUS maintains its own TypeScript + Three.js + Rapier + Vite client and Flutter Android wrapper. The LEONIDA-derived helper implementations have been replaced with NEXUS-owned utilities; no LEONIDA package or runtime dependency is used.

The gameplay-system reference is [sjlehtonen/GTA-RP](https://github.com/sjlehtonen/GTA-RP). Its multi-character, career, housing, vehicle, inventory, phone and chat domains inform NEXUS feature design. The source itself targets GTA-MP/GT-MP, C#/.NET Framework 4.5.2 and MySQL, so its server code cannot run in the Android app. NEXUS reimplements compatible domain behavior in TypeScript and Cloudflare services.

## Broad feature reference

NEXUS's original feature target includes:

- Character creation, profiles, levels, skills and progression.
- Civilian careers, shift tasks and community/public-service roles.
- Homes, rentals, furnishing, property listings and businesses.
- Vehicle ownership, city transport, taxi, garages and maintenance.
- Shops, markets, hospitality and player-run businesses.
- Community organisations, clubs, education, news and events.
- Friends, groups, text messaging, public notices and social tools.
- A virtual-dollar economy with server-validated transactions.
- Account security, player support, moderation and admin operations.

These are broad roleplay-game ideas, not permission to reproduce another game's expression or implementation.

## Intellectual-property boundary

NEXUS must create its own city, maps, characters, names, models, textures, sounds, animations, UI layouts, story text and branding. Do not copy or extract commercial game assets, source code, data files or branding. Do not import source from a public repository without checking the actual licence.

A similarly named public GitHub project is not an authorised source release merely because it is public. The inspected dannywise093-crypto/Grand-City-Mobile-RP-UE5 repository has no root LICENSE file, so its reuse terms are not established. NEXUS does not import it.

## Content scope

NEXUS focuses on civilian, civic, business, transport, home, education, social and community-life systems. The game plan excludes violent gameplay and gambling mechanics.

## Current implementation truth

The repository contains the first local 3D city-life prototype, a Flutter companion/launcher prototype and a Node.js API starter. The 3D prototype has local movement, touch controls, city markers, a demo profile, starter careers and preview panels. It is not yet an online multiplayer world, a connected account system or a native Android gameplay APK.
