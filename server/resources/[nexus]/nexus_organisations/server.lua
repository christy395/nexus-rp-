local function findOrganisation(id)
    if type(id) ~= 'string' then
        return nil
    end

    for _, organisation in ipairs(Config.Organisations) do
        if organisation.id == id then
            return organisation
        end
    end

    return nil
end

local function getOrganisationsByCategory(category)
    if type(category) ~= 'string' then
        return {}
    end

    local matches = {}
    for _, organisation in ipairs(Config.Organisations) do
        if organisation.category == category then
            matches[#matches + 1] = organisation
        end
    end

    return matches
end

exports('GetOrganisations', function()
    return Config.Organisations
end)

exports('GetOrganisation', function(id)
    return findOrganisation(id)
end)

exports('GetOrganisationsByCategory', function(category)
    return getOrganisationsByCategory(category)
end)

print(('[nexus_organisations] Loaded %d NEXUS RP organisation directory entries.'):format(#Config.Organisations))
