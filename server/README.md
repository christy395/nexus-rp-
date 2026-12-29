# NEXUS RP PC server — Qbox + FiveM

## Components
- GTA V: the PC game players own and run.
- FiveM: the multiplayer client/platform.
- FXServer: the dedicated server runtime.
- txAdmin: the management/deployment panel included with FXServer.
- Qbox: the roleplay framework installed through its maintained txAdmin recipe.
- MariaDB: database engine required by Qbox.

Qbox is not a standalone game and is not the Android/iOS client.

## Setup sequence
1. Provision a dedicated Windows or Linux server with adequate CPU, RAM, NVMe storage and network capacity for the expected player count.
2. Install a current recommended FXServer artifact from Cfx.re's official setup guide.
3. Start FXServer in monitor mode to open txAdmin and link the server owner's Cfx.re account.
4. Install MariaDB **10.9.0 or newer**. Qbox's current installation guide recommends MariaDB 12.3 LTS for new installs. Do not use XAMPP or MySQL for this Qbox setup.
5. In txAdmin's recipe deployer select **Popular Recipes → Qbox Framework**.
6. Supply a new dedicated database and the server registration key when prompted.
7. Confirm required resources start without errors.
8. Copy this repository's NEXUS resource into the deployed server's resources directory.
9. Add `ensure nexus_organisations` after Qbox and its dependencies.
10. Test privately before opening the server publicly.

Official guides:
- [Qbox installation](https://docs.qbox.re/installation)
- [FXServer setup](https://docs.fivem.net/docs/getting-started/setup-fivem-server/)
- [txAdmin](https://docs.fivem.net/docs/resources/txAdmin/)
- [qbx_core](https://github.com/Qbox-project/qbx_core)

## Resource installation
Copy `resources/[nexus]/nexus_organisations` into the server's resources directory, then add:

```cfg
ensure nexus_organisations
```

This resource is a starter directory/config. It does not yet create Qbox jobs, gangs, rank permissions, salaries or organisation storage.

## Secrets and production
- Keep the real `server.cfg` out of Git.
- Store the Cfx.re server key and MariaDB credentials outside the repository.
- Restrict txAdmin access and use a strong unique password.
- Back up database and server data before each upgrade.
- Keep separate development and production server profiles.
