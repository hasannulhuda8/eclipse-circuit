# ECLIPSE CIRCUIT

A roguelike deckbuilder that runs offline in a desktop browser from static
files. Play cards to drop coloured charges into a six-slot ring around your
orb; line up three matching charges in a row to unleash **Resonance** on the
eclipse machines. Read each enemy's intent before you end your turn, draft
new cards, forge upgrades, collect relics, and cross a branching 12-node map
through three zones to the Eclipse Sovereign.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

- Click a card (or press `1`–`5`) to play it. `Space`/`E` ends the turn.
- Cyan, yellow and magenta cards insert a charge into the next empty ring
  slot, clockwise. Rotation cards spin every charge one step — use them to
  complete a Resonance line.
- Enemy intents (attack, shield, charge, energy drain) always show above
  the enemy before you commit.
- Same seed, same run: append `?seed=12345` to share a deterministic run.

## Contents

- 18 card designs, a 10-card starter deck, card rewards and forge upgrades
- 5 normal enemies, 2 elites and 1 boss, each a distinct machine-shape with
  its own intent cycle
- 4 passive relics, a branching map, victory/defeat/restart
- All art is vector-drawn on canvas; sound is generated with WebAudio.
  No network requests, no external assets.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hasannulhuda8/eclipse-circuit/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hasannulhuda8/eclipse-circuit/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
