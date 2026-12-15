[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Mittominato/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Mittominato/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

# Lantern Twins — Spot the Difference

Two pictures. A handful of lies. Find every one.

Lantern Twins is a complete spot-the-difference game built for the
make.fun bounty above. Each level paints one richly illustrated scene
twice, side by side; the right-hand twin quietly disagrees in a
handful of places — a moon that changed its face, a pier sign with
the wrong number, a cat that wandered off. Click either picture
where they disagree and gold rings mark the find on **both** panels,
while the big REMAINING counter ticks down.

## The three scenes

1. **Harbour at Dusk** — lighthouse, fishing boats, pier lamps and
   the last light over the water.
2. **The Glass Greenhouse** — ferns, orchids, a butterfly, and one
   very smug frog.
3. **Mountain Village Market** — stalls, bunting, the tower clock
   and the market cat.

Every scene is drawn procedurally on canvas from the game's own
code — no image files, no libraries, no network. The two copies share
all geometry and seeded decoration, so they can only ever differ
exactly where the level definition says they do.

## How it plays

- **Easy / Normal / Hard** deal 5, 8 or 10 differences, with hearts
  and hints to match.
- Wrong clicks cost a heart, break your streak and shake the panel;
  clicking an already-found ring is free.
- Score rewards streaks and speed; finishing banks leftover hearts,
  hints and time under par. One to three stars per scene, saved with
  unlocks and best scores in `localStorage`.
- **Hint** pulses a dashed ring around one hiding place.
- **Lens** is a 2× magnifier that follows the pointer.
- Full keyboard play: arrows move a crosshair mirrored on both
  pictures, Enter marks, `H` hint, `M` lens, `P` pause, `R` restart,
  `1–3` switch level, `?` help.
- Synthesized WebAudio chimes (rising with your streak), buzzes and
  a little win fanfare — no audio files.
- Pause and help overlays, a win sheet with time / accuracy /
  mistakes / score, and a lose sheet that grey-rings the differences
  that got away.

## Running it

Serve the `game/` folder with any static file server and open
`index.html` in a desktop browser — it plays fully offline:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

Deep links: `?level=1..3`, `?difficulty=easy|normal|hard`, and
`?shot=1..4` for the staged screenshot poses.

To build the make.fun dossier (copies `game/` and `screenshots/` to
the output directory and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Sanity tests for the level data and scoring rules:

```sh
node tests/sanity-test.mjs
```

## Layout

| Path | What it is |
| --- | --- |
| `main.ts` | Dossier builder entrypoint (Node 22, stdlib only) |
| `vendor/makefun-game.ts` | Vendored make.fun library, copied unchanged from the kit |
| `game/index.html` | Page shell: HUD, controls, twin panels, overlays |
| `game/src/style.css` | Dusk-navy stage, lantern-gold HUD |
| `game/src/levels.js` | Level catalogue, difference points, pure scoring rules |
| `game/src/paint.js` | Shared canvas brushes (lamps, houses, people, signs…) |
| `game/src/scenes.js` | The three illustrated scenes, each painted twice |
| `game/src/game.js` | State, input, markers, lens, render loop, staged shots |
| `game/src/audio.js` | Synthesized sound effects |
| `game/src/main.js` | Boot and deep links |
| `screenshots/` | Four real renders of the game (`?shot=1..4`) |
| `tests/sanity-test.mjs` | Level/scoring sanity checks |

## License

MIT — see [LICENSE](LICENSE).
