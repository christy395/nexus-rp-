# NEXUS Qbox configuration snippets

These files contain supplemental entries to merge into Qbox's existing shared configuration. They are not FXServer resources and must not be added as `ensure` lines.

- `jobs.nexus.merge.lua` → merge the entries into `qbx_core/shared/jobs.lua`
- `gangs.nexus.merge.lua` → merge the entries into `qbx_core/shared/gangs.lua`

Always keep upstream Qbox defaults, particularly `unemployed` and `none`. Back up the original files before editing. Keep keys lowercase, grade numbers numeric, and do not renumber grades that saved characters may already use. Existing Qbox job names should be edited in place, not duplicated.

See [the integration guide](../../docs/ORGANISATION-INTEGRATION.md) for exact steps, mapping and verification. Do not treat the directory as live until it is merged into a deployed Qbox server and tested.
