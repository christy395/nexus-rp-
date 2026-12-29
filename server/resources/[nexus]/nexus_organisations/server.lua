local function findOrganisation(id)
    for _, organisation in ipairs(Config.Organisations) do
        if organisation.id == id then
            return organisation
        end
    end
    return nil
end

exports('GetOrganisations', function()
    return Config.Organisations
end)

exports('GetOrganisation', function(id)
    if type(id) ~= 'string' then
        return nil
    end
    return findOrganisation(id)
end)

print(('[nexus_organisations] Loaded %d directory entries.'):format(#Config.Organisations))
