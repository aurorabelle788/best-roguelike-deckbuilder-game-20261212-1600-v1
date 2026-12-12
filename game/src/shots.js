// shots.js — deterministic staged states for screenshots (?shot=cover|map|
// reward|boss&seed=N). These are real game states drawn by the real
// render.js — a mid-combat turn with intents up, the branching map half
// climbed, a card reward, and the boss — frozen at a fixed animation time
// so the same seed always renders the same frame.

import { makeCard } from './cards.js';
import { startCombat } from './combat.js';
import { makeEnemy, rollIntent } from './enemies.js';
import { reachableNodes } from './mapgen.js';

function dressRun(run) {
  run.hp = 54;
  run.maxHp = 75;
  run.gold = 132;
  run.relics = ['iron_bark', 'serpent_fang', 'dew_vial'];
  run.potions = ['dew', 'thorn'];
  run.deck = [
    ...run.deck,
    makeCard('venom_seed'), makeCard('spore_cloud'), makeCard('vine_lash', true),
    makeCard('grafted_muscle'), makeCard('rot_bloom'), makeCard('root_wall'),
  ];
}

function stageCover(run) {
  dressRun(run);
  run.floor = 6;
  const combat = startCombat(run, 'battle', 6);
  combat.enemies = ['thorn_ape', 'venom_moth', 'briar_pup'].map((id) => makeEnemy(run.rng, id, 6));
  combat.enemies[0].hp = 31; combat.enemies[0].maxHp = 46; combat.enemies[0].poison = 5;
  combat.enemies[1].hp = 24; combat.enemies[1].maxHp = 31; combat.enemies[1].vuln = 2;
  combat.enemies[2].hp = 27; combat.enemies[2].maxHp = 27; combat.enemies[2].block = 6;
  // Fixed, readable intents: big attack, hex, double bite.
  combat.enemies[0].intent = { kind: 'attack', dmg: 9, weight: 1 };
  combat.enemies[1].intent = { kind: 'debuff', weak: 1, vuln: 1, weight: 1 };
  combat.enemies[2].intent = { kind: 'attack', dmg: 4, hits: 2, weight: 1 };
  combat.hand = [
    makeCard('thorn_strike', true), makeCard('vine_lash', true), makeCard('spore_cloud'),
    makeCard('bark_guard'), makeCard('rot_bloom'),
  ];
  combat.energy = 3;
  combat.block = 8;
  combat.thorns = 3;
  combat.turn = 3;
  combat.selected = 1; // Vine Lash aimed: targeting rings show the plan
  combat.drawPile = combat.drawPile.slice(0, 7);
  combat.discard = [makeCard('seed_dart'), makeCard('thorn_strike'), makeCard('bark_guard')];
  combat.log = ['Turn 3. The briar rustles…', 'Played Spore Cloud.'];
  run.combat = combat;
  run.screen = 'combat';
}

function stageMap(run) {
  dressRun(run);
  // Walk a plausible path to floor 7 so visited/reachable read clearly.
  let current = null;
  for (let f = 0; f < 6; f++) {
    const options = reachableNodes(run.map, current);
    const node = options[Math.min(1, options.length - 1)];
    node.visited = true;
    current = node.id;
    run.floor = node.floor;
  }
  run.nodeId = current;
  run.reachableIds = reachableNodes(run.map, current).map((n) => n.id);
  run.screen = 'map';
}

function stageReward(run) {
  dressRun(run);
  run.floor = 7;
  run.offerCards = [makeCard('needle_storm'), makeCard('verdant_wrath'), makeCard('canopy_shield')];
  run.rewardLine = 'The beasts are compost. +28 gold · found a Thorn Bomb potion.';
  run.screen = 'reward';
}

function stageBoss(run) {
  dressRun(run);
  run.hp = 41;
  run.floor = 15;
  const combat = startCombat(run, 'boss', 15);
  const boss = makeEnemy(run.rng, 'verdant_creditor', 15);
  boss.hp = 132; boss.maxHp = 190; boss.poison = 8; boss.strength = 3;
  boss.intent = { kind: 'attack', dmg: 8, hits: 3, weight: 1 };
  const pup = makeEnemy(run.rng, 'briar_pup', 15);
  pup.hp = 19; pup.maxHp = 30;
  pup.intent = { kind: 'attack', dmg: 6, weight: 1 };
  combat.enemies = [boss, pup];
  combat.hand = [
    makeCard('worldtree_spear'), makeCard('catalyst'), makeCard('root_wall', true),
    makeCard('needle_storm'), makeCard('deep_roots'),
  ];
  combat.energy = 3;
  combat.block = 11;
  combat.strength = 2;
  combat.turn = 6;
  combat.drawPile = combat.drawPile.slice(0, 9);
  combat.discard = [makeCard('thorn_strike'), makeCard('spore_cloud'), makeCard('bark_guard'), makeCard('seed_dart')];
  combat.log = ['The Verdant Creditor opens the ledger!', 'Played Plague Garden.'];
  run.combat = combat;
  run.screen = 'combat';
}

export function stageShot(run, name) {
  run.frozenT = 1.35;
  if (name === 'cover') stageCover(run);
  else if (name === 'map') stageMap(run);
  else if (name === 'reward') stageReward(run);
  else if (name === 'boss') stageBoss(run);
  else return false;
  return true;
}

export { rollIntent };
