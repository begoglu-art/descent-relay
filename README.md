# Descent Relay 0.17 QA2 — Four Worlds

A free, account-free precision-flight arcade designed for a Cloud9 event booth. Choose one of four equally available ship kits, steer and pulse thrust, deliver an optional capsule, and land safely across four progressively harder worlds. Replay to improve your score, then hand the station over to the next pilot. The physics are two-dimensional; a 2.5D renderer projects the craft, pod and carrier meshes and layers geological scenery behind the collision contour.

## Play

- [Event station](https://begoglu-art.github.io/descent-relay/?mode=booth)
- [Final-world practice](https://begoglu-art.github.io/descent-relay/?mode=cindra)
- [Local spectator board](https://begoglu-art.github.io/descent-relay/?mode=booth#leaderboard)

Desktop: left/right arrows (or A/D) tilt, Up/Space/W thrust, C drops the capsule, F docks or undocks. Touch: hold either steering button and thrust independently. Amber capsule guidance predicts a safe drop. Pulse the engine to manage heat; avoid hazards and watch the landing instruments. Each successfully delivered capsule adds 600 points and 10 seconds, once per world. A clean landing advances the route; a crash costs time. A higher-scoring complete run records a local ghost. No audio samples or soundtrack: Web Audio synthesizes motor, attitude jets, capsule braking and feedback. Mute is available.

| World | Max descent | Max drift | Max tilt | Center tolerance |
|---|---:|---:|---:|---:|
| Selene | 6.1 m/s | 3.7 m/s | 12° | ±3.6 m |
| Vestra | 5.2 m/s | 2.9 m/s | 9.5° | ±2.5 m |
| Nivalis | 5.1 m/s | 2.8 m/s | 9° | ±2.4 m |
| Cindra | 3.8 m/s | 1.8 m/s | 6° | ±1.3 m |

Cindra is the fourth and hardest caldera. Clear the rim, avoid ash vents and falling rocks, then brake into the tight landing envelope. Nivalis has a solid cave roof and a left-hand entrance. Terrain, wind, gravity and hazards are distinct.

| Ship | Advantage | Tradeoff |
|---|---|---|
| Stock | Standard fuel, heat, 2 hull points | — |
| Armor | 3 hull points | 8 fewer fuel units |
| Cooler | 25% less heat buildup | 6 fewer fuel units |
| Tank | 12 extra fuel units | 20% faster heat buildup |

## Why it fits the event

A station uses a 3-second preparation, 120-second wall-clock round, up to four +10-second bonuses, and a 16-second reset window: at most 179 seconds before automatic handoff. There is no event pause. Practice is separate. The local leaderboard supports a separate monitor on the same browser profile/origin, with anonymous generated pilot names by default; nicknames are optional. No server, login, analytics, external API or Wi-Fi needed after loading. The score uses successful landings, capsules, landing quality, fuel efficiency, combos and remaining time. A ghost and kit choice create reasons to replay rather than a one-shot demo.

Use one active round per station. For an offline booth, serve the bundled release locally:
```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```
Open http://127.0.0.1:8080/?mode=booth and http://127.0.0.1:8080/?mode=booth#leaderboard on the same origin/profile. Opening the HTML directly may work for solo practice, but file:// storage behavior is browser-specific. Clear site data to erase pilot scores and ghosts. Previous versions' records are isolated; Cindra practice is separately isolated.

## Design and build

The source is self-contained except for the separately editable final-approach module. The game bundles a single WebP geology atlas, assembled from original AI-assisted artwork created for this project; the projected meshes, terrain, particles, hazard visuals and synthesized effects are game code. No third-party game brands, code libraries, copyrighted music, network data or remote services are bundled. See `ASSETS.md`.

JetBrains IntelliJ IDEA Community 2022.3.3 (IC-223.8836.41) loaded the custom offline `descentBuild` application starter. Its real HTML lexer resolves the source insertion point, checks unique static IDs, canvas, flight controls and HUD, rejects external scripts and emits the distributable HTML and SHA-256 evidence. No GUI editing or commercial IDE/AI trial is claimed.
```sh
IDEA_HOME=/absolute/path/to/idea-IC-223.8836.41 bash tools/idea/build.sh
node tests/booth.test.cjs
node tests/render-cache.test.cjs
cmp dist/index.html docs/index.html
```
The included `dist/index.html` works without the IDE. `docs` is the GitHub Pages mirror. `BUILD-EVIDENCE.txt` records the genuine latest build; `TEST-RESULTS.txt` records the actual test run. AI-assisted technical workflow: `AI_SHOWCASE.md`.

## Verification and limits

The tests exercise the actual runtime functions in a simulated DOM/audio/canvas, not a substitute physics engine. They verify 100 successive booth handoffs, real hazard geometry and impacts, cargo predictions, heat/energy, all 16 kit/world combinations, four complete deterministic input runs, ghost persistence, wall-clock bounds, multi-source pointer release including capture failure, no embedded recordings, and fresh cargo labels after cache reuse. The test-only traces (not in the game) complete four landings and deliveries without collisions for all kits, score 11,585, and use about 61.46 simulated seconds. This is replay/test evidence, not a human record or physical iPhone test. Cindra-only practice scoreboard now keeps the right mode in the desktop spectator URL. Actual device performance varies. No claim of physical iPhone acceptance.

MIT — see LICENSE.
