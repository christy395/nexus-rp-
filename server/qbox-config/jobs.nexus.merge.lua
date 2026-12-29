-- NEXUS RP supplemental Qbox job definitions.
--
-- IMPORTANT:
-- 1. This is a MERGE SNIPPET, not a standalone FXServer resource.
-- 2. Open qbx_core/shared/jobs.lua after deploying the Qbox txAdmin recipe.
-- 3. Copy ONLY these new entries into Qbox's existing returned table.
-- 4. Do not replace the file or delete built-in jobs such as unemployed, police,
--    ambulance, realestate, taxi, cardealer, mechanic, judge, lawyer and reporter.
-- 5. Keep grade numbers numeric. Keep salaries at 0 until the NEXUS economy is
--    tested and approved. Boss grades require bankAuth for supported society banking.
--
-- Qbox job names must be lower-case.

return {
['government'] = {
    label = 'NEXUS Government',
    defaultDuty = true,
    offDutyPay = false,
    grades = {
        [0] = { name = 'Civil Service Trainee', payment = 0 },
        [1] = { name = 'Civil Service Officer', payment = 0 },
        [2] = { name = 'Department Manager', payment = 0 },
        [3] = { name = 'Deputy Director', payment = 0 },
        [4] = { name = 'City Director', isboss = true, bankAuth = true, payment = 0 },
    },
},

['fib'] = {
    label = 'Federal Investigation Bureau',
    type = 'leo',
    defaultDuty = true,
    offDutyPay = false,
    grades = {
        [0] = { name = 'Trainee Agent', payment = 0 },
        [1] = { name = 'Agent', payment = 0 },
        [2] = { name = 'Senior Agent', payment = 0 },
        [3] = { name = 'Supervisor', payment = 0 },
        [4] = { name = 'Director', isboss = true, bankAuth = true, payment = 0 },
    },
},

['army'] = {
    label = 'NEXUS Defence Service',
    defaultDuty = true,
    offDutyPay = false,
    grades = {
        [0] = { name = 'Cadet', payment = 0 },
        [1] = { name = 'Service Member', payment = 0 },
        [2] = { name = 'Senior Specialist', payment = 0 },
        [3] = { name = 'Officer', payment = 0 },
        [4] = { name = 'Command Director', isboss = true, bankAuth = true, payment = 0 },
    },
},

['bank'] = {
    label = 'NEXUS City Bank',
    defaultDuty = true,
    offDutyPay = false,
    grades = {
        [0] = { name = 'Trainee', payment = 0 },
        [1] = { name = 'Bank Associate', payment = 0 },
        [2] = { name = 'Financial Advisor', payment = 0 },
        [3] = { name = 'Branch Manager', payment = 0 },
        [4] = { name = 'Bank Director', isboss = true, bankAuth = true, payment = 0 },
    },
},

['restaurant'] = {
    label = 'NEXUS Restaurants',
    defaultDuty = true,
    offDutyPay = false,
    grades = {
        [0] = { name = 'Trainee', payment = 0 },
        [1] = { name = 'Service Staff', payment = 0 },
        [2] = { name = 'Shift Supervisor', payment = 0 },
        [3] = { name = 'Restaurant Manager', payment = 0 },
        [4] = { name = 'Restaurant Owner', isboss = true, bankAuth = true, payment = 0 },
    },
},
}
