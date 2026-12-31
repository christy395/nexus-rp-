# NEXUS RP game source

The active game foundation is the upstream [Allworld](https://github.com/kromate/joinallworld) browser-based 3D life simulator.

The large upstream checkout is deliberately not copied into this repository. Run this from the NEXUS RP repository root:

```sh
node scripts/setup-allworld.mjs
cd game/allworld
npm install
npm run dev
```

The setup script fetches a pinned upstream commit. The downloaded `game/allworld/` folder is ignored by Git so upstream source and its AGPL licence are not accidentally relabelled as NEXUS's MIT-licensed files.

Read [the integration notes](../docs/ALLWORLD-INTEGRATION.md) before modifying or hosting the game. Allworld currently runs in a browser; this does not create a native Android APK or connect the existing NEXUS account portal automatically.
