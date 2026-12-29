# NEXUS RP mobile app

The mobile game experience is planned as a **remote-play client for the same GTA V + FiveM + Qbox server used by PC players**. This folder documents that client; the gameplay streaming implementation is not built yet.

- The phone must join the same NEXUS FXServer/Qbox world as PC players.
- The same GTA V map, players, organisations, jobs, characters, vehicles, properties, inventory, economy, events and server rules are required.
- The official FiveM game client runs on a remote Windows gaming PC, not inside the Android/iOS app.
- The phone receives the remote gameplay stream and sends touch/controller input to that PC session.
- PC can use higher local graphics quality; mobile can use lower stream resolution, bitrate and frame target, plus a lower remote graphics preset if needed.
- No separate mobile-only city or separate gameplay server is planned.

Read [Mobile Remote-Play Specification](../docs/MOBILE-REMOTE-PLAY.md) and [Stream quality profiles](DEVICE-PROFILES.md).

This is not implemented yet. Do not mark mobile play as working until pairing, remote session launch, streaming, controls, reconnection and same-server gameplay have been tested.
