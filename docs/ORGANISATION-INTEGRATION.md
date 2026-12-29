# NEXUS organisation integration with Qbox

## What Qbox already provides

Qbox's current core has built-in multicharacter, multi-job/multi-gang, a connection queue and persistent player vehicles. Jobs and gangs are defined in `qbx_core/shared/jobs.lua` and `qbx_core/shared/gangs.lua`. The Qbox server configuration guide requires lower-case keys and numeric grade indexes. Keep `unemployed` and `none`; do not replace the Qbox files wholesale.

Official references:
- [Qbox server setup and job/gang configuration](https://docs.qbox.re/migrating/server-setup)
- [Qbox resource equivalents](https://docs.qbox.re/migrating/resources)
- [Qbox core](https://github.com/Qbox-project/qbx_core)

## Files in this repository

- `server/qbox-config/jobs.nexus.merge.lua` — new supplemental job definitions.
- `server/qbox-config/gangs.nexus.merge.lua` — new fictional group definitions.
- `server/resources/[nexus]/nexus_organisations` — directory exports and Qbox key mapping.

The snippets are not standalone resources and must not be added as `ensure` lines. They are entries to merge into the existing Qbox returned tables after a clean Qbox installation.

## Merge steps

1. Install Qbox through txAdmin's **Popular Recipes → Qbox Framework** recipe.
2. Start the clean server once and confirm that a character can be created and spawned.
3. Back up the original `qbx_core/shared/jobs.lua` and `qbx_core/shared/gangs.lua`.
4. In `jobs.lua`, preserve every original key and paste the new entries from `jobs.nexus.merge.lua` inside the existing returned table, before its final closing brace.
5. In `gangs.lua`, preserve the required `none` entry and all upstream gangs; add entries from `gangs.nexus.merge.lua` inside the existing returned table.
6. For existing Qbox jobs, change their labels/grades only after reviewing dependencies:
   - `police` → NEXUS LSPD
   - `ambulance` → NEXUS EMS
   - `mechanic` → NEXUS Mechanic Service
   - `taxi` → NEXUS Taxi Service
   - `reporter` → NEXUS News Network
   - `realestate` → NEXUS Real Estate Agency
   - `cardealer` → NEXUS Vehicle Dealership
   - `lawyer` and `judge` → DOJ roles
7. Add `ensure nexus_organisations` only after Qbox and its dependencies have started.
8. Restart the private server and check console logs for errors. Test that a server admin can assign a test character an organisation job/gang using Qbox's own admin workflow.
9. Verify that the compatible management/banking resources recognise boss grades and bank access. Do not expose business accounts until permissions and audit logs have been tested.

## Important configuration notes

- Use numeric grade keys such as `[0]`, not quoted strings.
- Job and gang keys must be lower-case.
- Boss job grades need `bankAuth = true` where the selected bank resource relies on that field.
- Do not renumber existing grades after players have saved those grade numbers.
- Qbox supports multiple jobs/gangs, but the maximum per player is controlled by its convars. Set this intentionally and test the player experience.
- Additional law-enforcement jobs such as `fib` may need to be included in the `inventory:police` configuration if they need police-specific inventory/evidence features. Follow the Qbox/ox_inventory docs for the exact deployed config file.
- Keep job salaries at zero in the starter snippets. Set wages only after the economy has been balanced.
- Never give organisation leaders `group.admin`, `group.mod` or other technical server permissions merely because they are bosses.

## What this does not install

The merge snippets define names, labels and rank structures. They do not install complete police, EMS, business, phone, housing, dealership, bank or organisation-management gameplay. Select Qbox-compatible resources from the official resource-equivalents list, review their licences and security, then configure and test them. Custom NEXUS-only features need separate resources.

## Verification checklist

- [ ] Qbox clean install boots without script errors.
- [ ] All new jobs load.
- [ ] All new gangs load.
- [ ] Required default keys remain intact.
- [ ] Existing Qbox jobs still work with their official resources.
- [ ] New job and gang grades can be assigned to test characters.
- [ ] Organisation catalogue exports return all entries.
- [ ] Boss management and banking permissions are restricted and audited.
- [ ] Salaries, economy and persistence are tested before public launch.
