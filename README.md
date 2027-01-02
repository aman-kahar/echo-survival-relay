# Echo Survival

Echo Survival is a browser-based 3D action game about turning your past movement into an advantage. Run a route, Rewind to send your Echo along it, then strike the Hunter while it is distracted.

**One-line pitch:** Rewind your route to send an Echo decoy, then strike the Hunter while it chases your past self.

Your Echo is a replay of your movement and recorded attacks. Hunters are the enemies.

## Modes

- **Campaign** — play 100 levels across ten worlds. Each level includes a Rewind task that builds on the Echo: copy a route, distract a Hunter, replay an attack, break a barrier, hold a switch, or hit a group. Other tasks introduce combat powers and hazards a step at a time.
- **Endless** — keep moving through changing combat, traversal, and physics tasks. Rewind and Echo tasks return with growing difficulty. The next task arrives after a short, non-blocking transition, so movement stays live.
- **Practice** — try six repeatable Echo drills: copy a route, distract then strike, Echo takedown, Echo breach, Echo switch, or Echo attack. The prompt explains the next action.

Campaign levels unlock in order. Clear a level to open the next one. Endless unlocks after Campaign levels 1–10. Progress is saved in the browser.

## How to play

The task card tells you what to do and shows the next action and destination. Most Rewind tasks use this loop: move through the marked route, return to the blue ring when asked, then Rewind. Your Echo repeats that route. Use the distraction or replayed attack to complete the task.

Hunters have different behaviors. Tanks use shields, Blink Hunters teleport, and Ranged Hunters mark the floor before attacking. Read the power symbol above a shielded Hunter, use the matching power to break its shield, then finish it with an attack.

At a glowing Rift, choose a bonus:

- **Recovery** restores 20 health.
- **Charge** adds 45 charge and boosts damage briefly.
- **Risk Bonus** fills charge and boosts damage while bringing tougher Hunters.

## Controls

**Desktop:** WASD or arrow keys move; S or Down moves backward. Mouse movement looks around; click the arena or Capture mouse look for continuous camera rotation. Tab releases the cursor, and Esc pauses. Shift dashes, Space jumps, Z slides, F attacks, C rewinds, E uses Stun Pulse, Q uses Time Field, R uses Nova Burst, B uses Gravity Pull, and X uses Timeline Break. G interacts when the prompt appears.

**Mobile:** play in landscape. Drag on the left side to move, use a second finger on the right side to look, and tap the on-screen powers while moving. Tap the Rewind control to send your Echo. Tap the interaction prompt when it appears.

The task card stays visible during play. Map, Stats, and Help open a field view with a close button. The game needs a current browser with WebGL support. Mobile performance depends on the device and browser.

## Run locally

Open `index.html` in a current WebGL-capable browser. For local hosting, run:

    python -m http.server 8080

Then visit `http://localhost:8080`. Upload all files in this folder together for static hosting.

## Deployment

This is a static browser game with no build command or account requirement. Publish the complete contents of this folder from your hosting provider’s static-site root and serve `index.html` at the public root. Open the public URL in a private window to confirm it loads without signing in and that a player can start and replay a level.

## Score

Score comes from actions such as defeating Hunters, collecting milestones, landing skillful near-miss dodges, and completing tasks. Time survived is shown as a run timer and does not add points by itself.

## Current review note

The Rewind mission flow has automated coverage across all 100 Campaign levels, the Endless Echo variants, and all six Practice drills. See [GAME-REVIEW.md](GAME-REVIEW.md) for what passed and the release checks still remaining. Human playtesting and a signed-out check of the deployed URL are still required before calling the public release verified.
