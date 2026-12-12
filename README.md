# Thornledger — Pay the Verdant Debt

[![Make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![Rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/aurorabelle788/best-roguelike-deckbuilder-game-20261212-1600-v1/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![Reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/aurorabelle788/best-roguelike-deckbuilder-game-20261212-1600-v1/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder for the [make.fun best roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

You are a botanist-alchemist who owes a debt to **The Verdant Creditor**, the
ledger-keeper at the top of a living briar tower. Climb 15 branching floors,
plant seeds, spores and grafts against briar beasts, build a deck that
combines into plans — poison gardens, thorn walls, strength-fed needle
storms — and settle the debt, or become compost.

## How to play

- **Map:** click a glowing room to enter it — Battle, Elite (relic spoils),
  Rest (heal or upgrade a card +), Shop (cards, relic, potions, card
  removal), Event (a choice with a trade-off), Treasure (free relic), and
  the Boss on floor 15. Every path climbs; choose your risks.
- **Combat:** 3 Energy, draw 5 cards a turn. Click a card, then click a
  beast to aim it; self/all cards play at once. The badge over each beast
  is its **intent** — `ATK 9`, `ATK 4×2`, `BLK 9`, `BUFF`, `HEX`,
  `CALL` — so you plan your Block before the hit lands.
- **Statuses:** Poison ticks every turn, Vulnerable takes +50% damage,
  Weak deals −25%, Strength adds damage, Thorns bites attackers, Regen
  heals. 33 cards across common/uncommon/rare, 12 relics, 3 potions,
  9 kinds of beast, elites and a two-phase boss.
- **Deckbuilding:** choose 1 of 3 cards after each battle (or skip),
  upgrade at Rest, prune at the Shop. HP persists across the run; death
  ends it. Runs are seeded — add `?seed=N` to the address to replay a tower.

## Controls

| Input | Action |
| --- | --- |
| Mouse | Select cards, target beasts, choose rooms and rewards |
| `1`–`9` | Select a card in hand |
| `E` / `Space` | End turn |
| `D` | View deck |
| `H` | Help overlay |
| `M` | Mute / unmute sound |
| `Esc` | Cancel targeting / close overlay |

## Run it

No build step, no dependencies, no network: the game is static files under
`game/` with all art and sound drawn/synthesised in code.

```sh
node serve.ts          # then open http://localhost:8080
# or serve game/ with any static HTTP server
```

Screenshot states (real game, staged deterministically):
`?shot=cover`, `?shot=map`, `?shot=reward`, `?shot=boss`, each with `&seed=N`.

Hand-in program (copies `game/` + `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

- `game/src/cards.js` — all 33 cards as data, upgrades, reward rolls
- `game/src/enemies.js` — briar beasts, encounters, telegraphed intents
- `game/src/combat.js` — the battle engine: energy, piles, statuses, potions
- `game/src/mapgen.js` — the branching 15-floor tower
- `game/src/relics.js` / `game/src/events.js` — passive keepsakes, event rooms
- `game/src/art.js` — every pixel procedural: backdrop, hero, beasts, motifs
- `game/src/render.js` — every screen, cards, intent badges, hit regions
- `game/src/input.js` — mouse + keyboard
- `game/src/audio.js` — procedural WebAudio sound effects
- `game/src/shots.js` — deterministic screenshot states
- `game/src/main.js` — run state and screen flow
- `game/src/rng.js` — seeded RNG (`?seed=N` replays a run)

## License

MIT — see [LICENSE](LICENSE).
