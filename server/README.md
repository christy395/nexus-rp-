# Legacy server files — not the active NEXUS RP runtime

The files under `server/` and `server/qbox-config/` are retained as historical project material only.

**Current NEXUS RP foundation:** [Allworld browser-based 3D life simulation](../docs/ALLWORLD-INTEGRATION.md).

Do not follow the former FXServer, Qbox, MariaDB, txAdmin or FiveM setup steps for the current project. The active local game setup is:

```sh
node scripts/setup-allworld.mjs
cd game/allworld
npm install
npm run dev
```

The old resource definitions and configuration examples are not connected to Allworld and are not playable NEXUS organisations.
