# Firefight · The world fire

## The promise

A city is burning in every time zone. You have one station, a civilian calling from House 12 and a few dollars’ worth of equipment. By the end you run a network of fire departments and police units. You can still get out of the truck, kick through a rescue route with your axe, and carry someone home.

Career is a persistent game. Sandbox remains the place to experiment for free. All money is fictional. No real purchases, ads, daily deadlines, offline losses or required resets.

## First-launch cinematic

Each new career opens with a skippable, captioned in-engine sequence. The Ember Ring watches a coordinated launch from a rooftop. Fireballs rain over Earth before the camera descends into the player's burning Cedar district. The opening runs once, supports reduced motion and can be replayed from Graphics and controls.

## Save strategy

The public game uses separate named browser slots. Validate snapshots before committing, preserve the previous generation, detect stale tabs and let players keep a portable backup. Offer optional file mirroring for players using synced folders.

For account-based sync, deploy an authenticated save service before enabling it in the public game. Assign each player a private account and each career a unique slot. Require ownership checks, conditional revision writes and deterministic conflict handling. Keep versioned backups, test restoration and load-test checkpoint traffic. Give players an explicit choice when local and remote histories diverge. Keep offline play and JSON export available.

## First release and acceptance criteria

The current release includes these seven milestones, five optional rescues, 30 upgrade paths across the bench and stations, five neighborhood posts, five regional teams and Last Signal. The strategic cities run alongside the playable Cedar map. The final operation opens after ten clues. It requires containment at all five local sites and a transmission from the station desk.

1. Light all five Cedar incident sites alongside the station drill. Put every fire on the map. Players choose where to go. Nearby incidents spread and take damage together. Distant incidents stay at their last state until someone can intervene. This prevents a new player losing a district while learning to spray.
2. Save containment, partially cooled fires, deployment levels, police work, evidence and the final outcome. Keep old saves. A replacement call must never pay twice for one clear.
3. Give each of five additional cities its own fire meter, crew, police and threat timer. Manage them at the station. These are strategic locations initially. Each city has a walkable station street with separate fire and police counters. Cedar has a full playable district.
4. Let a crew fight a city's fire while the player responds elsewhere. After containment, a local patrol can stop the next arson attempt, collect evidence and protect that city. Unprotected cities can burn again. Rebuilding a crew must never be necessary after a setback.
5. Record where the fires started, where arrests occurred and how the cases connect. Give the player a final operation with explicit requirements. Once the ring is stopped, honor the victory. Continue with voluntary training, cleanup and goals.
6. Make the resident an optional side quest even while other fires burn. Never replace a carried person with a new dispatch. Reward rescue and suppression separately.
7. Offer vehicle, water, safety and equipment upgrade trees at the bench. Sell crew and policing improvements at local stations. Every purchase must affect the game, show its next value and survive a round trip through a save file.

## Chapters and reveals

| Chapter | What the player does | What they learn | Lasting reward |
| --- | --- | --- | --- |
| First response | Control the station fire, choose a neighborhood and find a survivor | Five unrelated sites share a dispatch code | Marked incident origins and the first leads |
| The supply trail | Set up a crew in a second city and protect a water source | Someone diverted emergency supplies just before ignition | A functioning regional department |
| The Ember Ring | Pair crews with police and intercept repeat offenders | The same group pays cells across the world | Cities stay safe after their cell is caught |
| The last broadcast | Resolve the origin sites, dismantle the regional cells and launch a coordinated intervention | A final order would restart the fires | Disable deliberate reignition globally |
| Recovery | Rebuild, run optional incidents, pursue rescue goals | Survivors return to restored neighborhoods | Continuing play without erasing progress |

Later narrative work will add named witnesses, short case scenes and optional investigations. Witness accounts provide shortcuts. Missing a rescue never makes the ending impossible. Police deal with suspects through investigation and arrest. The player stays focused on saving people.

## Upgrade design

The first column describes the early priorities. The last column is the future backlog. Avoid selling an effect until the relevant simulation exists.

| Branch | Early purchases | Later specialization |
| --- | --- | --- |
| Tools | Power, reach, coverage, wet time, portable monitor | Nozzle patterns, foam mixing, heat imaging, breach options |
| Firefighter | Running, recovery, protective clothing, axe speed | Carry harness, jump control, team rescue, medic certification |
| Engine | Speed, acceleration, steering, pump reach and pressure | Tank size, crew seats, outriggers, repair bay, auto-routing |
| Air | Cruise, climb, drop radius, refill time | Sling rescue, pilot training, formation drops, spotting |
| Water | Hydrant hose length, stream reach, crew pressure | Lake intakes, reservoirs, wells, pumps, city mains, redundancy |
| Crews | Individual city staffing, local suppression and contract payouts | Specialists, station expansion, linked mutual aid, schedules |
| Police | Local patrols, response training, interception rewards | Detectives, camera dispatch, cross-city coordination |
| City | Contracts, resident bonuses, protection and rebuilding | Hospitals, shelters, utilities, evacuation routes, tax base |

Keep the ten tools as visible milestones. Combine cheap frequent purchases with larger decisions. Show the actual shortfall up front. A higher level should improve a measured stat. Cap movement and cooldowns before they break controls. Uncapped economic growth needs cost and payout simulations before expanding the number range.

## Expansion milestones after the first release

### A. More people worth saving
- Four two-story houses now have staircases, front and rear doors and upper rescue windows. Next, let fire change which exits are usable. The depot worker, hiker, ranger, mechanic and House 12 resident are already playable.
- Add smoke-filled corridors, doors that can be cooled, trapped families, evacuation buses and temporary shelters. Carrying, throwing and walking out must all count once.
- Test dying while carrying, leaving during a rescue, clearing a district before evacuation and returning to a saved game.

### B. Water and logistics
- Add a free, unlimited low-power fallback. Better tools may consume tank water, but a dry truck cannot strand the player.
- Build a source network from hydrants to pumps to storage. Display flow, refill time and the bottleneck on the map. Automate refill routes after the player completes one manually.
- Add reservoir, river and coastal sources with separate upgrades. Make isolated forest operations a reason to invest in air support.

### C. Cities become places
- Turn the regional board into a world map with travel and remote dispatch. Build one distinct playable district at a time. Give each a recognizable hazard, resident quest and visible recovery state.
- Start with a harbor, a dry forest, a mountain settlement, an industrial corridor and a capital. Preserve deployed units, contracts, investigations and cleared neighborhoods during travel.
- Simulate distant cities with inexpensive scheduled events. Render only the current district. Test long sessions on integrated graphics before scaling up.

### D. Investigation and finale
- Add linked case cards with physical evidence, patrol reports and testimony. Let towers identify suspicious activity and show the next threat before dispatch.
- Offer a coordinated final mission where crews hold active districts while police disable the ring's network. A failed attempt preserves every previous arrest and upgrade.
- Postgame offers optional weekly-style scenarios available at any time, reconstruction contracts, cosmetic station improvements and a permanent record of rescued people. Never take away the ending.

## Balance and verification

Track time to the first purchase, crew, arrest and recovered city. Keep the first three tools near 45–90 seconds per ordinary incident. Make one useful improvement affordable after most early calls. Compare active response, automation and hybrid play over longer sessions. Check that saved patrols keep their cities safe, payouts happen once, no victory condition requires a missed side quest, and there is always a source of money. Run simulation tests, production builds and isolated browser checks for every release. Verify old backups before publishing.
