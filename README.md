# The Lantern Keeper of Kampung Senja

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Alim-14-code/best-point-and-click-game-20261206-2000-r1/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Alim-14-code/best-point-and-click-game-20261206-2000-r1/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point-and-click game that plays offline in a desktop
browser — built for the make.fun competition
[best-point-and-click-game-20261206-2000](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
("Make the best point and click game", $100, top 50 paid).

## The game

Nara, a young lantern keeper in a twilight Indonesian village square, must
light the three festival lanterns before night falls. The whole scene is
painted in canvas code — dusk sky, early stars, a low moon, distant rooftops,
a great banyan tree, the keeper's hut, the old well — with Nara standing in
the square, hand lantern glowing.

**How to play**

1. **Oil Flask → Lantern of Dawn.** Select the flask in the inventory, then
   click the first lantern. Its dry wick drinks the oil and catches.
2. **Brass Key → Keeper's Hut.** The hut is locked; inside is the long taper.
   Unlock the door, take the taper, then click the tall Lantern of the River.
3. **Banyan Tree → fireflies.** Wake the fireflies sleeping in the roots —
   their living light is the only thing that will wake the damp wick of the
   Lantern of the Banyan.
4. **All three lit → the festival begins.** Win screen with your time and
   move count, plus a play-again button.

The **Old Well** is a flavour hotspot with a frog, cold water, and a hint
toward the banyan. Every click answers with a dialogue line from Nara.

**Controls:** mouse click to explore; click an inventory object to select it,
then click where to use it. Keyboard: **Tab** cycles hotspots, **Enter**
activates, **Esc** deselects. Sounds are synthesized WebAudio blips — no
audio files, no network requests, no external assets at all.

## Play it

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in a desktop browser. The game is plain static
files (`game/index.html` + ES modules); it also opens directly from disk.

Deterministic screenshot states are built in for the entry's screenshots:
`?shot=start` (title/intro), `?shot=play` (first lantern lit),
`?shot=solve` (hut unlocked, taper in hand, fireflies woken),
`?shot=end` (win screen, all three lanterns lit). The same URL always
paints the same frame.

## Files

- `game/index.html` — the page; loads `game/style.css` and `game/src/main.js`
- `game/src/config.js` — layout, hotspots, inventory, dialogue, seeded stars
- `game/src/world.js` — game state and the puzzle chain (pure, testable)
- `game/src/render.js` — all canvas painting: scene, Nara, HUD, overlays
- `game/src/input.js` — mouse + keyboard input
- `game/src/audio.js` — synthesized WebAudio sound effects
- `game/src/shots.js` — deterministic screenshot states
- `game/src/main.js` — bootstrap (live game, or one fixed frame per `?shot=`)
- `screenshots/` — four real renders of the game (1280×800)
- `main.ts` — Node 22 entry program: copies `game/` + `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged
- `serve.ts` — tiny static server for local play-testing
- `shots.json` — the four screenshot definitions

## License

MIT — see [LICENSE](LICENSE).
