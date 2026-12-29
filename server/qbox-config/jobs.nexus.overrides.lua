-- NEXUS RP overrides for EXISTING Qbox default job entries.
--
-- This file returns a table of replacement entries. It is NOT a resource and
-- must not be ensured. After a clean Qbox install, use it as a reference and
-- replace only the matching job entries inside qbx_core/shared/jobs.lua.
-- Preserve all other upstream jobs and the required 'unemployed' entry.
--
-- All payments are intentionally 0 until the server economy has been balanced.
-- Keep grade indexes numeric. Do not renumber existing grades after launch.

return {
    ['police'] = {
        label = 'NEXUS LSPD',
        type = 'leo',
        defaultDuty = true,
        offDutyPay = false,
        grades = {
            [0] = { name = 'Recruit', payment = 0 },
            [1] = { name = 'Officer', payment = 0 },
            [2] = { name = 'Senior Officer', payment = 0 },
            [3] = { name = 'Sergeant', payment = 0 },
            [4] = { name = 'Chief', isboss = true, bankAuth = true, payment = 0 },
        },
    },

    ['ambulance'] = {
        label = 'NEXUS EMS',
        type = 'ems',
        defaultDuty = true,
        offDutyPay = false,
        grades = {
            [0] = { name = 'Trainee', payment = 0 },
            [1] = { name = 'Paramedic', payment = 0 },
            [2] = { name = 'Senior Paramedic', payment = 0 },
            [3] = { name = 'Medical Supervisor', payment = 0 },
            [4] = { name = 'EMS Director', isboss = true, bankAuth = true, payment = 0 },
        },
    },

    ['mechanic'] = {
        label = 'NEXUS Mechanic Service',
        type = 'mechanic',
        defaultDuty = true,
        offDutyPay = false,
        grades = {
            [0] = { name = 'Apprentice', payment = 0 },
            [1] = { name = 'Mechanic', payment = 0 },
            [2] = { name = 'Senior Mechanic', payment = 0 },
            [3] = { name = 'Workshop Supervisor', payment = 0 },
            [4] = { name = 'Workshop Manager', isboss = true, bankAuth = true, payment = 0 },
        },
    },

    ['taxi'] = {
        label = 'NEXUS Taxi Service',
        defaultDuty = true,
        offDutyPay = false,
        grades = {
            [0] = { name = 'Trainee Driver', payment = 0 },
            [1] = { name = 'Driver', payment = 0 },
            [2] = { name = 'Senior Driver', payment = 0 },
            [3] = { name = 'Dispatch Supervisor', payment = 0 },
            [4] = { name = 'Taxi Manager', isboss = true, bankAuth = true, payment = 0 },
        },
    },

    ['reporter'] = {
        label = 'NEXUS News Network',
        defaultDuty = true,
        offDutyPay = false,
        grades = {
            [0] = { name = 'Trainee Journalist', payment = 0 },
            [1] = { name = 'Reporter', payment = 0 },
            [2] = { name = 'Senior Reporter', payment = 0 },
            [3] = { name = 'Editor', payment = 0 },
            [4] = { name = 'News Director', isboss = true, bankAuth = true, payment = 0 },
        },
    },

    ['realestate'] = {
        label = 'NEXUS Real Estate Agency',
        type = 'realestate',
        defaultDuty = true,
        offDutyPay = false,
        grades = {
            [0] = { name = 'Trainee Agent', payment = 0 },
            [1] = { name = 'Property Agent', payment = 0 },
            [2] = { name = 'Senior Agent', payment = 0 },
            [3] = { name = 'Broker', payment = 0 },
            [4] = { name = 'Agency Director', isboss = true, bankAuth = true, payment = 0 },
        },
    },

    ['cardealer'] = {
        label = 'NEXUS Vehicle Dealership',
        defaultDuty = true,
        offDutyPay = false,
        grades = {
            [0] = { name = 'Trainee Sales', payment = 0 },
            [1] = { name = 'Sales Associate', payment = 0 },
            [2] = { name = 'Senior Sales Associate', payment = 0 },
            [3] = { name = 'Finance Supervisor', payment = 0 },
            [4] = { name = 'Dealership Manager', isboss = true, bankAuth = true, payment = 0 },
        },
    },

    ['lawyer'] = {
        label = 'NEXUS Department of Justice',
        defaultDuty = true,
        offDutyPay = false,
        grades = {
            [0] = { name = 'Legal Trainee', payment = 0 },
            [1] = { name = 'Associate', payment = 0 },
            [2] = { name = 'Senior Counsel', payment = 0 },
            [3] = { name = 'Partner', payment = 0 },
            [4] = { name = 'Managing Partner', isboss = true, bankAuth = true, payment = 0 },
        },
    },

    ['judge'] = {
        label = 'NEXUS Judiciary',
        defaultDuty = true,
        offDutyPay = false,
        grades = {
            [0] = { name = 'Magistrate', payment = 0 },
            [1] = { name = 'Judge', payment = 0 },
            [2] = { name = 'Chief Justice', isboss = true, payment = 0 },
        },
    },
}
