# NEXUS RP — next feature priorities

This roadmap keeps the game focused on a polished, persistent city-life roleplay experience. Each item must be implemented against server-owned player data before it is called live.

## Priority 1 — Make the online session dependable
- Test sign-in, character creation, join/leave, reconnect and nearby-player rendering on two Android devices and a desktop browser.
- Smooth remote-player movement and recover cleanly after a network drop or app resume.
- Add an online player list, safe text chat controls, mute/block/report actions and staff moderation tools.

## Priority 2 — Make city-life features genuinely persistent
- Replace local demo careers with the Cloudflare job catalogue and server-validated shift start/completion/rewards.
- Connect faction applications, level requirements, membership, ranks and organisation shifts to the in-game menus.
- Connect family creation, membership, applications and family management to the existing service.
- Sync character level, XP, cash, bank and progression to the HUD from the server; never trust browser-supplied balances.

## Priority 3 — Expand the character experience
- Character appearance presets, clothing, saved outfits and identity card.
- Inventory for ordinary roleplay items, documents, keys and work tools.
- Tutorial, roleplay rules, daily activity checklist, achievements and career progression.
- Profile privacy controls, player reports, account recovery and deletion/data export.

## Priority 4 — Build a more convincing city
- Stream district chunks instead of loading the entire world at startup.
- Add original interiors, public transport, walkable public buildings, better road layouts and city landmarks.
- Add traffic and non-player residents only after measuring mobile frame time and memory.
- Add original vehicle models, then driving physics, garages and server-backed ownership.
- Add homes, rentals and businesses as real server-backed systems, not local purchases.

## Priority 5 — Quality, trust and scale
- Measure startup time, frame-time percentiles, memory and heat on low-, mid- and high-range Android phones.
- Add automated API/room tests, backup/restore drills, abuse protection and operational monitoring.
- Load-test the deployed service, identify hot spots and shard city rooms if needed before raising the configured player limit.

## Capacity rule

The current Worker admission limit defaults to 200, but that value is not a performance result. The 500-player target remains unverified until a repeatable load test proves it with representative Android and PC clients.
