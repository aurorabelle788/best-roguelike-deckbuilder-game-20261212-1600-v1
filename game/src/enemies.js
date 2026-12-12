// enemies.js — the briar beasts of the living tower, and what they intend
// to do next. Every beast telegraphs its intent (attack / block / buff /
// debuff / summon) one turn ahead, so the player plans around it.
//
// A move is data: { kind, dmg, hits, block, strength, weak, vuln, poison,
// summon, heal, label }. combat.js resolves it; render.js draws the badge.

export const ENEMIES = {
  briar_pup: {
    name: 'Briar Pup', hp: [24, 30], art: 'pup', hue: '#6a994e', scale: 0.92,
    moves: [
      { kind: 'attack', dmg: 6, weight: 3 },
      { kind: 'attack', dmg: 4, hits: 2, weight: 2 },
      { kind: 'buff', strength: 2, weight: 1 },
    ],
  },
  spore_toad: {
    name: 'Spore Toad', hp: [30, 38], art: 'toad', hue: '#bc6c25', scale: 1.0,
    moves: [
      { kind: 'attack', dmg: 7, weight: 3 },
      { kind: 'debuff', weak: 1, weight: 2 },
      { kind: 'block', block: 9, weight: 2 },
    ],
  },
  thorn_ape: {
    name: 'Thorn Ape', hp: [42, 50], art: 'ape', hue: '#606c38', scale: 1.08,
    moves: [
      { kind: 'attack', dmg: 9, weight: 3 },
      { kind: 'attack', dmg: 5, hits: 2, weight: 2 },
      { kind: 'buff', strength: 3, weight: 1 },
    ],
  },
  glass_wasp: {
    name: 'Glass Wasp', hp: [20, 26], art: 'wasp', hue: '#f4d35e', scale: 0.85,
    moves: [
      { kind: 'attack', dmg: 4, hits: 3, weight: 3 },
      { kind: 'debuff', vuln: 1, weight: 2 },
      { kind: 'attack', dmg: 8, weight: 2 },
    ],
  },
  moss_golem: {
    name: 'Moss Golem', hp: [58, 68], art: 'golem', hue: '#386641', scale: 1.18,
    moves: [
      { kind: 'attack', dmg: 12, weight: 3 },
      { kind: 'block', block: 14, weight: 2 },
      { kind: 'buff', strength: 2, weight: 1 },
    ],
  },
  venom_moth: {
    name: 'Venom Moth', hp: [28, 34], art: 'moth', hue: '#9b5de5', scale: 0.95,
    moves: [
      { kind: 'attack', dmg: 5, poison: 2, weight: 3 },
      { kind: 'debuff', weak: 1, vuln: 1, weight: 2 },
      { kind: 'attack', dmg: 9, weight: 2 },
    ],
  },
  root_serpent: {
    name: 'Root Serpent', hp: [46, 54], art: 'serpent', hue: '#2a9d8f', scale: 1.1,
    moves: [
      { kind: 'attack', dmg: 8, weight: 3 },
      { kind: 'attack', dmg: 6, hits: 2, weight: 2 },
      { kind: 'debuff', poison: 3, weight: 1 },
    ],
  },
  // ---- elites ----
  elder_bramble: {
    name: 'Elder Bramble', hp: [95, 105], art: 'bramble_king', hue: '#283618', scale: 1.35, elite: true,
    moves: [
      { kind: 'attack', dmg: 14, weight: 3 },
      { kind: 'attack', dmg: 7, hits: 3, weight: 2 },
      { kind: 'buff', strength: 3, block: 10, weight: 2 },
      { kind: 'debuff', weak: 2, weight: 1 },
    ],
  },
  plague_mother: {
    name: 'Plague Mother', hp: [82, 92], art: 'moth', hue: '#560bad', scale: 1.3, elite: true,
    moves: [
      { kind: 'attack', dmg: 10, poison: 3, weight: 3 },
      { kind: 'summon', summon: 'glass_wasp', weight: 2 },
      { kind: 'debuff', vuln: 2, weight: 2 },
      { kind: 'attack', dmg: 16, weight: 2 },
    ],
  },
  // ---- boss ----
  verdant_creditor: {
    name: 'The Verdant Creditor', hp: [190, 190], art: 'creditor', hue: '#1b4332', scale: 1.18, boss: true,
    moves: [
      { kind: 'attack', dmg: 16, weight: 3 },
      { kind: 'attack', dmg: 8, hits: 3, weight: 2 },
      { kind: 'summon', summon: 'briar_pup', weight: 2 },
      { kind: 'buff', strength: 3, block: 16, weight: 2 },
      { kind: 'debuff', weak: 2, vuln: 1, weight: 1 },
      { kind: 'attack', dmg: 24, weight: 1 },
    ],
  },
};

const NORMAL_POOL = ['briar_pup', 'spore_toad', 'thorn_ape', 'glass_wasp', 'venom_moth', 'root_serpent', 'moss_golem'];
const ELITE_POOL = ['elder_bramble', 'plague_mother'];

// Pick the encounter for a map node. Floor scales HP and pack size.
export function rollEncounter(rng, kind, floor) {
  if (kind === 'boss') return ['verdant_creditor'];
  if (kind === 'elite') {
    const lead = rng.pick(ELITE_POOL);
    return floor >= 9 && rng.chance(0.6) ? [lead, rng.pick(['briar_pup', 'glass_wasp'])] : [lead];
  }
  const count = floor <= 1 ? rng.int(1, 2) : floor <= 5 ? rng.int(2, 3) : rng.int(2, 3);
  const pack = [];
  for (let i = 0; i < count; i++) {
    const pool = NORMAL_POOL.filter((id) => floor >= 3 || id !== 'moss_golem');
    pack.push(rng.pick(pool));
  }
  return pack;
}

export function makeEnemy(rng, id, floor) {
  const def = ENEMIES[id];
  const scale = 1 + Math.max(0, floor - 1) * 0.045;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale);
  return {
    id, name: def.name, art: def.art, hue: def.hue, scale: def.scale,
    elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0,
    poison: 0, weak: 0, vuln: 0, strength: 0,
    intent: null, lastKind: null, flash: 0, dead: false, wobble: rng.next() * 6.28,
  };
}

// Choose next intent, weighted, avoiding the same kind three times running.
// The boss enrages below half HP: heavier attacks, more strength.
export function rollIntent(rng, enemy) {
  const def = ENEMIES[enemy.id];
  let moves = def.moves;
  if (enemy.boss && enemy.hp <= enemy.maxHp / 2) {
    moves = moves.map((m) => (m.kind === 'attack' ? { ...m, dmg: m.dmg + 3, weight: m.weight + 1 } : m));
  }
  let total = 0;
  for (const m of moves) total += m.weight;
  for (let attempt = 0; attempt < 6; attempt++) {
    let roll = rng.next() * total;
    let chosen = moves[0];
    for (const m of moves) {
      roll -= m.weight;
      if (roll <= 0) { chosen = m; break; }
    }
    if (chosen.kind === enemy.lastKind && attempt < 3 && moves.length > 2) continue;
    enemy.intent = { ...chosen };
    enemy.lastKind = chosen.kind;
    return enemy.intent;
  }
  enemy.intent = { ...moves[0] };
  return enemy.intent;
}

// Short badge text for an intent, e.g. "ATK 8×2", "BLK 9", "BUFF".
export function intentLabel(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  const bonus = enemy.strength || 0;
  switch (m.kind) {
    case 'attack': {
      const dmg = Math.max(0, m.dmg + bonus);
      return m.hits > 1 ? `ATK ${dmg}×${m.hits}` : `ATK ${dmg}`;
    }
    case 'block': return `BLK ${m.block}`;
    case 'buff': return m.block ? `BUFF+BLK` : 'BUFF';
    case 'debuff': return 'HEX';
    case 'summon': return 'CALL';
    default: return m.kind.toUpperCase();
  }
}

export function intentDetail(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  const bonus = enemy.strength || 0;
  const parts = [];
  if (m.kind === 'attack') parts.push(`Attacks for ${Math.max(0, m.dmg + bonus)}${m.hits > 1 ? ` × ${m.hits}` : ''}`);
  if (m.block) parts.push(`Gains ${m.block} Block`);
  if (m.strength) parts.push(`Gains ${m.strength} Strength`);
  if (m.weak) parts.push(`Applies ${m.weak} Weak to you`);
  if (m.vuln) parts.push(`Applies ${m.vuln} Vulnerable to you`);
  if (m.poison) parts.push(`Applies ${m.poison} Poison to you`);
  if (m.summon) parts.push(`Summons a ${ENEMIES[m.summon].name}`);
  return parts.join('. ') + '.';
}
