// Thornledger — "Pay the Verdant Debt", a roguelike deckbuilder game.
// Entry program for the make.fun best-roguelike-deckbuilder bounty
// (Node 22, standard library only, no network).
//
// The game itself is the static site under game/ (index.html plus ES
// modules, all art and sound procedural, playable offline in a desktop
// browser). This program hands it in: it copies game/ and screenshots/
// from beside this file into the output directory (/output in the grader,
// or $MAKEFUN_OUTPUT_DIR locally) and writes dossier.json there with the
// vendored make.fun library, so the dossier is byte-for-byte the one the
// gate rebuilds. Both grader runs write identical bytes: the copy is a
// plain recursive file copy and buildDossier is deterministic.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts   (then open the printed address)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: at most 4 screenshots of 256 KiB,
// game/ at most 993 entries and 48 MiB, paths at most 1000 bytes, and a
// 160 KiB dossier text budget. Passing them here means a local run refuses
// exactly what the gate would refuse, with the reason on stderr.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  // Preflight with plain-language failures, so a broken checkout is obvious
  // from a local run instead of surfacing as a gate refusal after submit.
  if (!existsSync(join(here, 'game', 'index.html'))) {
    throw new Error('game/index.html is missing beside main.ts — run from the repository root checkout');
  }
  if (!existsSync(join(here, 'screenshots'))) {
    throw new Error('screenshots/ is missing beside main.ts — the entry needs 3-4 screenshots, cover first');
  }
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
}

try {
  handIn();
  console.log(`Thornledger handed in: game/, screenshots/ and dossier.json written to ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: buildDossier refuses this entry (${err.message})`);
    console.error('Check the caps: <=4 screenshots of <=256 KiB, game/ <=993 files and <=48 MiB.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
