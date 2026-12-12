// combat.js — the battle engine of Thornledger.
// Energy, hand, draw/discard/exhaust piles, Block, Poison, Vulnerable,
// Weak, Strength, Thorns and Regen; enemy intents resolve one beast at a
// time so the player watches the plan they made succeed or fail.
// Every visible consequence is pushed to combat.fx for render.js to float,
// flash and shake; sound names are pushed to combat.sounds for main.js.

import { cardView, makeCard } from './cards.js';
import { ENEMIES, makeEnemy, rollEncounter, rollIntent } from './enemies.js';

export const POTIONS = {
  dew: { name: 'Dew Draught', glyph: 'drop', hue: '#38bdf8', text: 'Heal 15 HP.' },
  surge: { name: 'Sap Surge', glyph: 'bolt', hue: '#facc15', text: 'Gain 2 Energy.' },
  thorn: { name: 'Thorn Bomb', glyph: 'seed', hue: '#f97316', text: 'Deal 12 damage to ALL enemies.' },
};
export const MAX_POTIONS = 3;

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

function fx(combat, target, text, color, big = false) {
  combat.fx.push({ target, text, color, big, t: 0, seed: combat.fx.length * 0.37 });
}

function log(combat, line) {
  combat.log.push(line);
  if (combat.log.length > 5) combat.log.shift();
}

export function startCombat(run, kind, floor) {
  const ids = rollEncounter(run.rng, kind, floor);
  const combat = {
    kind,
    floor,
    enemies: ids.map((id) => makeEnemy(run.rng, id, floor)),
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [],
    discard: [],
    exhaust: [],
    energy: 3,
    maxEnergy: 3,
    block: hasRelic(run, 'iron_bark') ? 8 : 0,
    strength: hasRelic(run, 'ember_root') ? 1 : 0,
    thorns: hasRelic(run, 'thorn_crown') ? 3 : 0,
    regen: 0,
    weak: 0,
    vuln: 0,
    poison: 0,
    blockPerTurn: 0,
    blockNext: 0,
    poisonAllPerTurn: 0,
    drawPerTurn: 0,
    turn: 1,
    phase: 'player', // player | enemy | won | lost
    enemyQueue: [],
    selected: -1,
    fx: [],
    sounds: [],
    log: [],
    shake: 0,
  };
  for (const enemy of combat.enemies) rollIntent(run.rng, enemy);
  const opening = 5 + (hasRelic(run, 'seed_pouch') ? 1 : 0);
  if (hasRelic(run, 'deep_pockets')) combat.energy += 1;
  drawCards(run, combat, opening);
  const names = combat.enemies.map((e) => e.name).join(', ');
  log(combat, kind === 'boss' ? 'The Verdant Creditor opens the ledger!' : `Ambushed by ${names}!`);
  return combat;
}

export function drawCards(run, combat, count) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discard.length) return;
      combat.drawPile = run.rng.shuffle(combat.discard);
      combat.discard = [];
      log(combat, 'Discard pile shuffled into the deck.');
    }
    combat.hand.push(combat.drawPile.pop());
    combat.sounds.push('draw');
  }
}

function killCheck(run, combat, enemy) {
  if (enemy.hp > 0 || enemy.dead) return;
  enemy.hp = 0;
  enemy.dead = true;
  enemy.intent = null;
  run.stats.kills++;
  fx(combat, enemy, 'SLAIN', '#ffe29a', true);
  combat.sounds.push('death');
  log(combat, `${enemy.name} is compost now.`);
  if (hasRelic(run, 'leech_vine')) healPlayer(run, combat, 1, true);
  if (combat.enemies.every((e) => e.dead)) {
    combat.phase = 'won';
    combat.sounds.push('victory');
  }
}

export function healPlayer(run, combat, amount, quiet = false) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  const gained = run.hp - before;
  if (gained > 0 && !quiet) {
    fx(combat, 'hero', `+${gained} HP`, '#80ed99');
    combat.sounds.push('heal');
  }
  return gained;
}

// Damage to an enemy, honouring Vulnerable (+50%), Block and Thorns reply.
export function damageEnemy(run, combat, enemy, base, opts = {}) {
  if (enemy.dead) return 0;
  let dmg = base;
  if (!opts.raw) {
    if (opts.fromCard) dmg += combat.strength;
    if (combat.weak > 0 && opts.fromCard) dmg = Math.floor(dmg * 0.75);
    if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  }
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const through = dmg - blocked;
  enemy.hp -= through;
  enemy.flash = 0.22;
  if (through > 0) {
    fx(combat, enemy, `-${through}`, opts.color || '#ffd166', through >= 14);
    combat.sounds.push(through >= 14 ? 'bigHit' : 'hit');
    if (through >= 12) combat.shake = Math.max(combat.shake, 0.35);
  } else if (blocked > 0) {
    fx(combat, enemy, 'BLOCKED', '#adb5bd');
    combat.sounds.push('block');
  }
  killCheck(run, combat, enemy);
  return through;
}

// Damage to the player, honouring Vulnerable and Block; Thorns bite back.
export function damagePlayer(run, combat, base, attacker = null) {
  let dmg = base;
  if (combat.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(combat.block, dmg);
  combat.block -= blocked;
  const through = dmg - blocked;
  run.hp -= through;
  run.heroFlash = 0.25;
  if (through > 0) {
    fx(combat, 'hero', `-${through}`, '#ff8fa3', through >= 12);
    combat.sounds.push(through >= 12 ? 'bigHit' : 'hit');
    combat.shake = Math.max(combat.shake, through >= 10 ? 0.5 : 0.25);
  } else if (blocked > 0) {
    fx(combat, 'hero', 'BLOCKED', '#a8dadc');
    combat.sounds.push('block');
  }
  if (attacker && !attacker.dead && combat.thorns > 0 && base > 0) {
    fx(combat, attacker, `thorns -${combat.thorns}`, '#a7c957');
    damageEnemy(run, combat, attacker, combat.thorns, { raw: true, color: '#a7c957' });
  }
  if (run.hp <= 0) {
    run.hp = 0;
    combat.phase = 'lost';
    combat.sounds.push('defeat');
  }
  return through;
}

function applyToEnemy(run, combat, enemy, fxDef) {
  if (enemy.dead) return;
  if (fxDef.poison) {
    enemy.poison += fxDef.poison;
    fx(combat, enemy, `Poison ${enemy.poison}`, '#c77dff');
    combat.sounds.push('poison');
  }
  if (fxDef.poisonDouble && enemy.poison > 0) {
    enemy.poison *= 2;
    fx(combat, enemy, `Poison ${enemy.poison}!`, '#e0aaff', true);
    combat.sounds.push('poison');
  }
  if (fxDef.vuln) {
    enemy.vuln += fxDef.vuln;
    fx(combat, enemy, `Vulnerable ${fxDef.vuln}`, '#f4d35e');
  }
  if (fxDef.weak) {
    enemy.weak += fxDef.weak;
    fx(combat, enemy, `Weak ${fxDef.weak}`, '#90e0a8');
  }
}

// Play hand[handIndex] at enemies[targetIndex] (target ignored for self/all
// cards). Returns true when the card was played.
export function playCard(run, combat, handIndex, targetIndex = -1) {
  if (combat.phase !== 'player') return false;
  const card = combat.hand[handIndex];
  if (!card) return false;
  const view = cardView(card);
  if (view.unplayable || view.cost > combat.energy) return false;
  const target = targetIndex >= 0 ? combat.enemies[targetIndex] : null;
  if (view.target === 'enemy' && (!target || target.dead)) return false;

  combat.energy -= view.cost;
  combat.hand.splice(handIndex, 1);
  combat.selected = -1;
  run.stats.cardsPlayed++;
  combat.sounds.push('card');
  const f = view.fx;
  const targets = view.target === 'all'
    ? combat.enemies.filter((e) => !e.dead)
    : view.target === 'enemy' ? [target] : [];

  if (f.block) {
    combat.block += f.block;
    fx(combat, 'hero', `+${f.block} Block`, '#a8dadc');
    combat.sounds.push('block');
  }
  if (f.blockNext) combat.blockNext += f.blockNext;
  if (f.blockPerTurn) {
    combat.blockPerTurn += f.blockPerTurn;
    fx(combat, 'hero', `Bark +${f.blockPerTurn}/turn`, '#a8dadc');
  }
  if (f.strength) {
    combat.strength += f.strength;
    fx(combat, 'hero', `+${f.strength} Strength`, '#ef476f');
    combat.sounds.push('buff');
  }
  if (f.thorns) {
    combat.thorns += f.thorns;
    fx(combat, 'hero', `+${f.thorns} Thorns`, '#a7c957');
  }
  if (f.regen) {
    combat.regen += f.regen;
    fx(combat, 'hero', `+${f.regen} Regen`, '#80ed99');
  }
  if (f.poisonAllPerTurn) {
    combat.poisonAllPerTurn += f.poisonAllPerTurn;
    fx(combat, 'hero', 'Plague Garden blooms', '#c77dff', true);
  }
  if (f.drawPerTurn) combat.drawPerTurn += f.drawPerTurn;
  if (f.heal) healPlayer(run, combat, f.heal);
  if (f.energy) {
    combat.energy += f.energy;
    fx(combat, 'hero', `+${f.energy} Energy`, '#ffe29a');
  }

  for (const enemy of targets) {
    if (f.dmg) {
      const hits = f.hits || 1;
      for (let i = 0; i < hits && !enemy.dead; i++) {
        damageEnemy(run, combat, enemy, f.dmg, { fromCard: true });
      }
    }
    if (f.blockDmg) {
      damageEnemy(run, combat, enemy, combat.block, { fromCard: false, color: '#e9ecef' });
    }
    applyToEnemy(run, combat, enemy, f);
  }
  if (f.draw) drawCards(run, combat, f.draw);

  if (view.type === 'power' || f.exhaust) combat.exhaust.push(card);
  else combat.discard.push(card);
  log(combat, `Played ${view.displayName}.`);
  return true;
}

export function usePotion(run, combat, index) {
  const id = run.potions[index];
  if (!id || combat.phase !== 'player') return false;
  run.potions.splice(index, 1);
  if (id === 'dew') healPlayer(run, combat, 15);
  if (id === 'surge') {
    combat.energy += 2;
    fx(combat, 'hero', '+2 Energy', '#ffe29a');
  }
  if (id === 'thorn') {
    for (const enemy of combat.enemies.filter((e) => !e.dead)) {
      damageEnemy(run, combat, enemy, 12, { raw: true, color: '#f97316' });
    }
  }
  combat.sounds.push('relic');
  log(combat, `Drank ${POTIONS[id].name}.`);
  return true;
}

// Player ends the turn: hand is discarded (Withered exhausts), poison
// ticks on enemies, then each living beast acts on its telegraphed intent.
// Returns the queue main.js steps through with animation delays.
export function endPlayerTurn(run, combat) {
  if (combat.phase !== 'player') return [];
  combat.selected = -1;
  combat.sounds.push('endTurn');
  for (const card of combat.hand) {
    if (cardView(card).unplayable) combat.exhaust.push(card);
    else combat.discard.push(card);
  }
  combat.hand = [];

  // Poison ticks at the end of the player's turn.
  for (const enemy of combat.enemies) {
    if (enemy.dead || enemy.poison <= 0) continue;
    const tick = enemy.poison + (hasRelic(run, 'serpent_fang') ? 2 : 0);
    fx(combat, enemy, `poison -${tick}`, '#c77dff');
    combat.sounds.push('poison');
    enemy.hp -= tick;
    enemy.flash = 0.2;
    enemy.poison = Math.max(0, enemy.poison - 1);
    killCheck(run, combat, enemy);
  }
  if (combat.phase === 'won') return [];

  combat.phase = 'enemy';
  combat.enemyQueue = combat.enemies.filter((e) => !e.dead);
  return combat.enemyQueue;
}

// Resolve one beast's intent. Called by main.js on a timer.
export function enemyAct(run, combat, enemy) {
  if (enemy.dead || combat.phase !== 'enemy') return;
  const move = enemy.intent;
  if (!move) return;
  enemy.lunge = 0.32;
  if (move.kind === 'attack') {
    let dmg = Math.max(0, move.dmg + enemy.strength);
    if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
    const hits = move.hits || 1;
    for (let i = 0; i < hits; i++) {
      damagePlayer(run, combat, dmg, enemy);
      if (combat.phase === 'lost') return;
    }
    log(combat, `${enemy.name} hits for ${dmg}${hits > 1 ? ` × ${hits}` : ''}.`);
  }
  if (move.block) {
    enemy.block += move.block;
    fx(combat, enemy, `+${move.block} Block`, '#a8dadc');
    combat.sounds.push('block');
  }
  if (move.strength) {
    enemy.strength += move.strength;
    fx(combat, enemy, `+${move.strength} Strength`, '#ef476f');
    combat.sounds.push('buff');
  }
  if (move.weak) {
    combat.weak += move.weak;
    fx(combat, 'hero', `Weak ${move.weak}`, '#90e0a8');
    combat.sounds.push('debuff');
  }
  if (move.vuln) {
    combat.vuln += move.vuln;
    fx(combat, 'hero', `Vulnerable ${move.vuln}`, '#f4d35e');
    combat.sounds.push('debuff');
  }
  if (move.poison) {
    combat.poison += move.poison;
    fx(combat, 'hero', `Poison ${move.poison}`, '#c77dff');
    combat.sounds.push('poison');
  }
  if (move.summon && combat.enemies.filter((e) => !e.dead).length < 4) {
    const summoned = makeEnemy(run.rng, move.summon, combat.floor);
    rollIntent(run.rng, summoned);
    combat.enemies.push(summoned);
    fx(combat, summoned, 'SUMMONED', '#ffe29a', true);
    log(combat, `${enemy.name} calls a ${summoned.name}!`);
    combat.sounds.push('buff');
  }
}

// After every beast acted: tick player poison/regen, decay statuses,
// refresh energy and hand, roll fresh intents.
export function startPlayerTurn(run, combat) {
  if (combat.phase === 'lost' || combat.phase === 'won') return;
  combat.turn++;
  run.stats.turns++;

  if (combat.poison > 0) {
    fx(combat, 'hero', `poison -${combat.poison}`, '#c77dff');
    run.hp -= combat.poison;
    run.heroFlash = 0.25;
    combat.poison = Math.max(0, combat.poison - 1);
    if (run.hp <= 0) {
      run.hp = 0;
      combat.phase = 'lost';
      combat.sounds.push('defeat');
      return;
    }
  }
  if (combat.regen > 0) healPlayer(run, combat, combat.regen, true);

  combat.block = hasRelic(run, 'stone_seed') ? Math.floor(combat.block / 2) : 0;
  if (combat.blockNext > 0) {
    combat.block += combat.blockNext;
    combat.blockNext = 0;
  }
  if (combat.blockPerTurn > 0) combat.block += combat.blockPerTurn;
  if (combat.poisonAllPerTurn > 0) {
    for (const enemy of combat.enemies.filter((e) => !e.dead)) {
      enemy.poison += combat.poisonAllPerTurn;
      fx(combat, enemy, `Poison ${enemy.poison}`, '#c77dff');
    }
  }
  if (combat.weak > 0) combat.weak--;
  if (combat.vuln > 0) combat.vuln--;
  for (const enemy of combat.enemies) {
    enemy.block = 0;
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vuln > 0) enemy.vuln--;
    if (!enemy.dead) rollIntent(run.rng, enemy);
  }
  combat.energy = combat.maxEnergy;
  combat.phase = 'player';
  drawCards(run, combat, 5 + combat.drawPerTurn);
  log(combat, `Turn ${combat.turn}. The briar rustles…`);
}

// Gold + card/potion spoils for a won fight, by node kind.
export function rollSpoils(run, combat) {
  const base = combat.kind === 'boss' ? 120 : combat.kind === 'elite' ? run.rng.int(45, 70) : run.rng.int(16, 32);
  const gold = Math.round(base * (hasRelic(run, 'sun_coin') ? 1.25 : 1));
  const potion = run.potions.length < MAX_POTIONS && run.rng.chance(combat.kind === 'elite' ? 0.7 : 0.35)
    ? run.rng.pick(Object.keys(POTIONS))
    : null;
  return { gold, potion };
}

export { makeCard, ENEMIES };
