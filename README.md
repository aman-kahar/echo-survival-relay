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

Desktop uses mouse look and WASD or arrow-key movement. Mobile favors landscape and offers a rotate prompt with a portrait continue option. Touch and drag anywhere on the play field to move; a second finger can look around. Tap a labeled power button while the movement finger stays down. Mobile power buttons show READY or their remaining cooldown, and Settings includes touch camera sensitivity. Use the Powers tray for the remaining abilities. The task card shows its goal and progress; tap **Task +** for full instructions. Staged mobile briefings use a compact card so the field remains visible. Shift dashes, Space jumps, Z slides, C rewinds, and Esc pauses when using a keyboard. Tutorial includes an arena to practice movement and powers.

The game needs WebGL. If graphics cannot start, the home screen explains how to check browser hardware acceleration. Mobile performance depends on the device's GPU and browser; rotate to landscape for a wider control layout if needed.

## Play flow

Choose a mode, then press **Start**. Staged opens the level selector before a mission. Pause during play to resume or return to the home screen.

Human playtesting is still needed for balance, objective clarity and replay value.
