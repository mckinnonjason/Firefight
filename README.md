# Firehouse · Cedar District

[Play on GitHub Pages](https://mckinnonjason.github.io/Firefight/) · [Development roadmap](./ROADMAP.md)

Choose **Sandbox** to try free equipment, or **Career** to earn your way up from spit to a deluge cannon. Trackpad mode uses drag-to-look without locking the pointer. In either mode press Esc for the field guide.

## First five minutes

1. Aim at the station fire. In Career, walk forward until the dispatch distance is under 5 m. Press F to start spraying, and sweep across any neighboring flames. The first clear earns $100.
2. Walk through the station's open center bay. Press E at the back bench. In Career press 1 to buy the pocket squirter. In Sandbox use 1 to cycle through all ten suppression tools at no cost. Press E to leave.
3. Walk near the purple equipment cases and press E. They fill slots 4–6. Try placing the monitor within 16 m of a fire. It targets nearby flames automatically. Click again to retrieve it.
4. Follow the orange exclamation point to the next fire. The red truck is marked T. Follow the main roads or go cross-country. The district has five outdoor call sites beyond the training yard.
5. For a custom Sandbox incident, open M, pin an open area away from vehicles and buildings, and press I. This replaces the current call.

## Controls

| Input | Action |
| --- | --- |
| WASD, Shift, Space | Move, jog, jump. Push into a wall to climb. |
| Mouse, trackpad drag or arrows | Look |
| Q | Toggle auto-walk. W or S cancels. |
| 1–3 | Water tool, axe, gloved hands |
| 4–6 | Lamp, zoom scope, portable water monitor after collection |
| Left click | Use the equipped tool. Hold to spray, or tap in trackpad mode. |
| F | Toggle water, Pumper roof monitor, or drop water from a helicopter |
| E | Pick up, drop, enter, leave or interact |
| M | Toggle map. Click to pin or use arrows and Enter. Shift moves faster. C clears the pin. |
| N, I | In Sandbox, skip to next incident or ignite the map pin while the map is open |
| R | Restart the current Career incident, return to the drill in Sandbox, or recall an occupied vehicle |
| B, Enter, X | Preview a watchtower, build it or remove a nearby tower. B exits build mode. |
| Esc | Pause, read the controls, resume or return to mode selection |

## Vehicles and cameras

At the workbench, 2 upgrades the truck, 3 recalls both vehicles, and 4 buys or upgrades the aircraft. Sandbox cycles through the available options. Enter a vehicle with E. Steer with A and D and use W and S for forward and reverse. The Pumper automatically aims at fires within 24 m when its pump is on.

The helipad is south of the station. Hold Space to take off and Shift to descend. Water falls directly below the aircraft. Land on open ground before pressing E to exit. The Tanker has a wider drop than the Scout.

Enter the center bay and approach the blue screen on the right to use the camera desk. Press E, then 1 for the yard, 2 for the active call, 3 for the forest, or 4–6 for towers you built. Each tower points at its closest fixed incident site. The district supports three towers. Each costs $300 in Career, refunded on removal.

## Progress

Career saves cash, purchased levels, gear pickups, watchtowers and completed calls locally on this browser. Sandbox keeps a separate tower layout. Refreshing starts a new drill. Current flames, dropped crates and vehicle positions are temporary. There is no server or cloud sync.

## Development

Use Node.js 24. Run `npm ci`, then `npm run dev` and open the URL Vite prints. Run `npm test` for simulation, economy and vehicle checks. Run `npm run build` for the type check and production bundle. GitHub Actions tests, builds and publishes the main branch to Pages.

[Original assets and third-party licenses](./CREDITS.md)
