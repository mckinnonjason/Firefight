# Firehouse · Cedar District

[Play on GitHub Pages](https://mckinnonjason.github.io/Firefight/) · [Development roadmap](./ROADMAP.md)

Choose **Sandbox** to try free equipment, or **Career** to earn your way up from spit to a deluge cannon. Trackpad mode uses drag-to-look without locking the pointer. In either mode press Esc for the field guide. Open **Graphics and controls** to change look speed or reduce graphics load. Low uses a smaller render size and turns off shadows. Medium caps pixel ratio at 1 and High caps it at 1.5. Settings are remembered locally.

## First five minutes

1. Aim at the station fire. In Career, walk forward until the dispatch distance is under 5 m. Press F to start spraying, and sweep across any neighboring flames. The first clear earns $100.
2. Walk through the station's open center bay. Press E at the back bench. In Career press 1 to buy the Squirt, or spend less on individual upgrades. In Sandbox use 1 to cycle through all ten suppression tools at no cost. Press E to leave.
3. Walk near the purple equipment cases and press E. They fill slots 4–6. Try placing the monitor within 16 m of a fire. It targets nearby flames automatically. Click again to retrieve it.
4. Follow the orange exclamation point to the next fire. The red truck is marked T. After the drill, an arsonist approaches one of five sites, lights a fire and runs away. The next automatic call will be at a different site.
5. For a custom Sandbox incident, open M, pin an open area away from vehicles and buildings, and press I. This replaces the current call.

## Controls

| Input | Action |
| --- | --- |
| WASD, Shift, Space | Walk at 5 m/s, run at 8.5 m/s, jump. Hold Space to keep jumping. Push straight into an exterior wall to climb or approach diagonally to slide. |
| Mouse, trackpad drag or arrows | Look |
| Q | Toggle auto-walk. W or S cancels. |
| 1–3 | Water tool, axe, gloved hands |
| 4–6 | Lamp, zoom scope, portable water monitor after collection |
| Left click | Use the equipped tool. Hold to spray, or tap in trackpad mode. |
| F | Use the equipped item, toggle the Pumper roof monitor or drop water from a helicopter |
| H | Take a supply line at the truck, connect at a hydrant or disconnect at either end |
| E | Pick up, drop, enter, leave or interact |
| G | Show or hide Career goals and rewards |
| M | Toggle map. Click to pin or use arrows and Enter. Shift moves faster. C clears the pin. |
| N, I | In Sandbox, skip to next incident or ignite the map pin while the map is open |
| R | Restart the current Career incident, return to the drill in Sandbox, or recall an occupied vehicle |
| B, Enter, X | Preview a watchtower, build it or remove a nearby tower. B exits build mode. |
| Esc | Pause, read the controls, resume or return to mode selection |

You can steer in the air and tap Space just after leaving a ledge or just before landing. Turn off **Sprint FOV and landing dip** in **Graphics and controls** for a steadier view.

## Cedar Row rescue

At Cedar Row, find the orange house numbered 12. Face the front door up close, equip the axe with 2 and hold F for three swings. Switch to 1 and spray a path through the interior. The roof shields these fires from helicopter drops.

Follow the green + to the resident. Press 3 then F, or use E nearby. Carry them out through the front door to the green cross on the east side of the property. You can do this before or after extinguishing the fire. If you clear the fire first, you have 45 seconds to reach the resident. The timer pauses while you carry them. The rescue earns a $300 Career bonus when the fire is out.

You can also run while carrying someone at 80% speed. Press F to throw them toward the green cross. A level throw travels about 8 m. Aim up for more distance or down for less. Landing inside the ring counts as a rescue. If you miss, follow the marker and pick them up again. The rescue timer stays paused during the throw.

Standing in fire costs 31 HP per second. After five seconds away from flames, health regenerates. At zero HP you respawn at the station with full health and three seconds of protection. A resident you were carrying returns to the house.

The training fire stays on its five trays. Outdoor fires spread through multiple rows of fuel. Heat travels faster to the east. Wet patches resist reignition for 26 seconds on Career city calls and four seconds in Sandbox and the drill. A fire that consumes the entire site pays nothing.

## Upgrades and goals

Click Hose, Firefighter, City or Vehicles at the workbench, or use the left and right arrows. Keys 1–4 keep their equipment and recall shortcuts. Keys 5–7 buy one level of the upgrades shown on the current tab. Buy Max spends only what you can afford. In free Sandbox, Buy Max adds ten levels to an uncapped upgrade.

The next level costs the starting price multiplied by 1.18 raised to the current level, rounded to whole dollars. Each level adds a fixed amount based on the original stat.

| Upgrade | Per level | First cost | Limit |
| --- | --- | --- | --- |
| Water power | +8% | $40 | Unlimited |
| Range | +1.5 m | $50 | 20 |
| Spray width | +5% | $60 | 20 |
| Run speed | +3% | $75 | 10 |
| City contract | +10% call pay | $100 | Unlimited |
| Rescue bonus | +15% | $100 | Unlimited |
| Hydrant crew power | +10% | $150 | Unlimited |

Every five saved calls increase the district level. Each level adds 15% to base call pay and increases city fire difficulty. The orange marker moves to the next site as soon as a call clears. Results show fuel saved, earnings, rescue status and progress to your next tool. The browser console logs active call seconds and earnings. Late rescues have a separate entry.

Press G for goals. They pay automatically once each. Career introduces the truck, watchtowers and aircraft after one, three and five saved calls. Existing equipment remains usable. Sound effects and volume are under **Graphics and controls**.

## Vehicles and cameras

At the workbench, 2 upgrades the truck, 3 recalls both vehicles, and 4 buys or upgrades the aircraft. Sandbox cycles through the available options. Enter a vehicle with E. Steer with A and D and use W and S for forward and reverse. The Pumper automatically aims at fires within 24 m when its pump is on.

Park near a blue W on the expanded map. Press H beside the truck, walk up to the hydrant within 38 m of the truck and press H again. A firefighter stays at the hydrant and sprays visible flames within 26 m. Entering the truck stows the line.

The helipad is south of the station. Hold Space to take off and Shift to descend. Look around with the mouse, trackpad drag or arrows. W and S fly forward and backward relative to your view. A and D strafe. Water falls directly below the aircraft. The cyan ring shows coverage and turns amber during cooldown. Land on open ground before pressing E to exit. The Tanker has a wider drop than the Scout.

Enter the center bay and approach the blue screen on the right to use the camera desk. Press E, then 1 for the yard, 2 for the active call, 3 for the forest, or 4–6 for towers you built. Each tower points at its closest fixed incident site. The district supports three towers. Each costs $300 in Career, refunded on removal.

## Progress

New players start in Career. City payments fund equipment and vehicle upgrades at the workbench. The game remembers your mode, so switch from Sandbox to Career at the start screen if you previously played for free.

Career saves cash, purchased levels, gear pickups, watchtowers, completed calls, rescues and goal awards locally on this browser. Version 1 saves and backups migrate to version 2 automatically. Sandbox keeps a separate tower layout. Refreshing starts a new drill. Current flames, dropped crates and vehicle positions are temporary. There is no server or cloud sync. Use **Career save files** on the main menu or pause screen to export a JSON backup. Import checks the file and shows its balance, tool and call count before you choose to replace your Career. Trackpad Mode and volume preferences stay on this browser.

## Development

Use Node.js 24. Run `npm ci`, then `npm run dev` and open the URL Vite prints. Run `npm test` for simulation, economy and vehicle checks. Run `npm run build` for the type check and production bundle. GitHub Actions tests, builds and publishes the main branch to Pages.

[Original assets and third-party licenses](./CREDITS.md)
