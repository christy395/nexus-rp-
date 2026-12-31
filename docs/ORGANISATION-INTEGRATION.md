# NEXUS RP organisation integration

Organisations will be built as original NEXUS game systems. They are not mapped to an external roleplay framework.

## Data model

Each organisation should define a stable ID, display name, category, description, application requirements, member roster, membership state, rank definitions, server-side permissions, schedules, activity history, optional pay policy and announcement feed.

## Security rules

The server must validate every application, recruitment decision, promotion, removal, permission check and payout. The client may display a roster but must not grant a rank or change a balance. Manager tools need least-privilege permissions, rate limits and audit events.

## Implementation order

Start with one civilian/community organisation, write its API and persistence tests, then generalise the model before adding more departments. Keep organisation membership separate from technical staff/admin access.

All roles in [ORGANISATIONS.md](ORGANISATIONS.md) are planned catalogue entries until implementation and testing are complete.
