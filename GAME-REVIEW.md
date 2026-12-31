# Echo Survival review

## Current assessment

Rewind and the replaying clone give the game a recognizable identity. The first mission now demonstrates that interaction directly. The main remaining risk is whether players find later missions meaningfully different and understand the visual cues under pressure. A 100-mission count alone does not establish that. A challenge win cannot be guaranteed.

## Changes made

- Level 1 now asks the player to move, rewind, watch a Hunter follow the clone, and strike the distracted Hunter. The task changes its instruction as each step becomes available.
- The rewind control uses the correct three-second recording for this lesson. Later Echo Trap missions retain their four-second route puzzle.
- Mission briefings and power lessons show one action at a time. Shield breaks use a single notification.
- Campaign missions can supply a practice target if the objective is finished with a required power lesson still incomplete.
- Echo Link boss missions now also spawn the required bait target. Replaying an earlier level proceeds to the following level instead of jumping to the furthest unlocked level.
- The level-clear screen shows defeats, distractions and time, with a replay option and upgrade choices for continuing.

## Next priorities

| Priority | Action | Reason |
| --- | --- | --- |
| 1 | Watch new players complete levels 1–3 without coaching on a phone and desktop. | Check whether they discover rewind, aim at the Hunter and understand the clear screen. |
| 1 | Verify the deployed build on real devices, including simultaneous movement and powers, mouse camera and rotation. | Simulated input cannot measure touch comfort or actual frame rate. |
| 2 | Play through the first ten missions and note where players hesitate or retry. | Adjust the encounters that feel repetitive or demand unrelated actions. |
| 2 | Strengthen the visible differences between enemy behaviors and their counters where playtests show confusion. | New enemy names should correspond to readable decisions. |
| 3 | Profile rendering on low-end phones and optimize repeated geometry if needed. | HUD throttling does not establish WebGL performance. |
| 3 | Review later missions for reachable routes, pacing and repetition. | Procedural variation needs playtesting across the campaign. |

## Remove and release decisions

Remove redundant prompts only when the same information remains accessible. Keep the task, pause, and signature ability controls. Testing unlocks remain enabled. Set `campaignTestingUnlockAll` to `false` in `campaign.js` for sequential progression when testing is complete.

## Verification limits

JavaScript syntax checks and simulated desktop and mobile starts for all 100 missions passed. The simulation also exercises the first clone lesson and checks enemy rotation. Desktop Edge and emulated landscape touch screens were tested with browser clicks and touch input, including Campaign selection, entry animations and camera follow. The mobile task card now stays visible without a toggle. Physical phones, full mission playthroughs, audio and device-specific performance still need testing.
