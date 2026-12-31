# Echo Survival review

## Assessment

The strongest idea is the player using a rewind clone to manipulate enemies. The game has a playable structure around it, but the number of objectives and powers can make the identity hard to grasp. A large campaign is only valuable if each mission teaches or combines a distinct skill. The current build has promising systems and needs focused playtesting before it can be called submission ready. No one can guarantee a challenge win.

## Changes in this revision

- Fixed the mobile task button so players can reopen and pin the instructions. Updated the HUD order so Campaign updates do not continually reset the task panel.
- Restored the intended Campaign enemy rotation. Single enemy encounters now rotate through unlocked types, with Arc shields on Tanks. Counter missions retain their prescribed shields.
- Paused the simulation while a dialog is open so players can read Settings safely.
- Reduced HUD refresh frequency and stopped drawing the hidden minimap. Movement and combat continue at the normal frame rate.
- Included mobile briefings in viewport fitting so the Begin button stays reachable on short screens.

## Recommended next work

| Priority | Action | Reason |
| --- | --- | --- |
| 1 | Add a short playable opening where the clone visibly distracts one Hunter and the player strikes it. Show one instruction at a time. | Establishes the goal and signature mechanic through play. |
| 1 | Add clear hit, shield break, clone contact and failure feedback near the action. | Players need to understand why an attack worked or failed. |
| 1 | Playtest touch controls on real phones and desktop pointer lock in the deployed browser. | Simulated input cannot establish comfort, multitouch reliability or device performance. |
| 2 | Review the first ten missions and remove redundant prompts or tasks that can finish without meaningful interaction. | The opening should teach and reward a skill on each mission. |
| 2 | Introduce each enemy with a safe encounter and a visible counter, then combine two types gradually. | Distinct behavior makes difficulty readable. |
| 2 | Reduce duplicate status messages and simplify long task descriptions. | Keeps the arena visible and the next action clear. |
| 3 | Add a mission completion screen showing clone hits, successful counters and a clear retry or next action. | Gives players a reason to improve. |
| 3 | Profile rendering on low end phones and batch repeated geometry if needed. | WebGL draw calls remain numerous. The HUD change alone cannot guarantee a frame rate. |
| 3 | Review all 100 missions for route accessibility, pacing and repeated patterns. Add handcrafted variations only where playtests show repetition. | Procedural variety does not guarantee different experiences. |

## Release decisions

Remove duplicate or unused legacy controls only after checking their references in the active modes. Keep the rewind mechanic, clear task navigation and accessible pause controls. Campaign testing unlocks remain enabled as requested during development. Switch to sequential unlocks before a public progression release after testing.

## Verification and limits

All JavaScript files passed Node syntax checks. A simulated DOM and WebGL environment loaded the scripts, started Endless and advanced the first frames of all 100 Campaign missions in desktop and mobile configurations. The simulation also checked the four Campaign enemy types and mobile task reopening. This does not verify visual rendering, actual touch gestures, pointer lock, audio, frame rates or full mission completion. The desktop capture returned the Codex window, so a visual browser playthrough remains outstanding.
