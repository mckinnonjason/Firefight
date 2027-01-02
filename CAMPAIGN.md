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

---

## Street progression implementation

New careers now start with a guaranteed Squirt purchase and a 12-patch street. Use E at Cedar’s center bench or a regional fire station counter to access equipment. Clearing blocks changes the scenery and unlocks vehicles, helpers and regional play. Six visible helpers can tackle ordinary street fires while the player hunts hot and gold flames. The finish screen shows four finds and twelve badges. Cleared ground returns to its natural surface. Finishing all 1,376 street patches saves a time and favorite tool. The Ember Ring story and repeat calls can continue. Hard is an optional new career. Older careers retain their original progression.

Run `npm run pace` for a deterministic purchase timeline with assumed travel and aiming time. The model currently finishes faster than the two-to-three-hour target. Measure three first-time players, actual tool throughput, gaps between purchases and frame times with a full crew before further tuning. Additional fifth-level abilities, audio production, lighting, models and accessibility polish remain open. The review below preserves the original baseline and checklist.

## Player review and implementation backlog · 4683392

The following is the supplied review, preserved as a planning snapshot. Its timing targets are hypotheses. The current priority is a clear first purchase and enjoyable street cleanup. Keep older saves and Sandbox intact and introduce advanced features gradually in new careers.

# Firehouse: make it satisfying

Reviewed against commit `4683392` (persistent citywide fires). Build passes and all 46 tests pass. Checked with a headless browser and by reading the code, so feel, frame rate and sound still need a human.

**How to use this with Codex:** do one phase at a time, playtest, then move on. Do not paste the whole file and ask for everything.

## The one-sentence game
**You have a squirt of spit and a city on fire. Put it all out.**

Every feature has to make that faster, prettier or funnier. If it doesn't, it waits.

## What the reference games teach
- **Moon Sweepers:** an instantly funny job, a terrible first tool, and cleaned ground you can see. The early game is widely praised.
- **Where it failed (copy the opposite):** players ran out of upgrades with almost none of the Moon cleaned, then waited for robots. Also: a huge jump between robot tiers, upgrades to things that were already fast, slow hunting for the last tiles, late-game lag, and reviewers calling it obviously AI-made. In December the devs apologized for pricing the first ride-on sweeper too far away.
- **Needle in a Haystack games (several share the name):** a pile that visibly shrinks, things to find inside it, a collection board, and machines that take over the digging.
- **PowerWash Simulator:** a flash and a "ding" every time one object is finished. It auto-completes the last few percent so nobody hunts for specks.

## What is wrong right now

| What I found | Why it hurts |
| --- | --- |
| A new player spawns facing a wall of fire. The drill fire looks like all the others. | No idea what to do first. |
| The only instruction on screen is "Move closer · 5 m". Goals are hidden behind G. | No next target. |
| The drill pays `100 × (0.5 + 0.5 × saved)` and Squirt costs $100. Lose any real fuel and you are short. | The first purchase can fail. |
| 1,376 patches × $12 = $16,512. All ten tools cost $6,050. Tools, trucks and aircraft total $10,950. | Patch money alone buys every tool by about 37% of the city, and all equipment by about 66%. Call pay makes it sooner. |
| With Spit, one patch takes about 3.9 s, and all 1,376 would take about 90 minutes. | Fine as a joke opening, bad if it lasts. |
| One patch is 0.07% of the city. | The percentage looks stuck. |
| About 30 upgrade tracks across many tabs, most +3% to +15% a level. | Choices are confusing and hard to feel. |
| World Dispatch shows five cities, arrests, evidence and a finale at $0. | A second game appears before the first one is understood. |
| Map is a dense orange grid with many icon types. | Nothing stands out. |
| F and left click both spray. Controls list has over a dozen keys. | Too much to learn. |

Already good, keep it: city patches stay out once cleared, saves are solid, movement is tuned, and there are tests.

## Phase 1: the first 5 minutes (do this first)
- [ ] Spawn facing **one** small fire. Keep the rest of the city dark or far off until it is out.
- [ ] One line of objective text, always visible: "Put out the station fire." Then "Buy the Squirt." Then "Clear your street (0/12)."
- [ ] Drill always pays at least the Squirt's price.
- [ ] Left click sprays. Teach one key at a time, when it is first needed.
- [ ] Hide J, police, evidence, towers, aircraft and Sandbox-only keys until unlocked.
- [ ] The first purchase visibly changes the thing in your hand and the stream. Auto-equip it.
- [ ] Cinematic: 8 seconds or less, skippable.

**Done when:** three people who have never seen it buy the Squirt within 90 seconds without asking a question.

## Phase 2: make one patch feel great
This matters more than any new system.

- [ ] **Hit:** flame shrinks and leans away, hiss gets louder, white steam puffs where water lands.
- [ ] **Kill:** pop, puff, `+$12` floats up and flies to the counter.
- [ ] **Ground changes:** burning → black and wet → restored (grass, pavement, a flower). This is your "clean Moon". Right now the flame just disappears.
- [ ] **Streaks:** kills within 1.5 s raise the pitch of the pop. No extra text needed.
- [ ] **Block complete:** split the city into blocks of 10–30 patches. Finishing one gives a flash, a distinct chime, a cash bonus and the buildings recolor.
- [ ] **No speck hunting:** at 90% of a block, the rest goes out by itself.
- [ ] **Neighborhood complete:** 3-second moment. Lights come on, people walk out, music adds a layer.
- [ ] Money counter rolls and bumps. Purchase button punches in and makes its own sound.
- [ ] Record or source real sounds for spray, hiss, pop and register. The current ones are generated noise and tones.

## Phase 3: pacing and economy
These are starting targets to test, not proven numbers.

| Time | Player should get | Feeling |
| --- | --- | --- |
| 0:30 | First fire out | "I get it" |
| 1:30 | Squirt | "That's better" |
| 5:00 | 3rd tool, first block | "Oh, there's a lot" |
| 10:00 | Pail (first wide spray) | First big jump |
| 20:00 | First hired firefighter, spraying where you can see | "It's helping me" |
| 40:00 | Truck with roof nozzle | Second big jump |
| 75:00 | Helicopter | Wipes what once took minutes |
| 2–3 h | City saved, ending | Done, not dragged out |

- [ ] Something affordable every 20–40 s early, every 1–3 min later. Never more than 5 min.
- [ ] Every tool is at least about **1.5× patches per second** over the last. Now several steps are only 10–30% more power (Garden is +12% for $550).
- [ ] Prices grow geometrically (about ×1.8–2.2 per tool). Patches pay more in farther, hotter neighborhoods so income keeps up.
- [ ] The last unlock arrives near **85–90%** of the city, never at 40%.
- [ ] Cut to about 8 upgrades at launch: Power, Range, Width, Run, Pay, Crew size, Crew power, Truck.
- [ ] Each level is something you can feel (+20% or more, or +1 of something). Each track has about 5–10 levels.
- [ ] Every 5th level does something new: split stream, steam burst that hits neighbors, knockback.
- [ ] Show before → after: "Patch in 3.9 s → 2.6 s".
- [ ] Put all balance numbers in one file, and write a script that simulates a full run and prints when each unlock happens. Fail the test if a gap exceeds 5 minutes.

## Phase 4: understandable at a glance
- [ ] HUD is three things: money, objective, progress bar for the **current block** (city % small, in the map).
- [ ] "Next: Pail $300" bar under the money, filling up.
- [ ] One upgrade screen, one page, icon plus five words or fewer. No tabs until there are more than 8 items.
- [ ] Open the shop from anywhere with one key, or make the walk to the bench very short.
- [ ] Map shows fire, you, shop, and one objective marker. Cleared areas turn green.
- [ ] If the player is idle 20 s, an arrow points to the nearest fire.
- [ ] Cut or rewrite jargon: "incident", "contract", "district level", "dispatch".

## Phase 5: automation and the second half
- [ ] Crew are visible people who walk, aim and spray. Buy them one at a time.
- [ ] Crew get upgrades and 3 tiers (volunteer → firefighter → engine crew) with no giant price gap.
- [ ] Crew clear the easy stuff. The player handles hot spots worth 3–5× so playing always beats waiting.
- [ ] Never require leaving the game running. A full run finishes by actively playing.
- [ ] Idle crew pick the **nearest** remaining fire, so leftovers don't drag.
- [ ] Profile with max crew and all fires. Hold 60 FPS on a school laptop.

## Phase 6: things to find and reasons to continue
- [ ] Hidden finds under the fire (a cat, a garden gnome, a melted trophy, a golden hydrant). Displayed on a shelf at the station with an empty slot for each missing one.
- [ ] Rare gold flame: quick, worth 10×.
- [ ] 10–15 achievements, funny and short.
- [ ] Ending screen: time, patches, favorite tool. Then an optional harder city.
- [ ] Rescues stay as occasional bonus moments, not a timer stacked on the main loop.

## Graphics: less Roblox, same workload
Pick **one** look and apply it everywhere: chunky toy diorama with warm fire light against a cool evening sky. Dusk makes fire read far better than bright blue noon.

- [ ] **Fire:** replace the flat cut-out flames with 2–3 layered animated noise-shader cards per patch, random size and timing, bright core, soft fading edges. Add embers, a flickering orange glow on the ground, and darker smoke columns you can see from far away.
- [ ] **Lighting:** soft shadows, fog tinted to the sky, mild bloom on fire only.
- [ ] **Ground:** scorch marks and wet shine. Break up flat colors with subtle noise.
- [ ] **Shapes:** bevel edges, vary building heights and roofs, add small props (fences, bins, signs).
- [ ] **Models:** one consistent CC0 pack (Kenney or Quaternius are good places to look). Check each license and add it to `CREDITS.md`. Mixing packs looks worse than plain boxes.
- [ ] **Hands and tools:** first-person hands, visible tool models, recoil and sway. The player stares at this the whole game.
- [ ] **Water:** thicker stream, droplets, splash where it hits.

## Keeping it from feeling AI-made
- [ ] One font, one button style, one icon set, one palette.
- [ ] Short, specific, jokey text. "Spit. It's a start." beats "Cool flames faster."
- [ ] Delete any upgrade you can't feel and any button you can't explain.
- [ ] Park the Ember Ring story, police, regional cities and evidence. Bring one back only after the core loop is fun. (This reverses the current `ROADMAP.md` priority, so decide this first and update that file.)
- [ ] Play every new feature yourself before merging.
- [ ] Check for flickering overlapping surfaces, clipped text and overlapping panels.
- [ ] You write the names, jokes and item descriptions.

## Playtest loop
1. Watch one new person play 20 minutes. Say nothing.
2. Write down the first moment they look confused and the first time they look bored.
3. Log time of each purchase and block to the console, and compare with the pacing table.
4. Fix the top two problems. Repeat with someone new.

## Codex rules
- One phase per pull request. Keep `npm test` and `npm run build` passing.
- Add no new systems unless a checkbox asks for one.
- Economy changes need a save migration or a clear "new game" notice.
- Keep Sandbox working.

## Sources
- [Moon Sweepers top reviews](https://steamcommunity.com/app/5335510/reviews/?browsefilter=toprated)
- [Moon Sweepers 1.1.1 patch notes](https://store.steampowered.com/news/app/5335510/view/448834719639929464)
- [Needle In A Haystack](https://store.steampowered.com/app/5085740/Needle_In_A_Haystack/) and [Find The Needle](https://store.steampowered.com/app/5160800/Find_The_Needle/)
- [PowerWash Simulator lead designer interview](https://toucharcade.com/2023/03/02/powerwash-simulator-interview-lead-designer-final-fantasy-7-dlc-midgar-next-game-ios-port-switch-gyro-support-ps5-dualsense/) and [dirt thresholds](https://eurogamerab.pages.dev/posts/powerwash-simulator-developer-diary-discusses-cleanliness-thresholds-dirt-design)
- [The Math of Idle Games](https://gamedeveloper.com/design/the-math-of-idle-games-part-i)
