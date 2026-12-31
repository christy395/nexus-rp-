# NEXUS RP architecture

## Active game architecture

NEXUS RP uses the upstream Allworld browser game as its current playable foundation. The game is a web application with a Three.js 3D client and a Node.js/WebSocket game server.

```text
                 NEXUS RP portal / account services
                              |
                    Future verified identity adapter
                              |
                    Allworld game server + rules
                              |
                   Shared persistent life simulation
                          /           \
                         /             \
              Android browser       PC browser
              touch controls        keyboard / mouse
              3D scene              3D scene
```

Allworld remains a separately versioned upstream checkout at `game/allworld/`. The pinned revision and setup procedure are in [ALLWORLD-INTEGRATION.md](ALLWORLD-INTEGRATION.md).

## Client platforms

### Android

- Use the mobile browser / installable web-app experience provided by upstream Allworld.
- Use the upstream touch joystick, tap-to-move, camera gestures and contextual controls where supported.
- Adapt layouts to portrait/landscape, safe areas, keyboard entry and small screens.
- Profile on real low-, mid- and high-tier Android devices before setting graphics defaults.
- A native Android game APK is not provided by the current Allworld source. The separate Flutter companion prototype is not a gameplay client.

### PC

- Use a current desktop browser with WebGL support.
- Keyboard and mouse input are available for the 3D venue scenes and interface.
- Android and PC connect to the same authoritative Allworld server data when configured for the same deployment.

## Shared game authority

The Allworld server, not the browser, validates life actions and owns the saved game state. NEXUS-specific additions must follow that model:

- The browser may request a job shift, purchase, travel action or social action.
- The server checks eligibility, balances, limits and action receipts before changing state.
- The browser must never decide that a player has been paid or granted a property, rank or organisation permission.
- Use idempotent action identifiers, server-side validation, rate limits and audit records for NEXUS additions.

## NEXUS portal and identity boundary

The current NEXUS portal/API and Allworld's account/device-session model are separate systems. There is no completed single sign-on, shared character identifier or automatic migration yet.

Before connecting them:

1. Define which service owns the canonical NEXUS account and character identifiers.
2. Add a server-to-server identity adapter with short-lived signed tokens.
3. Map a NEXUS account to an Allworld life without accepting a browser-supplied user ID as proof.
4. Design account deletion, export, recovery, session revocation and conflict handling.
5. Test that no token, password or service secret appears in browser code or logs.

Do not duplicate character cash, inventory or progression in both databases. Pick one authoritative owner for each game record.

## Performance and graphics

Allworld renders the city and walkable venues in Three.js. Its upstream implementation documents on-demand rendering, lazy-loaded scenes/content, lower-detail geometry and touch-specific interaction. Those are useful foundations, not proof of a fixed frame rate on a particular phone.

NEXUS performance gates:

- Measure median and 95th-percentile frame time, memory, download size, input latency and battery drain.
- Test at least one lower-end Android device before choosing the default quality tier.
- Load city scenes and optional content only when needed.
- Preserve a reduced-motion option and a lower-quality fallback.
- Avoid claiming "GTA 6 graphics", guaranteed 60 FPS or low lag until measured on target devices.
- Keep server latency and client rendering performance as separate measurements.

## Multiplayer and capacity

Allworld includes a Node server and WebSocket-based multiplayer features. Its reference documents important production limitations, including storage and moderation gaps and unverified public-host load. The current NEXUS API is not a substitute for the authoritative game server.

The long-term 500-player goal is not a supported capacity claim. Before any public capacity statement, run repeatable load tests against the exact chosen deployment and measure action latency, socket stability, persistence, memory, CPU and recovery after restart.

## NEXUS roleplay extensions

Add NEXUS systems as server-validated features compatible with Allworld's life-simulation design:

- Civic departments and elected community roles.
- Medical and wellbeing service.
- Fire and rescue service.
- Transport, taxi, vehicle maintenance and logistics careers.
- Education, campus clubs, news, housing and hospitality.
- Player-run shops, businesses, events, properties and progression.

The [organisation catalogue](ORGANISATIONS.md) labels these as planned additions; it does not claim they already exist in upstream Allworld.

## Legacy files

The old `server/`, Qbox configuration, FiveM and remote-play specifications are retained for historical reference only. They are not part of the active NEXUS game architecture.
