Config = {}

-- Full NEXUS RP organisation directory for the PC Qbox/FiveM design.
-- qbxJobs and qbxGangs map each entry to Qbox names.
-- Supplemental names are defined in server/qbox-config/*.merge.lua.
--
-- This resource is a catalogue/export only. It does not grant a player a job,
-- gang, bank access, staff permission, membership or rank.

Config.Organisations = {
    {
        id = 'government',
        name = 'NEXUS Government',
        category = 'government',
        type = 'job',
        qbxJobs = { 'government' },
        status = 'supplemental_qbox_job',
        summary = 'City administration, public offices, permits and community announcements.'
    },
    {
        id = 'doj',
        name = 'Department of Justice',
        category = 'government',
        type = 'job',
        qbxJobs = { 'lawyer', 'judge' },
        status = 'existing_qbox_jobs_require_customisation',
        summary = 'Legal representation, hearings and justice roleplay.'
    },
    {
        id = 'fib',
        name = 'Federal Investigation Bureau',
        category = 'public_service',
        type = 'job',
        qbxJobs = { 'fib' },
        status = 'supplemental_qbox_job',
        summary = 'A separate public-service department with its own recruitment and rank structure.'
    },
    {
        id = 'lspd',
        name = 'Los Santos Police Department',
        category = 'public_service',
        type = 'job',
        qbxJobs = { 'police' },
        status = 'existing_qbox_job_requires_nexus_configuration',
        summary = 'City public safety, patrol roleplay, dispatch and department administration.'
    },
    {
        id = 'ems',
        name = 'Emergency Medical Services',
        category = 'public_service',
        type = 'job',
        qbxJobs = { 'ambulance' },
        status = 'existing_qbox_job_requires_nexus_configuration',
        summary = 'Medical response, hospital roleplay, staff roster and patient-care game systems.'
    },
    {
        id = 'army',
        name = 'NEXUS Defence Service',
        category = 'public_service',
        type = 'job',
        qbxJobs = { 'army' },
        status = 'supplemental_qbox_job',
        summary = 'A structured defence and public-service roleplay organisation.'
    },
    {
        id = 'mechanic',
        name = 'Mechanic Service',
        category = 'business',
        type = 'job',
        qbxJobs = { 'mechanic' },
        status = 'existing_qbox_job_requires_nexus_configuration',
        summary = 'Vehicle service appointments, workshop roles and business management.'
    },
    {
        id = 'taxi',
        name = 'Taxi Service',
        category = 'business',
        type = 'job',
        qbxJobs = { 'taxi' },
        status = 'existing_qbox_job_requires_nexus_configuration',
        summary = 'Passenger transport, dispatch and driver progression.'
    },
    {
        id = 'news',
        name = 'NEXUS News Network',
        category = 'business',
        type = 'job',
        qbxJobs = { 'reporter' },
        status = 'existing_qbox_job_requires_nexus_configuration',
        summary = 'Journalism, interviews, public notices and community reporting.'
    },
    {
        id = 'real_estate',
        name = 'Real Estate Agency',
        category = 'business',
        type = 'job',
        qbxJobs = { 'realestate' },
        status = 'existing_qbox_job_requires_nexus_configuration',
        summary = 'Property viewings, listings and approved property-management roleplay.'
    },
    {
        id = 'dealership',
        name = 'Vehicle Dealership',
        category = 'business',
        type = 'job',
        qbxJobs = { 'cardealer' },
        status = 'existing_qbox_job_requires_nexus_configuration',
        summary = 'Vehicle showroom, sales roles and approved customer handovers.'
    },
    {
        id = 'bank',
        name = 'NEXUS City Bank',
        category = 'business',
        type = 'job',
        qbxJobs = { 'bank' },
        status = 'supplemental_qbox_job',
        summary = 'Bank staff, customer service and audited business-account roleplay.'
    },
    {
        id = 'restaurants',
        name = 'NEXUS Restaurants',
        category = 'business',
        type = 'job',
        qbxJobs = { 'restaurant' },
        status = 'supplemental_qbox_job',
        summary = 'Restaurant service, shift management and business operations.'
    },
    {
        id = 'mafia_family',
        name = 'NEXUS Family',
        category = 'fictional_crew',
        type = 'gang',
        qbxGangs = { 'nexus_mafia' },
        status = 'supplemental_qbox_gang',
        summary = 'A fictional roleplay group with member ranks and a leader structure.'
    },
    {
        id = 'street_crew',
        name = 'NEXUS Street Crew',
        category = 'fictional_crew',
        type = 'gang',
        qbxGangs = { 'nexus_streetcrew' },
        status = 'supplemental_qbox_gang',
        summary = 'A fictional crew for community storylines and group identity.'
    },
    {
        id = 'racing_club',
        name = 'NEXUS Racing Club',
        category = 'fictional_crew',
        type = 'gang',
        qbxGangs = { 'nexus_racingclub' },
        status = 'supplemental_qbox_gang',
        summary = 'A motorsport community with driver grades and organised events.'
    },
    {
        id = 'civilian',
        name = 'Civilian',
        category = 'civilian',
        type = 'job',
        qbxJobs = { 'unemployed' },
        status = 'existing_qbox_job',
        summary = 'The default character path for independent citizens and job seekers.'
    }
}

Config.Categories = {
    government = 'Government',
    public_service = 'Public Services',
    business = 'Legal Businesses',
    fictional_crew = 'Fictional Crews',
    civilian = 'Civilian'
}
