Config = {}

-- Directory entries only. Map these to real Qbox jobs/gangs and permissions
-- in a later reviewed integration; this file grants no roles or privileges.
Config.Organisations = {
    { id = 'government', name = 'Government', category = 'government', type = 'job' },
    { id = 'doj', name = 'Department of Justice', category = 'government', type = 'job' },
    { id = 'fib', name = 'Federal Investigation Bureau', category = 'public_service', type = 'job' },
    { id = 'lspd', name = 'Los Santos Police Department', category = 'public_service', type = 'job' },
    { id = 'ems', name = 'Emergency Medical Services', category = 'public_service', type = 'job' },
    { id = 'army', name = 'Army', category = 'public_service', type = 'job' },
    { id = 'mechanic', name = 'Mechanic Service', category = 'business', type = 'job' },
    { id = 'taxi', name = 'Taxi Service', category = 'business', type = 'job' },
    { id = 'news', name = 'News Organisation', category = 'business', type = 'job' },
    { id = 'real_estate', name = 'Real Estate Agency', category = 'business', type = 'job' },
    { id = 'dealership', name = 'Vehicle Dealership', category = 'business', type = 'job' },
    { id = 'bank', name = 'Bank', category = 'business', type = 'job' },
    { id = 'restaurants', name = 'Restaurant Group', category = 'business', type = 'job' },
    { id = 'mafia_family', name = 'Mafia Family', category = 'fictional_crew', type = 'gang' },
    { id = 'street_crew', name = 'Street Crew', category = 'fictional_crew', type = 'gang' },
    { id = 'racing_club', name = 'Racing Club', category = 'fictional_crew', type = 'gang' },
    { id = 'civilian', name = 'Civilian', category = 'civilian', type = 'job' }
}
