# Echo Survival

Echo Survival is a 3D action game with two modes: Endless and Staged. The home screen lets you choose a mode and control style, then start the run. Tutorial includes a practice arena; Settings contains the loadout and gameplay options.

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

On desktop, choose Mouse + keyboard for mouse look and WASD or arrow-key movement. On touch devices, the game defaults to Touch controls: drag the joystick at the lower left to move, drag the right side of the play area to look around, and tap the visible power buttons. A physical keyboard also works in this mode. You can change the control style on the home screen, and your choice is saved on that device. Use the Powers panel for the rest of the abilities. Shift dashes, Space jumps, Z slides, C rewinds, and Esc pauses when using a keyboard. Tutorial includes an arena to practice movement and powers.

The game needs WebGL. If graphics cannot start, the home screen explains how to check browser hardware acceleration. Mobile performance depends on the device's GPU and browser; rotate to landscape for a wider control layout if needed.

## Play flow

Choose a control style and mode, then press **Start**. Staged opens the level selector before a mission. Pause during play to resume or return to the home screen.

Human playtesting is still needed for balance, objective clarity and replay value.
