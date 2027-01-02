# Echo Survival · Current Review

## Completed in this pass

- Rewind no longer rejects an Arc Strike pressed just before the next recording tick. The pending action is written to the Echo tape before Rewind validates it.
- Echo Arc checks ignore the Echo mission's own barrier while still respecting unrelated arena cover.
- Echo targets no longer inherit shield requirements from a simultaneous Campaign task. Those requirements could leave Echo targets at 1 HP even when the recorded Arc replay landed.
- Campaign, Endless, and Practice now share the same Arc replay validation. Fixed a Practice group replay reference that stopped its Echo Assault drill from completing.
- Added regression coverage for Campaign Level 11's two-gate Dash route, cooldown state, and Echo replay.

## Checks completed

- Simulated all 100 Campaign level starts and each level's Rewind mission from recording through Echo outcome.
- Simulated the six Echo mission types across Campaign and the corresponding Endless mission variants.
- Simulated all six Practice Echo drills through their recorded route and outcome.
- Checked task text and destination routes for all 100 Campaign objectives and all 10 Endless task types.
- Checked the immediate Arc Strike → Rewind sequence, own-barrier line of sight, unrelated cover, and level 11 cooldown case.
- Desktop and mobile browser smoke checks passed in Edge for navigation, controls, Campaign Level 4, and result/upgrade flows. This is not a physical-device test.

## Remaining work

1. Test the public deployment after publishing this package, including a signed-out launch and one complete Campaign run. The currently published URL does not update from local files automatically.
2. Play on a real phone and desktop to check touch feel, frame rate, sound, camera behavior, and screen sizes outside the simulated browsers.
3. Ask new players to try Campaign levels 1–3 without coaching. Record where they hesitate or misunderstand the Echo loop.
4. Do a full hands-on pass of ordinary combat, hazard, and progression objectives across the campaign. The automated pass exercised all Rewind missions and objective instructions/routes, but did not manually play every non-Rewind objective end to end.

## Honest release status

The Rewind failure class found in Levels 4, 11, and Endless 28 has been fixed and regression checked across the shared modes. The local build is ready for deployment testing. It is not verified bug-free: a live signed-out check, real-device checks, new-player playtesting, and hands-on completion of non-Rewind objectives remain.

## Core wording

- **Echo** — a replay of the player's recorded movement and actions.
- **Rewind** — sends that Echo along the recorded route.
- **Hunter** — an enemy in the arena.
- **Level** — a Campaign stage. **Task** — the current objective.
- **Recovery**, **Charge**, and **Risk Bonus** — the three rift rewards, named by their effects.
