// main.js — Thornledger's run state and screen flow.
// Title → branching map → combat / shop / rest / event / treasure → card
// reward → map … → the Verdant Creditor on floor 15. Death ends the run;
// a new run gets a new seed (or ?seed=N for a reproducible tower).

import { Rng, hashSeed } from './rng.js';
import { STARTER_DECK, makeCard, cardView, rollCardOffer, cardPrice } from './cards.js';
import { generateMap, reachableNodes, nodeById } from './mapgen.js';
import { RELICS, rollRelic, relicPrice } from './relics.js';
import { rollEvent } from './events.js';
import {
  startCombat, playCard, usePotion, endPlayerTurn, enemyAct, startPlayerTurn,
  rollSpoils, hasRelic, POTIONS, MAX_POTIONS,
} from './combat.js';
import { draw } from './render.js';
import { bindInput } from './input.js';
import { sfx, toggleMute, isMuted } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const shotParam = params.get('shot');

export function createRun(seed) {
  const rng = new Rng(seed);
  return {
    rng,
    seedLabel: String(seed),
    screen: 'title',
    hp: 75,
    maxHp: 75,
    gold: 99,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [],
    potions: ['dew'],
    map: generateMap(rng),
    nodeId: null,
    reachableIds: [],
    floor: 1,
    combat: null,
    offerCards: [],
    rewardLine: '',
    shop: null,
    event: null,
    treasureRelic: null,
    treasureGold: 0,
    returnScreen: 'map',
    helpOpen: false,
    muted: false,
    mouse: { x: -100, y: -100 },
    hoverCard: -1,
    hits: [],
    tooltip: null,
    heroFlash: 0,
    frozenT: null,
    stats: { kills: 0, cardsPlayed: 0, turns: 0 },
    enemyTimer: null,
  };
}

let run = createRun(seedParam !== null ? seedParam : Math.floor(Math.random() * 900000 + 100000));
if (shotParam) stageShot(run, shotParam);

function refreshReachable() {
  run.reachableIds = reachableNodes(run.map, run.nodeId).map((n) => n.id);
}

function gainRelic(id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'amber_heart') {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
  sfx('relic');
}

function toMap() {
  run.combat = null;
  refreshReachable();
  run.screen = 'map';
}

function enterNode(node) {
  node.visited = true;
  run.nodeId = node.id;
  run.floor = node.floor;
  sfx('click');
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    run.combat = startCombat(run, node.kind, node.floor);
    run.screen = 'combat';
  } else if (node.kind === 'rest') {
    run.screen = 'rest';
  } else if (node.kind === 'shop') {
    const relicId = rollRelic(run.rng, run.relics);
    run.shop = {
      cards: rollCardOffer(run.rng, 5, node.floor).map((card) => ({ card, price: cardPrice(card), sold: false })),
      relic: relicId ? { id: relicId, price: relicPrice(), sold: false } : null,
      potion: { id: run.rng.pick(Object.keys(POTIONS)), price: 45, sold: false },
      removePrice: 75,
      removed: false,
    };
    run.screen = 'shop';
  } else if (node.kind === 'event') {
    const ev = rollEvent(run.rng);
    run.event = {
      ...ev,
      choices: ev.choices.map((c) => ({ ...c, disabled: c.needsGold !== undefined && run.gold < c.needsGold })),
    };
    run.screen = 'event';
  } else if (node.kind === 'treasure') {
    run.treasureRelic = rollRelic(run.rng, run.relics);
    run.treasureGold = run.rng.int(60, 100);
    run.screen = 'treasure';
  }
}

function combatWon() {
  const combat = run.combat;
  if (hasRelic(run, 'dew_vial')) run.hp = Math.min(run.maxHp, run.hp + 4);
  if (combat.kind === 'boss') {
    run.screen = 'victory';
    sfx('victory');
    return;
  }
  const spoils = rollSpoils(run, combat);
  run.gold += spoils.gold;
  let line = `The beasts are compost. +${spoils.gold} gold`;
  if (spoils.potion && run.potions.length < MAX_POTIONS) {
    run.potions.push(spoils.potion);
    line += ` · found a ${POTIONS[spoils.potion].name} potion`;
  }
  if (combat.kind === 'elite') {
    const relicId = rollRelic(run.rng, run.relics);
    if (relicId) {
      gainRelic(relicId);
      line += ` · relic: ${RELICS[relicId].name}!`;
    }
  }
  run.rewardLine = line + '.';
  const choices = hasRelic(run, 'glass_lens') ? 4 : 3;
  run.offerCards = rollCardOffer(run.rng, choices, run.floor);
  run.screen = 'reward';
  sfx('coin');
}

function checkCombatEnd() {
  const combat = run.combat;
  if (!combat) return;
  if (combat.phase === 'won') combatWon();
  else if (combat.phase === 'lost') run.screen = 'gameover';
}

function stepEnemyPhase() {
  const combat = run.combat;
  if (!combat || combat.phase !== 'enemy') return;
  const next = combat.enemyQueue.find((e) => !e.dead);
  if (!next) {
    startPlayerTurn(run, combat);
    checkCombatEnd();
    return;
  }
  combat.enemyQueue = combat.enemyQueue.filter((e) => e !== next);
  enemyAct(run, combat, next);
  checkCombatEnd();
  if (run.screen === 'combat' && combat.phase === 'enemy') {
    run.enemyTimer = setTimeout(stepEnemyPhase, 620);
  }
}

function doEndTurn() {
  const combat = run.combat;
  if (run.screen !== 'combat' || !combat || combat.phase !== 'player' || run.helpOpen) return;
  endPlayerTurn(run, combat);
  if (combat.phase === 'won') { combatWon(); return; }
  run.enemyTimer = setTimeout(stepEnemyPhase, 520);
}

function selectOrPlayCard(index) {
  const combat = run.combat;
  if (run.screen !== 'combat' || !combat || combat.phase !== 'player') return;
  const card = combat.hand[index];
  if (!card) return;
  const view = cardView(card);
  if (view.unplayable || view.cost > combat.energy) {
    sfx('debuff');
    return;
  }
  if (view.target === 'enemy') {
    combat.selected = combat.selected === index ? -1 : index;
    sfx('card');
  } else {
    playCard(run, combat, index);
    checkCombatEnd();
  }
}

function resolveEventChoice(choice) {
  const rng = run.rng;
  switch (choice.effect) {
    case 'willow_drink':
      run.hp = Math.min(run.maxHp, run.hp + 18);
      run.deck.push(makeCard('withered'));
      break;
    case 'willow_tap':
      run.gold += 60;
      run.hp = Math.max(1, run.hp - 6);
      break;
    case 'mole_bet':
      run.gold -= 50;
      if (rng.chance(0.5)) { run.gold += 110; sfx('coin'); }
      break;
    case 'mole_charm': {
      run.gold -= 40;
      const id = rollRelic(rng, run.relics);
      if (id) gainRelic(id); else run.gold += 40;
      break;
    }
    case 'shrine_blood': {
      run.hp = Math.max(1, run.hp - 8);
      const candidates = run.deck.filter((c) => !c.upgraded);
      if (candidates.length) rng.pick(candidates).upgraded = true;
      break;
    }
    case 'shrine_gold':
      run.gold -= 75;
      run.maxHp += 10;
      run.hp += 10;
      break;
    case 'seedling_help': {
      run.gold -= 30;
      const rare = rollCardOffer(rng, 3, 15).find((c) => cardView(c).rarity === 'rare') || makeCard('verdant_wrath');
      run.deck.push(rare);
      break;
    }
    case 'seedling_rob':
      run.gold += 45;
      run.deck.push(makeCard('withered'));
      break;
    case 'pool_remove': {
      const idx = run.deck.findIndex((c) => c.id === 'withered');
      if (idx >= 0) run.deck.splice(idx, 1);
      else if (run.deck.length > 5) run.deck.splice(rng.int(0, run.deck.length - 1), 1);
      break;
    }
    case 'pool_drink':
      run.hp = Math.min(run.maxHp, run.hp + 8);
      if (run.potions.length < MAX_POTIONS) run.potions.push(rng.pick(Object.keys(POTIONS)));
      break;
    default:
      break;
  }
  sfx('click');
  toMap();
}

const handlers = {
  onAnyGesture() {},
  onEmptyClick() {
    if (run.screen === 'combat' && run.combat) run.combat.selected = -1;
  },
  onHit(hit) {
    const combat = run.combat;
    switch (hit.id) {
      case 'startRun':
        refreshReachable();
        run.screen = 'map';
        sfx('click');
        break;
      case 'newRun': {
        // Mutate in place: input.js holds this object identity.
        const seed = Math.floor(Math.random() * 900000 + 100000);
        const muted = run.muted;
        Object.assign(run, createRun(seed));
        run.muted = muted;
        refreshReachable();
        run.screen = 'map';
        break;
      }
      case 'mapNode': {
        const node = nodeById(run.map, hit.data);
        if (node && run.reachableIds.includes(node.id)) enterNode(node);
        break;
      }
      case 'handCard':
        selectOrPlayCard(hit.data);
        break;
      case 'enemy':
        if (combat && combat.selected >= 0) {
          playCard(run, combat, combat.selected, hit.data);
          checkCombatEnd();
        }
        break;
      case 'endTurn':
        doEndTurn();
        break;
      case 'potion':
        if (run.screen === 'combat' && combat) {
          usePotion(run, combat, hit.data);
          checkCombatEnd();
        }
        break;
      case 'rewardCard':
        run.deck.push(run.offerCards[hit.data]);
        sfx('card');
        toMap();
        break;
      case 'skipReward':
        toMap();
        break;
      case 'shopCard': {
        const slot = run.shop.cards[hit.data];
        if (slot && !slot.sold && run.gold >= slot.price) {
          run.gold -= slot.price;
          slot.sold = true;
          run.deck.push(slot.card);
          sfx('coin');
        }
        break;
      }
      case 'shopRelic':
        if (run.shop.relic && run.gold >= run.shop.relic.price) {
          run.gold -= run.shop.relic.price;
          run.shop.relic.sold = true;
          gainRelic(run.shop.relic.id);
        }
        break;
      case 'shopPotion':
        if (run.shop.potion && run.gold >= run.shop.potion.price && run.potions.length < MAX_POTIONS) {
          run.gold -= run.shop.potion.price;
          run.shop.potion.sold = true;
          run.potions.push(run.shop.potion.id);
          sfx('coin');
        }
        break;
      case 'shopRemove':
        if (run.gold >= run.shop.removePrice && !run.shop.removed) {
          run.returnScreen = 'shop';
          run.screen = 'remove';
        }
        break;
      case 'leaveShop':
        toMap();
        break;
      case 'restHeal':
        run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3));
        sfx('heal');
        toMap();
        break;
      case 'restUpgrade':
        run.returnScreen = 'map';
        run.screen = 'upgrade';
        break;
      case 'upgradeCard': {
        const card = run.deck.find((c) => c.uid === hit.data);
        if (card && !card.upgraded) {
          card.upgraded = true;
          sfx('buff');
          toMap();
        }
        break;
      }
      case 'removeCard': {
        const idx = run.deck.findIndex((c) => c.uid === hit.data);
        if (idx >= 0) {
          run.deck.splice(idx, 1);
          if (run.returnScreen === 'shop') {
            run.gold -= run.shop.removePrice;
            run.shop.removed = true;
            run.screen = 'shop';
          } else toMap();
          sfx('click');
        }
        break;
      }
      case 'eventChoice':
        resolveEventChoice(run.event.choices[hit.data]);
        break;
      case 'takeTreasure':
        if (run.treasureRelic) gainRelic(run.treasureRelic);
        else { run.gold += run.treasureGold; sfx('coin'); }
        toMap();
        break;
      case 'deck':
        if (run.screen !== 'deck') {
          run.returnScreen = run.screen;
          run.screen = 'deck';
        }
        break;
      case 'closeDeck':
        run.screen = run.returnScreen === 'deck' ? 'map' : run.returnScreen;
        if (run.screen === 'upgrade' || run.screen === 'remove') run.screen = 'map';
        break;
      case 'help':
        run.helpOpen = true;
        break;
      case 'closeHelp':
        run.helpOpen = false;
        break;
      case 'mute':
        run.muted = toggleMute();
        break;
      default:
        break;
    }
  },
  onEndTurnKey() {
    doEndTurn();
  },
  onCardKey(index) {
    selectOrPlayCard(index);
  },
  onEscape() {
    if (run.helpOpen) run.helpOpen = false;
    else if (run.screen === 'combat' && run.combat) run.combat.selected = -1;
    else if (run.screen === 'deck') run.screen = run.returnScreen;
  },
  onDeckKey() {
    if (run.screen === 'deck') run.screen = run.returnScreen;
    else if (!['title', 'gameover', 'victory'].includes(run.screen)) {
      run.returnScreen = run.screen;
      run.screen = 'deck';
    }
  },
  onHelpKey() {
    run.helpOpen = !run.helpOpen;
  },
  onMuteKey() {
    run.muted = toggleMute();
  },
  onEnterKey() {
    if (run.screen === 'title') handlers.onHit({ id: 'startRun' });
    else if (run.screen === 'gameover' || run.screen === 'victory') handlers.onHit({ id: 'newRun' });
  },
};

// ---------------------------------------------------------------- boot
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
bindInput(canvas, run, handlers);

let lastMs = performance.now();
let lastStatus = '';
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastMs) / 1000);
  lastMs = nowMs;
  const t = run.frozenT !== null ? run.frozenT : nowMs / 1000;

  if (run.heroFlash > 0) run.heroFlash -= dt;
  const combat = run.combat;
  if (combat) {
    combat.shake = Math.max(0, combat.shake - dt * 1.6);
    for (const enemy of combat.enemies) {
      if (enemy.flash > 0) enemy.flash -= dt;
      if (enemy.lunge > 0) enemy.lunge -= dt;
    }
    for (const f of combat.fx) f.t += dt;
    combat.fx = combat.fx.filter((f) => f.t < 1.15);
    while (combat.sounds.length) sfx(combat.sounds.shift());
  }

  draw(ctx, run, t);

  const status = `${run.screen} floor ${run.floor} hp ${run.hp}/${run.maxHp} gold ${run.gold} deck ${run.deck.length}`;
  if (statusEl && status !== lastStatus) {
    lastStatus = status;
    statusEl.textContent = `Thornledger: ${status}`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for headless playtests (read-only inspection + the same handlers
// a player triggers). Harmless in normal play.
window.__thornledger = {
  get run() { return run; },
  handlers,
  hashSeed,
  isMuted,
};
