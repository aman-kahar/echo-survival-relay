# Echo Survival · Current Review

## Campaign progression pass · 100 levels

Campaign now uses ten ten-level chapters with a planned learning curve:

| Levels | Chapter | Skill focus |
| --- | --- | --- |
| 1–10 | Echo Foundations | Learn the Rewind → Echo → action loop, then introduce Dash, Jump, Slide, Time Field, Nova Burst, Gravity Pull, Stun Pulse, and Timeline Break one at a time. Level 10 combines the basics. |
| 11–20 | Movement and Timing | Put recorded routes under pressure and introduce Dash as the chapter's Echo route action. |
| 21–30 | Barriers and Routes | Practice safe approaches, barrier breaks, and Jump routes. |
| 31–40 | Hunter Tracking | Read enemy markers and use Slide routes to reposition. |
| 41–50 | Echo Switches | Use Arc Strike in recorded routes and combine Echoes with switches and Hunters. |
| 51–60 | Group Combat | Chain Echo attacks through groups and reinforce Dash routes. |
| 61–70 | Shield Counters | Match enemy tells to familiar counters and use Jump routes. |
| 71–80 | Timed Pressure | Keep the Echo plan readable while objectives add time pressure and Slide routes. |
| 81–90 | Ambush Routes | Combine enemy groups, hazards, and route choices with Arc Strike. |
| 91–100 | Echo Mastery | Remix the learned skills and finish with a capstone that uses the full loop. |

Every Campaign level keeps an Echo mission as a required objective, while its main task adds a separate goal. The Echo jobs rotate among route replay, distraction into an Arc Strike, repeated Echo takedowns, Echo barrier breaks, holding a switch with an Echo, and attacking a group with an Echo. The level selector now shows the Echo action and main-task instruction separately. The first ten levels have short, fixed counts; later counts follow the existing difficulty ramp. Endless remains locked until Campaign level 10 is cleared.

The first-ten power lesson order is explicit: Rewind + Arc; Rewind + Dash; Rewind + Jump; Rewind + Slide; Rewind + Time Field; Rewind + Nova Burst; Rewind + Gravity Pull through its Hunter task; Rewind + Stun Pulse; Rewind + Timeline Break; then a Rewind capstone. Required-task powers and level instructions share one source so a level cannot advertise a different power from the one its objective checks.

Automated flow checks cover all 100 starts, objective preview/runtime goal parity, every level's Echo mission completion, the first-ten lesson order, task-power wording, decade route powers, increasing difficulty, and the level-10 Endless gate. Critical objective interactions also have targeted simulations. This validates the implemented progression logic; it does not replace a complete human playthrough of all non-Echo tasks.

## Completed in this pass

- Rewind no longer rejects an Arc Strike pressed just before the next recording tick. The pending action is written to the Echo tape before Rewind validates it.
- Echo Arc checks ignore the Echo mission's own barrier while still respecting unrelated arena cover.
- Echo targets no longer inherit shield requirements from a simultaneous Campaign task. Those requirements could leave Echo targets at 1 HP even when the recorded Arc replay landed.
- Campaign, Endless, and Practice now share the same Arc replay validation. Fixed a Practice group replay reference that stopped its Echo Assault drill from completing.
- Added regression coverage for Campaign Level 11's two-gate Dash route, cooldown state, and Echo replay.
- Arc Strike reach is now 8 metres with an 80-degree aim cone. The action, Echo replay, and barrier-hit checks use the same limit.
- Hunters now telegraph a distant charge and a marked ranged burst; Tank, Blink, and Ranged enemies use distinct ranged warnings and attacks. They can target a closer active Echo. A hit staggers the replay briefly; an Echo Ward blocks one hit.
- Enemy spawn stun and special-attack cooldowns are short enough for players to see a ranged move early in the encounter. Enemy spacing holds at attack range when there is clear line of sight instead of letting enemies orbit at contact distance.
- Added the Echo Ward pickup to Campaign Level 10 as an optional reward, to regular Endless pickups, to rare enemy drops, and as a repeatable Practice pickup. It arms the next Rewind only and does not satisfy or bypass a task.
- Endless tasks now progress through Warm-up, Build, Combine, Pressure, and Mastery pools. Difficulty rises at fixed task-completion thresholds, and Echo missions remain on the repeating signature cadence.

## Checks completed

- Simulated all 100 Campaign level starts and each level's Rewind mission from recording through Echo outcome.
- Simulated the six Echo mission types across Campaign and the corresponding Endless mission variants.
- Simulated all six Practice Echo drills through their recorded route and outcome.
- Checked task text and destination routes for all 100 Campaign objectives and all 10 Endless task types.
- Checked the immediate Arc Strike → Rewind sequence, own-barrier line of sight, unrelated cover, and level 11 cooldown case.
- Checked Arc Strike's new range and cone, Endless phase boundaries and difficulty, each enemy's telegraph toward an active Echo, Echo Ward absorption and replay stagger, Endless Ward scheduling, rewind carry, and Practice pickup collection.
- Simulated naturally spawned Hunter, Tank, Blink, and Ranged enemies in Campaign and Endless: each used its distinct ranged attack within six seconds, and ignoring its warning reduced player health from beyond contact range.
- Repeated the naturally spawned ranged-attack and player-damage check in Edge at desktop and mobile viewport sizes.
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
