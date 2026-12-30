# Echo Survival

Echo Survival is a 3D action game with two modes: Endless and Staged. The game selects desktop mouse and keyboard controls or mobile touch controls based on the device. Tutorial includes a practice arena; Settings contains the loadout and gameplay options.

## Run

Open `index.html` in a current WebGL-capable browser on desktop or mobile. For local hosting, run:

    python -m http.server 8080

Then visit `http://localhost:8080`. Upload all files in this folder together for static hosting.

## Modes

- **Endless** — survive a changing sequence of combat, traversal and physics tasks. The director avoids repeating the last three task types, alternates combat and traversal where possible, and raises challenge every three cleared tasks.
- **Staged** — play 100 levels across ten themed chapters. Each chapter has a signature mechanic introduced at levels 1, 4 and 7, then tested alongside a boss at level 10. Other levels rotate through combat, barrier breaking, gate routes, hunts, hazard dodges, ambushes, power challenges, shield counters and Echo Relay puzzles. Goals and threat strength rise through each chapter and across the campaign.

Staged levels unlock in order. Completed levels stay replayable, while Continue returns to the saved checkpoint. During development, all 100 levels are open for testing. After final playtesting, set `campaignTestingUnlockAll` to `false` near the top of `campaign.js` to restore sequential unlocks.

Before a staged level begins, its briefing shows the goal and chapter signature mechanic. During tasks, read **DO THIS** and **PROGRESS**, follow the marker, and use **G** only when an interaction prompt appears. Staged objectives require their listed progress and any chapter boss defeat before they clear; optional Endless trials are not shown in Staged missions.

## Controls

Desktop uses WASD or arrow-key movement (S or Down moves back), drag the arena to look, and clickable on-screen powers. The mouse stays unlocked so power buttons remain reachable. Before each new Endless run or Staged level, choose four of the five support powers; Rewind is required and preselected for Echo Relay levels. The play screen shows Dash, Jump, Arc Strike and Slide in one compact circular group, with the four chosen support powers in a separate smaller group. Mobile requires landscape: drag on the left half to move, use a second finger on the right half to look, and tap powers while moving. Each visible power shows its cooldown. A short start shield gives players time to react at the beginning of a run or after restoring a checkpoint. The gameplay HUD keeps score, level, run time, and health together on the left, with the current objective flush to the top center and menu controls at top right. Keyboard: Shift dashes, Space jumps, Z slides, C rewinds when selected, and Esc pauses. Holding S or Down moves backward while keeping the character facing forward. Tutorial opens an optional practice arena.

The game needs WebGL. If graphics cannot start, the home screen explains how to check browser hardware acceleration. Mobile performance depends on the device's GPU and browser; rotate to landscape for a wider control layout if needed.

## Score

Score is earned through play: defeating Echoes, collecting milestones, landing skillful near-miss dodges, and completing objectives. Time survived is shown as a run timer and does not add points by itself.

## Play flow

Choose a mode, then press **Start**. Staged opens the level selector before a mission. Each mission shows **GOAL** and **DO THIS** before play; its on-screen card keeps the current action visible. Pause during play to resume or return to the home screen.

Human playtesting is still needed for balance, objective clarity and replay value.
