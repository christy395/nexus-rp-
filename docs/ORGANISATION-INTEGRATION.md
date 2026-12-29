# NEXUS organisation integration with Qbox

## What Qbox already provides

Qbox's current core has built-in multicharacter, multi-job/multi-gang, a connection queue and persistent player vehicles. Jobs and gangs are defined in `qbx_core/shared/jobs.lua` and `qbx_core/shared/gangs.lua`. The Qbox server configuration guide requires lower-case keys and numeric grade indexes. Keep `unemployed` and `none`; do not replace the Qbox files wholesale.

Official references:
- [Qbox server setup and job/gang configuration](https://docs.qbox.re/migrating/server-setup)
- [Qbox resource equivalents](https://docs.qbox.re/migrating/resources)
- [Qbox core](https://github.com/Qbox-project/qbx_core)

## Files in this repository

- `server/qbox-config/jobs.nexus.merge.lua` — five new supplemental job definitions.
- `server/qbox-config/jobs.nexus.overrides.lua` — reference replacements for existing Qbox job entries used by NEXUS.
- `server/qbox-config/gangs.nexus.merge.lua` — three new fictional group definitions.
- `server/resources/[nexus]/nexus_organisations` — directory exports and Qbox key mapping.

These are valid Lua reference tables, not standalone resources; do not add them as `ensure` lines. Merge only the supplemental entries into Qbox's existing returned tables. For `jobs.nexus.overrides.lua`, replace only the matching existing job entries after reviewing the stock resource dependencies; do not replace the entire jobs file.

## Merge steps

1. Install Qbox through txAdmin's **Popular Recipes → Qbox Framework** recipe.
2. Start the clean server once and confirm that a character can be created and spawned.
3. Back up the original `qbx_core/shared/jobs.lua` and `qbx_core/shared/gangs.lua`.
4. In `jobs.lua`, preserve every original key and paste the entries returned by `jobs.nexus.merge.lua` inside the existing returned table, before its final closing brace.
5. Review `jobs.nexus.overrides.lua`. Replace only the matching stock entries (`police`, `ambulance`, `mechanic`, `taxi`, `reporter`, `realestate`, `cardealer`, `lawyer`, `judge`) in `jobs.lua`; leave unrelated Qbox jobs intact.
6. In `gangs.lua`, preserve the required `none` entry and all upstream gangs; add the entries from `gangs.nexus.merge.lua` inside the existing returned table.
7. For existing Qbox jobs, the supplied override table changes the NEXUS labels/ranks for:
   - `police` → NEXUS LSPD
   - `ambulance` → NEXUS EMS
   - `mechanic` → NEXUS Mechanic Service
   - `taxi` → NEXUS Taxi Service
   - `reporter` → NEXUS News Network
   - `realestate` → NEXUS Real Estate Agency
   - `cardealer` → NEXUS Vehicle Dealership
   - `lawyer` and `judge` → DOJ roles
8. Add `ensure nexus_organisations` only after Qbox and its dependencies have started.
9. Restart the private server and check console logs for errors. Test that an authorised test admin can assign a test character an organisation job/gang using Qbox's own admin workflow.
10. Verify that compatible management/banking resources recognise boss grades and bank access. Do not expose business accounts until permissions and audit logs have been tested.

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

The configuration tables define names, labels and rank structures. Qbox supplies a set of framework features and first-party resource equivalents, but this does not install every organisation's complete gameplay. Examples from the official Qbox resource-equivalents list include `qbx_police`, `qbx_ambulancejob` / `qbx_medical`, `qbx_mechanicjob`, `qbx_taxijob`, `qbx_newsjob`, `qbx_properties`, `qbx_vehicleshop`, `qbx_garages`, `qbx_management` and compatible banking. Review the current upstream list, licences and compatibility before enabling resources. Recruitment applications, special departments, restaurant gameplay and any NEXUS-only management features may still need custom resources.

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
