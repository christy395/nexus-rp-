# NEXUS RP organisations — full catalogue

This is the complete organisation roster planned for the current NEXUS RP game. **All 17 entries are in the current project catalogue.** This does not mean they are already playable on a live server: the repository includes directory data and supplemental Qbox configuration snippets, while the server still needs a deployed Qbox instance, a merge of those snippets into Qbox's shared configuration, compatible gameplay resources and testing.

## Government

| Organisation | Qbox job key | Intended game systems |
|---|---|---|
| NEXUS Government | `government` (supplemental) | City administration, permits, public notices and departments |
| Department of Justice (DOJ) | `lawyer`, `judge` (Qbox defaults) | Legal representation, hearings and court roleplay |

## Public services

| Organisation | Qbox job key | Intended game systems |
|---|---|---|
| Federal Investigation Bureau (FIB) | `fib` (supplemental) | Recruitment, ranks and case administration |
| Los Santos Police Department (LSPD) | `police` (Qbox default) | Public safety, patrol roleplay, dispatch and department management |
| Emergency Medical Services (EMS) | `ambulance` (Qbox default) | Emergency response, hospital and recovery game systems |
| NEXUS Defence Service | `army` (supplemental) | Public-service roleplay, training and roster |

## Legal businesses

| Organisation | Qbox job key | Intended game systems |
|---|---|---|
| Mechanic Service | `mechanic` (Qbox default) | Vehicle service appointments and workshop roles |
| Taxi Service | `taxi` (Qbox default) | Passenger transport and dispatch |
| NEXUS News Network | `reporter` (Qbox default) | Journalism, interviews and city notices |
| Real Estate Agency | `realestate` (Qbox default) | Property listings and viewing roleplay |
| Vehicle Dealership | `cardealer` (Qbox default) | Showroom and sales roleplay |
| NEXUS City Bank | `bank` (supplemental) | Bank staff and audited business-account roleplay |
| NEXUS Restaurants | `restaurant` (supplemental) | Restaurant shifts and business operations |

## Fictional crews

| Organisation | Qbox gang key | Intended game systems |
|---|---|---|
| NEXUS Family | `nexus_mafia` (supplemental) | Fictional group identity, roster and ranks |
| NEXUS Street Crew | `nexus_streetcrew` (supplemental) | Fictional group identity, roster and ranks |
| NEXUS Racing Club | `nexus_racingclub` (supplemental) | Driver grades and community race events |

## Civilian

| Organisation | Qbox job key | Intended game systems |
|---|---|---|
| Civilian | `unemployed` (Qbox default) | Independent citizen, job seeking and free-roam roleplay |

## Standard rank model

For supplemental jobs, the starter ladder is trainee / member / senior / deputy / leader. Each department can rename and expand grades to fit its roleplay rules. Existing Qbox jobs retain their upstream grade numbers unless the server owner deliberately changes them. Fictional crew ranks use neutral role labels.

## Qbox implementation notes

- Qbox core already supports multi-job and multi-gang characters. Server convars set the maximum number of jobs and gangs per player.
- The official Qbox core includes default jobs such as police, ambulance, realestate, taxi, cardealer, mechanic, judge, lawyer and reporter. Configure those existing keys instead of duplicating them.
- Supplemental definitions for Government, FIB, Defence Service, Bank and Restaurants are in `server/qbox-config/jobs.nexus.merge.lua`.
- Supplemental fictional crew definitions are in `server/qbox-config/gangs.nexus.merge.lua`.
- These files are merge snippets, not standalone resources. Copy only their entries into the existing `qbx_core/shared/jobs.lua` and `qbx_core/shared/gangs.lua` returned tables. Keep required default entries such as `unemployed` and `none`.
- Boss/society banking requires a compatible banking resource and correct boss-grade configuration. The supplemental snippets set `bankAuth = true` on boss grades.
- Salaries in the supplemental snippets are deliberately zero until the NEXUS economy has been balanced and tested.
- The organisation directory does not itself create recruitment UI, leader panels, duty systems, salaries, business accounts, roster persistence or player permissions.
- Organisation leaders must never automatically receive technical server-admin permissions.

## Where the implementation lives

- Directory metadata: `server/resources/[nexus]/nexus_organisations/config.lua`
- Directory exports: `server/resources/[nexus]/nexus_organisations/server.lua`
- Supplemental jobs: `server/qbox-config/jobs.nexus.merge.lua`
- Supplemental gangs: `server/qbox-config/gangs.nexus.merge.lua`
- Setup and verification: `docs/ORGANISATION-INTEGRATION.md`

## Current implementation truth

- **Catalogue:** 17 organisations defined in NEXUS project configuration.
- **Qbox job snippets:** Five additional job definitions are supplied as merge entries.
- **Qbox gang snippets:** Three fictional group definitions are supplied as merge entries.
- **Existing Qbox jobs:** LSPD, EMS, Mechanic, Taxi, News, Real Estate, Dealership, DOJ-related roles and Civilian are mapped to upstream job keys and need NEXUS-specific review/configuration.
- **Live status:** None are verified as active in a deployed NEXUS server yet.
