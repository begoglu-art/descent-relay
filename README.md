# Descent Relay — Ghost Pilot 0.14 NM2

A three-world precision flight arcade designed for an event booth. Original procedural terrain and art, no external assets, no server dependency, no account required in the local release.

### Play on GitHub Pages

Open the Pages deployment of this repository with `?mode=booth`, or run locally as described below.

### License

MIT. See LICENSE.

### Run offline

* Extract the release ZIP.
* On a computer with Python 3, open a terminal in this folder and run:
  `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist`
  (Windows: `py -3 -m http.server 8080 --bind 127.0.0.1 --directory dist`.)
* Game: http://127.0.0.1:8080/?mode=booth
* Spectator monitor: http://127.0.0.1:8080/?mode=booth#leaderboard

Use the same browser profile and origin on both monitors. The score board reads localStorage, so no internet is required. Running the HTML file directly may work for solo play, but browser behavior for file:// storage across tabs varies; use the local server for the booth.

### Choose your ship

Tap one configuration before START RELAY. A three-second preparation lets you hold steering and thrust before launch. Fuel, cargo, motion and the clock wait for zero. The selection applies to all three worlds and any retries in that run. Practice remembers the choice until reload. The event station returns to Stock for each new player. No pilot has exclusive upgrades.

| Kit | Benefit | Cost |
| --- | --- | --- |
| Stock | Standard fuel, heat and 2 hull points | None |
| Armor | 3 hull points against airborne hazards | 8 fewer fuel units at spawn |
| Cooler | 25% less heat buildup during burns | 6 fewer fuel units at spawn |
| Tank | 12 extra fuel units at spawn | 20% faster heat buildup |

The ship keeps the same landing tolerances, collision geometry, thrust and fuel consumption across kits. Armor only protects against hazards. Terrain and cave collisions remain lethal.

### Play

Game audio is enabled by default and starts after the first Start/flight gesture (mobile browser autoplay policy). Main engine roar, independent left/right attitude-control jets and capsule braking are synthesized in real time using Web Audio; the sounds follow actual engine and attitude state. Sound off persists locally. Audio is silent on pause, focus loss, mute, and end of run. The final 15 seconds use the existing visual warning only; no embedded countdown music, recorded audio, or soundtrack is present in this release. The existing procedural engine, attitude jets, capsule braking, rumble and event beeps are retained unchanged. No audio downloads are needed.

Arrow keys or A/D: rotate left or right. Up / Space / W: hold main thrust. C: release capsule. F: dock / reconnect / undock. On touch devices, hold a steering button and thrust independently with two thumbs. Amber capsule button means the predicted cargo trajectory intersects the cargo zone. Land on the cyan platform while keeping horizontal and vertical speed and attitude within limits. Dock beneath the support carrier to refuel. Avoid the actual terrain and moving hazards. Selene now has steep crater rims, Vestra now has a deep, tight canyon with much higher walls, stronger gravity and crosswind, a 96-unit platform and tougher landing tolerances. Its right-side rockfall threatens the approach while leaving a safe, skill-dependent route. On Nivalis, enter the left vertical shaft around the entry beacon, descend below the solid overhang, then travel through the narrow chamber to the landing pad. The ceiling and stalactites are solid polygons tested against the rotated hull and cargo trajectory; a direct drop from above the pad is blocked. Vestra and Nivalis carry extra starting fuel for the more demanding routes. Orange paths warn 1.25 seconds before the debris or rockfall begins. Ice eruptions have a visible danger column. A hit costs hull integrity and 12% fuel; a second hit wrecks the standard lander, or a third hit with Armor. Holding thrust too long overheats the engine and shuts it off until the heat falls. Pulse thrust and use the carrier strategically. A clean consecutive landing increases the streak bonus; precise landings and close calls are worth extra points. When DROP NOW appears, tap CAPSULE or press C. A successful landing inside the amber zone earns 600 points and 10 seconds, once per planet. Release alone earns nothing. A failed drop, hard impact or late delivery gives no bonus. A successful delivery survives a crash on that planet. The flight clock starts at 120 seconds and can reach 150 seconds with all three bonuses. Remaining time also counts toward the completion score.

**Event mode** uses a wall clock starting at 120 seconds with up to 30 bonus seconds, no pause, automatic score recording with a generated nickname, an optional nickname editor, and a 16-second reset window. The dedicated ?mode=booth URL locks the station in event mode. The default URL allows practice with pause/resume or an event-mode toggle. Run one active game per station. The spectator view should be opened using the leaderboard link rather than a second running game. Earlier records, including 0.13, stay in the browser under their original key and are not mixed into the new cargo ranking. Practice scores and event scores are ranked separately, so pausing in practice cannot affect event ranks. Today's leaderboard is ranked by score, landed worlds, crashes, then completion timestamp; latest 1,000 entries are retained in this browser. No personal data or remote telemetry is required.

### Ghost Pilot

Finish all three worlds to set a ghost on this device. A higher-scoring clear replaces it. On the next run, a purple outline shows the best pilot’s successful attempt on each world, sampled at 20 Hz and aligned with your spawn. Overlapping ships hide the ghost. The landing split compares cumulative elapsed time, including retries. Positive means slower. The ghost cannot collide or claim rewards. Ghost on/off appears after the first clear. Event handoff restores the default. Practice and event use separate local data. The ghost carries no name or ID and expires from play on the next local calendar day. Clear site storage to erase records.

Landing efficiency uses the world's standard fuel allowance less actual burn and fuel lost to damage on the successful attempt, floored at zero. Refuelling supports longer flights without extra efficiency points. The same reference inputs produced 8,941 points for all four kits. The canyon capsule has bounded lateral correction above 150 world units of clearance. Its preview and flight share the same integration routine. The safe interval on the recorded reference route increased from 23 to 101 steps at 120 Hz. Timing still depends on position, velocity and intervening terrain.

With all three time awards, one event station budgets at most 3 + 150 + 16 = 169 seconds from Start to reset. A suspended browser reconciles the deadline on return. Practice supports pause. Avoid running multiple games at once on a slow device. The event clock includes time lost to rendering stalls.

### Final approach

When the landing gear is below 10 m above the pad and within 17 m of its center, three instruments show signed readings beside the limits for the current planet. Positive means down for descent and right for drift and tilt. Climbing faster than 0.2 m/s triggers COAST. A check means the value is within limits. An exclamation mark calls for correction. BRAKE means reduce descent speed. LEVEL OUT means reduce tilt. The center arrow points toward the pad. OFF PAD means the ship is outside the lateral landing tolerance even if all three instruments pass. ON TARGET reports the current state only. Rocks, terrain, wind and hazards can still spoil the landing. ALT measures local ground clearance. FINAL measures height above the pad.

| World | Max descent | Max drift | Max tilt | Center tolerance |
| --- | ---: | ---: | ---: | ---: |
| Selene | 6.1 m/s | 3.7 m/s | 12° | ±3.6 m |
| Vestra | 5.2 m/s | 2.9 m/s | 9.5° | ±2.5 m |
| Nivalis | 5.1 m/s | 2.8 m/s | 9° | ±2.4 m |

### Build from source

The included dist/index.html is playable without a build. To edit the game, use src/index.html and src/approach.js. The final-approach module also supplies the touchdown checks. The custom IntelliJ IDEA application command is retained. It ran successfully on v0.13. The original v0.14 package was independently linked. For the current NM2 release, a real IntelliJ IDEA Community build (IC-223.8836.41) ran the custom headless descentBuild command; the IDE HTML lexer validated 139 tags and 51 unique IDs. Its output matched the independently linked HTML byte for byte. See BUILD-EVIDENCE.txt. No manual GUI editing or IDE JavaScript inspection is claimed. On Linux with zip and IntelliJ IDEA Community 2022.3.3 installed, run

```sh
IDEA_HOME=/absolute/path/to/idea-IC-223.8836.41 bash tools/idea/build.sh
node tests/booth.test.cjs
```

The script compiles the plugin with the bundled JDK, loads it in an isolated temporary IDE profile and runs descentBuild headlessly. The IDE HTML lexer identifies the inline insertion point and checks static IDs, game controls and external script references. The command assembles dist/index.html and writes input/output digests to BUILD-EVIDENCE.txt. The temporary profile is removed on exit. The game contains no IDE binaries.

### Verification

With Node.js installed: `node tests/booth.test.cjs`.
Includes physics and scoring checks, three full trajectories from original spawn points, two simultaneous pointer inputs, capsule delivery and reconnection, docking/refuel, wall-clock event timeout, leaderboard persistence, score isolation between versions, real hazard damage, heat shutoff and recovery, solid cave collisions, blocked above-roof cargo drops, a fully reachable cave route, 100 successive reset cycles, Web Audio graph/state checks (gesture unlock, independent engine/jet/capsule channels, overheat, fuel exhaustion, mute, background and pause), and progressive canyon difficulty. The trajectory solver is test-only, not included in gameplay. Synthetic and simulated testing does not replace real device/user testing.

The tests cover approach visibility, signed speed, tilt, center offsets, exact and just-over limits, pause, restart and reproducibility of the packaged HTML. A prior v0.13 browser layout review used 390 × 844 and 812 × 375 CSS pixel frames in Chrome. No physical device acceptance is claimed for v0.14 NM2.

The suite verifies all 12 combinations of ship and world. tests/cargo-inputs.json drives one continuous Stock run using only steering, thrust and capsule controls. The timed event in a real browser can have a different remaining time and score from the fixed-rate simulation. No replay controls are included in the deployed game.

## 0.14 difficulty tuning
Vestra (world 2) landing width 98 → 96 world units; vertical limit 5.4 → 5.2 m/s; lateral limit 3.0 → 2.9 m/s; tilt limit 10° → 9.5°. The four-dimensional permitted touchdown envelope is about 15% smaller; final approach display matches those limits. Selene, Nivalis, flight controls and cargo guidance remain unchanged. Original reference route remains valid. Scores and ghosts from 0.13 remain in their original storage key. No new audio was created. Physical phone testing and real-device audio verification are still outstanding.

## 0.14 NM — music-free
The NM runtime changes from v0.14 were the removal of its embedded countdown music, decoder/player and their lifecycle calls, plus a display label. The countdown warning remains visual. Physics, ranking/ghost keys, scoring and procedural sound effects are unchanged. See TEST-RESULTS.txt.


## 0.14 NM2 pointer fallback
If the pointer capture operation fails, release/cancel outside the original flight button is now handled at window capture phase. Only the matching pointer source is removed; other fingers, keyboard sources and the existing button-level lost-capture path remain intact. This prevents a potentially stuck motor/jet without changing its physics, timing or audio. The DOM-double test intentionally throws on pointer capture, reproduces the bug against NM, and passes against NM2. This is not evidence of a real-device reproduction.
