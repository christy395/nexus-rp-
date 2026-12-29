# NEXUS Qbox configuration snippets

These files are reference Lua tables for the Qbox shared configuration. They are not FXServer resources and must not be added as `ensure` lines.

- `jobs.nexus.merge.lua` → merge new supplemental job entries into `qbx_core/shared/jobs.lua`.
- `jobs.nexus.overrides.lua` → replace only matching existing stock job entries with the NEXUS labels/ranks shown, keeping unrelated Qbox defaults intact.
- `gangs.nexus.merge.lua` → merge the three NEXUS fictional group entries into `qbx_core/shared/gangs.lua`.

Always keep upstream Qbox defaults, particularly `unemployed` and `none`. Back up the original files before editing. Keep keys lowercase, grade numbers numeric, and do not renumber grades that saved characters may already use. Existing Qbox jobs should be edited in place, not duplicated.

See [the integration guide](../../docs/ORGANISATION-INTEGRATION.md) for exact steps, Qbox resource mapping and verification. Do not treat the directory as live until it is merged into a deployed Qbox server and tested.
