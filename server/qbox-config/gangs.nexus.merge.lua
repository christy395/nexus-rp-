-- NEXUS RP supplemental Qbox gang definitions.
--
-- MERGE SNIPPET ONLY: copy these entries into qbx_core/shared/gangs.lua after
-- deploying Qbox. Do not replace the file and do not remove its required ['none']
-- entry or other upstream entries. Keep gang keys lower-case.
--
-- These are fictional roleplay community groups. Their names/ranks are neutral
-- role labels; this file does not implement activities, membership applications,
-- storage, territory or any gameplay permissions.

return {
['nexus_mafia'] = {
    label = 'NEXUS Family',
    grades = {
        [0] = { name = 'Associate' },
        [1] = { name = 'Member' },
        [2] = { name = 'Coordinator' },
        [3] = { name = 'Deputy Leader' },
        [4] = { name = 'Leader', isboss = true, bankAuth = true },
    },
},

['nexus_streetcrew'] = {
    label = 'NEXUS Street Crew',
    grades = {
        [0] = { name = 'Associate' },
        [1] = { name = 'Member' },
        [2] = { name = 'Senior Member' },
        [3] = { name = 'Deputy Leader' },
        [4] = { name = 'Leader', isboss = true, bankAuth = true },
    },
},

['nexus_racingclub'] = {
    label = 'NEXUS Racing Club',
    grades = {
        [0] = { name = 'Rookie' },
        [1] = { name = 'Driver' },
        [2] = { name = 'Senior Driver' },
        [3] = { name = 'Club Coordinator' },
        [4] = { name = 'Club Leader', isboss = true, bankAuth = true },
    },
},
}
