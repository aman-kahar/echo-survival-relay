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

## Echo mission update

- Campaign rotates through route-copy, distract-and-strike, clone takedown, clone breach, paired-switch and clone-volley missions. Rewind and the replaying Echo remain required to clear Campaign objectives.
- The paired-switch mission asks the player to record a route through the violet plate, rewind, then reach the cyan plate while the Echo holds violet. The hold window tightens in later levels.
- The volley mission requires a recorded Arc Strike near a marked Echo group, then the clone must defeat that group during replay. The group grows later in the campaign.
- Arc-target kills are held at one HP until the clone replay lands the recorded Arc. Rewind checks the recorded route and required Arc before sending the Echo.
- Mission task text and navigation follow the active Echo step, correcting a mismatch between the visible task title and instruction.
- Endless now inserts escalating Echo missions into its task rotation. The six jobs cycle through route copy, distract-and-strike, clone takedown, clone breach, Echo switch, and clone volley. They use the Campaign rewind validation and clone replay handlers while leaving the existing Endless pacing and scoring in place.
- Practice now has a drill selector for those same six Echo jobs. Each drill resets its recording and target setup, explains the next action, and can be loaded again from the arena on desktop or mobile. Arc strikes are recorded during Practice so clone-attack drills can validate and replay them.
- The Echo Switch objective keeps its cyan destination active for the full switch window, even after the clone finishes replaying.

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

JavaScript syntax checks passed for the updated game scripts, and `git diff --check` found no whitespace errors. Interactive browser play was not available in this chat, so the Endless and Practice drills still need a hands-on desktop and mobile play-through before release. Physical touch controls and device-specific performance also need testing.
