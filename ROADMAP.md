# Firehouse development plan

## Current direction · Clear Cedar

Prioritize the opening, visible cleanup, blocks and upgrade pacing from the [player review](CAMPAIGN.md#player-review-and-implementation-backlog--4683392). Preserve existing careers and introduce regional management later. Verify timing with fresh players before treating the targets as achieved.

## Longer-term direction · The world fire

The detailed milestone plan is in [CAMPAIGN.md](./CAMPAIGN.md). Keep the short, hands-on rescue loop inside a much longer strategy game. Every district can burn, a crew can take over work the player has mastered, and the investigation changes which fires can come back. Keep Sandbox independent.

The long-term game combines a free building sandbox with a career that grows from improvised firefighting to managing a regional rescue service. The two modes share the same world and controls. Keep a fast route into free play for people who want to experiment. Keep purchases and progression local, with no paid content.

## Playable now

- The Ember Ring campaign with five simultaneous Cedar incidents, five rescues, five regional cities managed from World Dispatch, evidence collection and the Last Signal operation.
- Thirty upgrade tracks, permanent staffing, local police patrols, street crews and water tanks. Crews earn grants for containment and secured cities generate rebuilding income.

- North-up minimap, expanded district map, interactive pins, live alerts, six equipment slots and three field pickups.
- Locally saved Career by default, free Sandbox, ten water tools, a walk-in workbench, one training drill and five dispatch locations with roaming arsonists.
- Camera-relative helicopter flight, continuous jumping, F for all tools, fire damage, recovery and station respawn.
- Truck supply lines, ten hydrants and a firefighter who helps extinguish visible flames at a connected hydrant.
- One drivable truck with three configurations, a working roof monitor, two helicopter tiers, a camera desk and up to three buildable watchtowers.
- A furnished Cedar Row house with axe entry, indoor fires, a resident rescue, an evacuation marker and a cash bonus. Career supports JSON backup and restore.
- Fuel, wind-biased spread, water, smoke, a deployable monitor, Sandbox fire placement and payouts based on fuel saved.

The sections below describe the full target for each system. The current build is a small district prototype. Next priorities are varied incident layouts, more rescue scenarios, more detailed vehicle handling and an editable station.

## 1. Find the fire and choose equipment
- Start with a north-up minimap in the upper left and a full-screen map. Track bearing, player, truck, flames, station, roads and tools. Let players set and clear waypoints.
- Give every quick slot a number, icon, item name and equipped state. Keep the original hose, axe and hands in sandbox. Fill the other three slots through pickups. Follow up with remapping, storage lockers and a backpack.
- Show new dispatches, distance and clear status. Add a dispatch history and optional voice and radio cues later.

## 2. One station and an incremental career
- Open a walkable central bay with a workbench, a garage and an office. Complete calls for cash, return to the bench, upgrade, save and repeat. Make sandbox available without grinding.
- Ten suppression tiers in order are spit, pocket squirter, jumbo squirter, pail, pump pack, garden hose, attack hose, foam lance, high-pressure line and deluge cannon. Each needs an obvious visual change, a tradeoff and an opportunity to test it. Add crafting recipes for the jumbo squirter and pump pack.
- Expand the station with a parts store, repair bench, gear racks, crew quarters, upgrade displays and a second site. Add property and rescue bonuses, job summaries and a balance pass for the first hour.
- Keep versioned saves, add migration tests, JSON export/import, backup and reset with confirmation.

## 3. A drivable district
- Connect the yard to neighborhood streets, industrial yards, a forest and a water supply. Start with one drivable response vehicle, enter/exit controls and a garage upgrade.
- Add purchasable utility cars, brush trucks, pumpers, tankers and ladder engines with distinct handling. Upgrade tanks, pumps, tires, ladders, roof monitors and engine power. Add hydrants, water shuttles, hose length and refill stations.
- Extend roads into a downtown grid, hills, rivers and distant settlements. Add vehicle recovery, bridges, road closures and traffic. Keep map and collisions tied to world data.

## 4. Fires with consequences
- Begin with spreading outdoor fires, wetness and animated cooling. Add burning materials, connected fuel, wind, slope, upward heat, embers, smoke, ventilation warnings and structural damage. Tune speed after playtesting.
- Make one enterable house call with a civilian, search, carrying, air and water meters, collapse and payout. Then add kitchens, apartments, warehouses, vehicles and wildland incidents. Make fire behavior readable from across the street.
- Add multiple simultaneous incidents, dispatch priorities, weather, day/night, escalating difficulty and a sandbox incident editor.

## 5. Build and supervise
- Place portable water monitors, choose coverage, connect water, rotate, retrieve and upgrade them. Add forest watchtowers, pump stations and firebreak construction with placement preview and removal.
- Add cameras to towers and buildings. Cycle feeds from the station office, zoom, aim, spot smoke and mark incidents. Later add automatic detection, range and maintenance.
- Let sandbox players place structures and ignite, reset or clear fires. Save placed objects and offer terrain presets.

## 6. Grow the service
- Hire and train nozzle, search and engineer crews. Add follow, attack, search and hold orders on keys independent of inventory. Add perks, assignments and a station roster.
- Build a helipad. Buy and upgrade scout and water-drop helicopters. Add flight training, bucket fills, rescue winch, fuel and crew support. Consider aircraft dispatch automation after manual flight works.

## 7. Release checks
- Keep inputs usable with mouse, keyboard and trackpad. Add rebinding, contrast, reduced motion and graphics settings. Check Chrome, Edge, Firefox and Safari.
- Budget for a 15 MB initial download, 200 draws, 200k triangles and 60 FPS on ordinary hardware. Profile before growing the map. Reuse meshes and effects, record asset licenses, and build before every Pages deployment.
- Regression test pickup and drop, map and menu focus, vehicle exits, water occlusion, payouts, saves, camera switching and deployment. Keep multiplayer exploratory until it can meet the free hosting constraint.
