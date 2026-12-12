// cards.js — every card in Thornledger: seeds, spores and grafts the
// botanist-alchemist plants against the briar beasts of the living tower.
//
// A card definition is plain data. `fx` is the effect bundle combat.js
// resolves; `up` overrides fields when the card is upgraded at a rest site
// (shown with a + after the name). Target: 'enemy' needs a click on a beast,
// 'all' hits every beast, 'self' needs no target.

export const RARITY_COLORS = {
  starter: '#9db38a',
  common: '#cfd8c2',
  uncommon: '#57c7d4',
  rare: '#f2b544',
};

export const TYPE_LABELS = { attack: 'Attack', skill: 'Skill', power: 'Power' };

// art: which procedural motif art.js paints in the card window.
// hue: the motif's main colour.
export const CARDS = {
  // ---- starter deck ----
  thorn_strike: {
    name: 'Thorn Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy',
    art: 'thorn', hue: '#e4572e', fx: { dmg: 6 }, up: { fx: { dmg: 9 } },
    text: 'Deal 6 damage.', upText: 'Deal 9 damage.',
  },
  bark_guard: {
    name: 'Bark Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self',
    art: 'bark', hue: '#8a5a33', fx: { block: 5 }, up: { fx: { block: 8 } },
    text: 'Gain 5 Block.', upText: 'Gain 8 Block.',
  },
  seed_dart: {
    name: 'Seed Dart', cost: 0, type: 'attack', rarity: 'starter', target: 'enemy',
    art: 'seed', hue: '#a7c957', fx: { dmg: 3 }, up: { fx: { dmg: 5 } },
    text: 'Deal 3 damage.', upText: 'Deal 5 damage.',
  },
  // ---- common ----
  vine_lash: {
    name: 'Vine Lash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    art: 'vine', hue: '#6a994e', fx: { dmg: 4, hits: 2 }, up: { fx: { dmg: 5, hits: 2 } },
    text: 'Deal 4 damage twice.', upText: 'Deal 5 damage twice.',
  },
  spore_cloud: {
    name: 'Spore Cloud', cost: 1, type: 'skill', rarity: 'common', target: 'all',
    art: 'spore', hue: '#bc6c25', fx: { poison: 4 }, up: { fx: { poison: 6 } },
    text: 'Apply 4 Poison to ALL enemies.', upText: 'Apply 6 Poison to ALL enemies.',
  },
  venom_seed: {
    name: 'Venom Seed', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    art: 'seed', hue: '#9b5de5', fx: { dmg: 4, poison: 3 }, up: { fx: { dmg: 6, poison: 5 } },
    text: 'Deal 4 damage. Apply 3 Poison.', upText: 'Deal 6 damage. Apply 5 Poison.',
  },
  root_wall: {
    name: 'Root Wall', cost: 2, type: 'skill', rarity: 'common', target: 'self',
    art: 'root', hue: '#606c38', fx: { block: 11 }, up: { fx: { block: 15 } },
    text: 'Gain 11 Block.', upText: 'Gain 15 Block.',
  },
  sap_drink: {
    name: 'Sap Drink', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    art: 'sap', hue: '#dda15e', fx: { heal: 5, exhaust: true }, up: { fx: { heal: 8, exhaust: true } },
    text: 'Heal 5 HP. Exhaust.', upText: 'Heal 8 HP. Exhaust.',
  },
  quick_graft: {
    name: 'Quick Graft', cost: 0, type: 'skill', rarity: 'common', target: 'self',
    art: 'graft', hue: '#90e0a8', fx: { draw: 2, exhaust: true }, up: { fx: { draw: 3, exhaust: true } },
    text: 'Draw 2 cards. Exhaust.', upText: 'Draw 3 cards. Exhaust.',
  },
  bramble_sweep: {
    name: 'Bramble Sweep', cost: 1, type: 'attack', rarity: 'common', target: 'all',
    art: 'bramble', hue: '#386641', fx: { dmg: 5 }, up: { fx: { dmg: 8 } },
    text: 'Deal 5 damage to ALL enemies.', upText: 'Deal 8 damage to ALL enemies.',
  },
  thorn_skin: {
    name: 'Thorn Skin', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    art: 'thorn', hue: '#283618', fx: { block: 4, thorns: 3 }, up: { fx: { block: 6, thorns: 5 } },
    text: 'Gain 4 Block and 3 Thorns.', upText: 'Gain 6 Block and 5 Thorns.',
  },
  pollen_blind: {
    name: 'Pollen Blind', cost: 1, type: 'skill', rarity: 'common', target: 'enemy',
    art: 'pollen', hue: '#f4d35e', fx: { weak: 2 }, up: { fx: { weak: 3 } },
    text: 'Apply 2 Weak.', upText: 'Apply 3 Weak.',
  },
  acid_rain: {
    name: 'Acid Rain', cost: 2, type: 'attack', rarity: 'common', target: 'all',
    art: 'rain', hue: '#00b4d8', fx: { dmg: 7, vuln: 1 }, up: { fx: { dmg: 10, vuln: 1 } },
    text: 'Deal 7 damage and apply 1 Vulnerable to ALL enemies.',
    upText: 'Deal 10 damage and apply 1 Vulnerable to ALL enemies.',
  },
  compost: {
    name: 'Compost', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    art: 'leaf', hue: '#7f5539', fx: { block: 6, draw: 1 }, up: { fx: { block: 9, draw: 1 } },
    text: 'Gain 6 Block. Draw 1 card.', upText: 'Gain 9 Block. Draw 1 card.',
  },
  // ---- uncommon ----
  grafted_muscle: {
    name: 'Grafted Muscle', cost: 1, type: 'power', rarity: 'uncommon', target: 'self',
    art: 'muscle', hue: '#ef476f', fx: { strength: 2 }, up: { fx: { strength: 3 } },
    text: 'Gain 2 Strength.', upText: 'Gain 3 Strength.',
  },
  photosynthesis: {
    name: 'Photosynthesis', cost: 1, type: 'power', rarity: 'uncommon', target: 'self',
    art: 'sun', hue: '#ffd166', fx: { regen: 3 }, up: { fx: { regen: 4 } },
    text: 'Gain 3 Regen (heal each turn).', upText: 'Gain 4 Regen (heal each turn).',
  },
  canopy_shield: {
    name: 'Canopy Shield', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self',
    art: 'canopy', hue: '#2a9d8f', fx: { block: 9, blockNext: 9 }, up: { fx: { block: 13, blockNext: 13 } },
    text: 'Gain 9 Block now and 9 Block next turn.',
    upText: 'Gain 13 Block now and 13 Block next turn.',
  },
  needle_storm: {
    name: 'Needle Storm', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy',
    art: 'needles', hue: '#118ab2', fx: { dmg: 3, hits: 4 }, up: { fx: { dmg: 4, hits: 4 } },
    text: 'Deal 3 damage 4 times.', upText: 'Deal 4 damage 4 times.',
  },
  rot_bloom: {
    name: 'Rot Bloom', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy',
    art: 'bloom', hue: '#7209b7', fx: { dmg: 8, poison: 6 }, up: { fx: { dmg: 11, poison: 9 } },
    text: 'Deal 8 damage. Apply 6 Poison.', upText: 'Deal 11 damage. Apply 9 Poison.',
  },
  catalyst: {
    name: 'Catalyst', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy',
    art: 'flask', hue: '#06d6a0', fx: { poisonDouble: true, exhaust: true },
    up: { fx: { poisonDouble: true }, cost: 1 },
    text: 'Double an enemy\'s Poison. Exhaust.', upText: 'Double an enemy\'s Poison.',
  },
  barkskin_rite: {
    name: 'Barkskin Rite', cost: 2, type: 'power', rarity: 'uncommon', target: 'self',
    art: 'bark', hue: '#99582a', fx: { blockPerTurn: 4 }, up: { fx: { blockPerTurn: 6 } },
    text: 'Gain 4 Block at the start of each turn.',
    upText: 'Gain 6 Block at the start of each turn.',
  },
  sundew_trap: {
    name: 'Sundew Trap', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy',
    art: 'trap', hue: '#f15bb5', fx: { vuln: 2, weak: 1 }, up: { fx: { vuln: 3, weak: 2 } },
    text: 'Apply 2 Vulnerable and 1 Weak.', upText: 'Apply 3 Vulnerable and 2 Weak.',
  },
  deep_roots: {
    name: 'Deep Roots', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self',
    art: 'root', hue: '#283618', fx: { energy: 1, draw: 1 }, up: { fx: { energy: 1, draw: 2 } },
    text: 'Gain 1 Energy. Draw 1 card.', upText: 'Gain 1 Energy. Draw 2 cards.',
  },
  thorn_barrage: {
    name: 'Thorn Barrage', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all',
    art: 'needles', hue: '#bc4749', fx: { dmg: 9 }, up: { fx: { dmg: 13 } },
    text: 'Deal 9 damage to ALL enemies.', upText: 'Deal 13 damage to ALL enemies.',
  },
  mirror_bark: {
    name: 'Mirror Bark', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    art: 'bark', hue: '#adb5bd', fx: { blockDmg: true }, up: { fx: { blockDmg: true, block: 5 } },
    text: 'Deal damage equal to your Block.', upText: 'Gain 5 Block. Deal damage equal to your Block.',
  },
  second_spring: {
    name: 'Second Spring', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self',
    art: 'sap', hue: '#80ed99', fx: { draw: 3, energy: 1, exhaust: true },
    up: { fx: { draw: 4, energy: 1, exhaust: true } },
    text: 'Draw 3 cards. Gain 1 Energy. Exhaust.', upText: 'Draw 4 cards. Gain 1 Energy. Exhaust.',
  },
  // ---- rare ----
  worldtree_spear: {
    name: 'Worldtree Spear', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy',
    art: 'spear', hue: '#faa307', fx: { dmg: 24 }, up: { fx: { dmg: 32 } },
    text: 'Deal 24 damage.', upText: 'Deal 32 damage.',
  },
  verdant_wrath: {
    name: 'Verdant Wrath', cost: 3, type: 'attack', rarity: 'rare', target: 'all',
    art: 'wrath', hue: '#d00000', fx: { dmg: 14, poison: 4 }, up: { fx: { dmg: 18, poison: 6 } },
    text: 'Deal 14 damage and apply 4 Poison to ALL enemies.',
    upText: 'Deal 18 damage and apply 6 Poison to ALL enemies.',
  },
  ancient_heartwood: {
    name: 'Ancient Heartwood', cost: 2, type: 'power', rarity: 'rare', target: 'self',
    art: 'heartwood', hue: '#9c6644', fx: { strength: 2, blockPerTurn: 3, regen: 2 },
    up: { fx: { strength: 3, blockPerTurn: 4, regen: 3 } },
    text: 'Gain 2 Strength, 3 Block each turn and 2 Regen.',
    upText: 'Gain 3 Strength, 4 Block each turn and 3 Regen.',
  },
  time_bloom: {
    name: 'Time Bloom', cost: 0, type: 'skill', rarity: 'rare', target: 'self',
    art: 'bloom', hue: '#4cc9f0', fx: { energy: 2, draw: 2, exhaust: true },
    up: { fx: { energy: 2, draw: 3, exhaust: true } },
    text: 'Gain 2 Energy. Draw 2 cards. Exhaust.', upText: 'Gain 2 Energy. Draw 3 cards. Exhaust.',
  },
  plague_garden: {
    name: 'Plague Garden', cost: 2, type: 'power', rarity: 'rare', target: 'self',
    art: 'spore', hue: '#560bad', fx: { poisonAllPerTurn: 3 }, up: { fx: { poisonAllPerTurn: 5 } },
    text: 'At the start of your turn, apply 3 Poison to ALL enemies.',
    upText: 'At the start of your turn, apply 5 Poison to ALL enemies.',
  },
  ledger_of_thorns: {
    name: 'Ledger of Thorns', cost: 2, type: 'power', rarity: 'rare', target: 'self',
    art: 'ledger', hue: '#e0aaff', fx: { thorns: 6, drawPerTurn: 1 },
    up: { fx: { thorns: 9, drawPerTurn: 1 } },
    text: 'Gain 6 Thorns. Draw 1 extra card each turn.',
    upText: 'Gain 9 Thorns. Draw 1 extra card each turn.',
  },
  // ---- curse / status (added by enemies and events) ----
  withered: {
    name: 'Withered', cost: 0, type: 'skill', rarity: 'starter', target: 'self',
    art: 'leaf', hue: '#6c757d', fx: { exhaust: true }, up: { fx: { exhaust: true } },
    text: 'Unplayable. Exhausts at end of turn.', upText: 'Unplayable.',
    unplayable: true,
  },
};

export const STARTER_DECK = [
  'thorn_strike', 'thorn_strike', 'thorn_strike', 'thorn_strike',
  'bark_guard', 'bark_guard', 'bark_guard', 'bark_guard',
  'seed_dart', 'seed_dart',
];

export const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => CARDS[id].rarity !== 'starter',
);

// A live card instance: definition id + upgraded flag + unique uid.
let nextUid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: nextUid++, id, upgraded };
}

// Resolved view of a card instance (upgrade applied).
export function cardView(card) {
  const def = CARDS[card.id];
  if (!card.upgraded || !def.up) {
    return { ...def, id: card.id, upgraded: false, displayName: def.name };
  }
  return {
    ...def,
    cost: def.up.cost !== undefined ? def.up.cost : def.cost,
    fx: def.up.fx || def.fx,
    text: def.upText || def.text,
    id: card.id,
    upgraded: true,
    displayName: def.name + '+',
  };
}

// Roll a reward/shop offer: rarity weights shift with floor depth.
export function rollCardOffer(rng, count, floor) {
  const out = [];
  const guard = new Set();
  let tries = 0;
  while (out.length < count && tries < 80) {
    tries++;
    const roll = rng.next();
    const rareChance = 0.06 + floor * 0.008;
    const uncommonChance = 0.34;
    const rarity = roll < rareChance ? 'rare' : roll < rareChance + uncommonChance ? 'uncommon' : 'common';
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !guard.has(id));
    if (!pool.length) continue;
    const id = rng.pick(pool);
    guard.add(id);
    out.push(makeCard(id));
  }
  return out;
}

export function cardPrice(card) {
  const rarity = CARDS[card.id].rarity;
  return rarity === 'rare' ? 150 : rarity === 'uncommon' ? 85 : 50;
}
