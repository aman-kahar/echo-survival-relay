# Echo Survival

Echo Survival is a browser-based 3D action game built around one signature move: record your route, rewind, send an Echo clone to distract a Hunter, then strike. Campaign teaches the abilities through 100 missions across ten worlds; Endless unlocks after the first ten Campaign missions. The game selects desktop mouse and keyboard controls or mobile touch controls based on the device. Tutorial includes a practice arena.

**One-line pitch:** Move, rewind to send your past self as a decoy, then strike the Hunter while it is distracted.

## Run

Open `index.html` in a current WebGL-capable browser on desktop or mobile. For local hosting, run:

    python -m http.server 8080

Then visit `http://localhost:8080`. Upload all files in this folder together for static hosting.

## Modes

- **Endless** — survive a changing sequence of combat, traversal and physics tasks. The director avoids repeating the last three task types, alternates combat and traversal where possible, and raises challenge every three cleared tasks. Every few tasks, an Echo mission makes rewind central to the objective: copy a route, distract and strike, land a clone takedown, break a barrier with a replayed attack, hold a switch with your clone, or clear a group with its replayed Arc Strike. The jobs rotate and grow harder as the run continues. After an Endless score record, a Best Echo replays the recorded route for the next attempt; its marker shows points still needed or how far ahead you are.
- **Campaign** — play 100 missions across ten themed worlds. Rewind and the Echo clone are required in every level. The first chapter introduces a copied route, a distraction, a clone replaying Arc Strike to defeat an Echo, a clone breaking a barrier, a clone holding a switch while you reach a second one, and a clone replaying an attack against a marked group. Those mission types return in later chapters with bigger groups, tougher barriers and shorter switch windows. Other level objectives add traversal, hazards, combat and power use around the Echo mission.
- **Practice** — enter a safe training arena and choose one of six repeatable Echo drills: copy a route, distract then strike, clone takedown, clone breach, clone switch, or clone volley. Each drill explains the next action and uses the same rewind checks and replay behavior as Campaign.

Campaign missions unlock in order: a mission becomes available only after the previous mission is cleared. Previously unlocked missions remain replayable, and the current mission can be resumed from its checkpoint. Endless unlocks after the player clears Campaign levels 1–10. Progress is stored in the player's browser.

Before a Campaign mission begins, its briefing shows the goal and the task card keeps the next action visible. Desktop prompts say **Press G** and touch prompts say **Tap the prompt**. Powers arrive automatically when a task can use them; there is no pre-run loadout screen. The first ten levels teach Rewind + Echo and Arc Strike, then Dash, Jump and Slide, Stun Pulse, Time Field, Nova Burst, Gravity Pull, and Timeline Break one step at a time. Each Echo mission checks the recorded route and any required recorded attack before rewind. The player’s Arc Strike cannot defeat Echo mission targets by itself; the replaying clone must land the recorded hit. The campaign spreads mission markers and combat waves across all 16 arena sectors, adds more cover barriers as levels rise, and teaches hazards in stages: blast zones first, then shockwaves, then sweep beams and later combinations. Combat groups grow from one Echo in the opening world to pairs and trios in later worlds. Ambush waves are gold-marked, move to a new sector, and retry their spawn if a stale actor blocks the wave. After a level is cleared or failed, a short animated result interstitial plays by itself; the retry and next-level choices appear afterward on a calm screen. For Shield Counter missions, read the shield label above an Echo, get within 6m, use the matching power to break it, then finish with an attack. At a glowing Rift, **Safe** restores 20 HP, **Power** adds 45 charge and boosts damage for 8 seconds, and **Chaos** fills charge and boosts damage for 8 seconds while bringing tougher threats. Campaign objectives require their listed progress and any chapter boss defeat before they clear. **Tutorial → Play guided demo** offers four short missions that teach through play.

## Controls

On mobile, use the freely placed left-side touch joystick to move; drag with a second finger on the right to look, and tap powers while moving. The game asks the player to rotate to landscape before play. Menus and dialogs scale to the available screen height and width to keep their controls visible without scrolling.

Desktop uses WASD or arrow-key movement (S or Down moves back). Click the arena or the Capture mouse look button to capture the mouse for continuous camera rotation. Press Tab to release the cursor for menus, or Esc to release and pause. Before capture, moving the mouse over the arena also looks around. If the browser denies capture, free-cursor look remains available. Esc pauses. The game automatically shows only the support powers useful for the current task. Rewind + Echo is always equipped. Support powers are Stun Pulse (E), Time Field (Q), Nova Burst (R), Gravity Pull (B), and Timeline Break (X). The play screen keeps Dash, Jump, Arc Strike and Slide in a fixed vertical column at the right center. Relevant support powers appear in an equally sized column immediately to its left. The task route follows walkable space around obstacles using an any-angle path, with direction markers along the route. Power controls grow to fit their labels. The home title stays visible while a brief highlight animates, with reduced-motion support. Map, Stats and Help open in a resizable field view with a close button and pause play while open.  Mobile requires landscape: drag on the left half to move with eased turns, use a second finger on the right half to look, and tap powers while moving. The home screen fits its content to the landscape viewport without a scrolling panel. The task card shows only the current goal, direct action, progress, navigation and task interactions. A short start shield gives players time to react at the beginning of a run or after restoring a checkpoint. Keyboard: Shift dashes, Space jumps, Z slides, C rewinds and sends the Echo clone, and Esc pauses. Holding S or Down moves backward while keeping the character facing forward. Tutorial opens an optional practice arena.

On launch, an automatic rift-entry animation plays over the live 3D arena before the home screen appears. The preview keeps the player moving while four enemy types patrol: Hunters pursue, Tanks move slowly and require Arc Strike to break their shield, Blink Echoes teleport during combat, and Ranged Echoes keep their distance and mark the ground. Campaign introduces Hunters first, Tanks at level 5, Blink Echoes at level 11, and Ranged Echoes at level 21; Endless gradually adds them as its level rises. The game needs a current browser with WebGL support. Mobile performance depends on the device's GPU and browser. Touch controls, multi-touch, camera movement, and pause/resume should be checked on a physical phone before release.

## Static deployment

This is a static browser game with no build command, package installation, account, or payment requirement. Publish the complete contents of this folder from the hosting provider's static-site root; keep the HTML, CSS, JavaScript, and other referenced files together. The Vercel project should serve `index.html` at the public root. After each deployment, open the public URL in a private/incognito window and confirm it loads without signing in, opens Campaign, starts a mission, and can be replayed. Keep the public URL live for review.

## Score

Score is earned through play: defeating Echoes, collecting milestones, landing skillful near-miss dodges, and completing objectives. Time survived is shown as a run timer and does not add points by itself.

## Play flow

Choose a mode, then press **Start**. Campaign opens the mission selector before a mission. Each mission shows **GOAL** and **DO THIS** before play; its on-screen card keeps the current action visible. Pause during play to resume or return to the home screen.

Human playtesting is still needed for balance, objective clarity and replay value.

