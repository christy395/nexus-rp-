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
4. Install MariaDB **10.9.0 or newer**. Qbox's current installation guide recommends MariaDB 12.3 LTS for new installs.
5. In txAdmin's recipe deployer select **Popular Recipes → Qbox Framework**.
6. Supply a new dedicated database and the server registration key when prompted.
7. Confirm the clean Qbox resources start without errors. Create a test character and verify spawn/inventory before adding NEXUS resources.
8. Back up the clean Qbox `qbx_core/shared/jobs.lua` and `qbx_core/shared/gangs.lua` files.
9. Follow [NEXUS organisation integration](../docs/ORGANISATION-INTEGRATION.md) to merge only the supplemental entries into the existing Qbox returned tables. Do not replace those files.
10. Copy this repository's `resources/[nexus]/nexus_organisations` folder into the server resources directory.
11. Add `ensure nexus_organisations` after Qbox and its dependencies.
12. Restart the private server and verify all jobs, gangs and resources before inviting players.

## NEXUS organisation files
- `qbox-config/jobs.nexus.merge.lua`: supplemental Government, FIB, Defence Service, Bank and Restaurant jobs.
- `qbox-config/jobs.nexus.overrides.lua`: NEXUS labels/rank overrides for selected existing Qbox jobs.
- `qbox-config/gangs.nexus.merge.lua`: supplemental fictional group definitions.
- `resources/[nexus]/nexus_organisations`: 17-entry catalogue with Qbox key mappings and server exports.

These are starter definitions. The catalogue does not install complete job gameplay, recruitment interfaces, management tablets, business accounts or live membership records. Existing Qbox jobs such as police, ambulance, mechanic, taxi, reporter, realestate, cardealer, lawyer and judge should be configured in-place rather than duplicated.

## Official guides
- [Qbox installation](https://docs.qbox.re/installation)
- [Qbox server setup and job/gang configuration](https://docs.qbox.re/migrating/server-setup)
- [Qbox resource equivalents](https://docs.qbox.re/migrating/resources)
- [FXServer setup](https://docs.fivem.net/docs/getting-started/setup-fivem-server/)
- [txAdmin](https://docs.fivem.net/docs/resources/txAdmin/)
- [qbx_core](https://github.com/Qbox-project/qbx_core)

## Secrets and production
- Keep the real `server.cfg` out of Git.
- Store the Cfx.re server key and MariaDB credentials outside the repository.
- Restrict txAdmin access and use a strong unique password.
- Back up database and server data before each upgrade.
- Keep separate development and production server profiles.
