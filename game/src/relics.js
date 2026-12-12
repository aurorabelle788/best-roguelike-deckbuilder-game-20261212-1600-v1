// relics.js — passive keepsakes found in treasure chests, shops and elites.
// Each relic is data; combat.js and main.js check `hasRelic` at the moment
// the effect triggers. `glyph` is the little procedural mark art.js draws.

export const RELICS = {
  amber_heart: {
    name: 'Amber Heart', glyph: 'heart', hue: '#f59e0b',
    text: 'Max HP +12. Heal 12 now.',
  },
  iron_bark: {
    name: 'Iron Bark Charm', glyph: 'shield', hue: '#94a3b8',
    text: 'Start each combat with 8 Block.',
  },
  serpent_fang: {
    name: 'Serpent Fang', glyph: 'fang', hue: '#84cc16',
    text: 'Your Poison deals +2 damage each tick.',
  },
  sun_coin: {
    name: 'Sun Coin', glyph: 'coin', hue: '#facc15',
    text: 'Gain 25% more gold from battles.',
  },
  dew_vial: {
    name: 'Dew Vial', glyph: 'vial', hue: '#38bdf8',
    text: 'Heal 4 HP after every battle.',
  },
  thorn_crown: {
    name: 'Thorn Crown', glyph: 'crown', hue: '#a16207',
    text: 'Start each combat with 3 Thorns.',
  },
  seed_pouch: {
    name: 'Seed Pouch', glyph: 'pouch', hue: '#a3a380',
    text: 'Draw 1 extra card on the first turn of combat.',
  },
  ember_root: {
    name: 'Ember Root', glyph: 'flame', hue: '#f97316',
    text: 'Start each combat with 1 Strength.',
  },
  glass_lens: {
    name: 'Glass Lens', glyph: 'lens', hue: '#67e8f9',
    text: 'Card rewards offer 4 choices instead of 3.',
  },
  deep_pockets: {
    name: 'Deep Pockets', glyph: 'pouch', hue: '#c084fc',
    text: 'Gain 1 extra Energy on the first turn of combat.',
  },
  leech_vine: {
    name: 'Leech Vine', glyph: 'vine', hue: '#4ade80',
    text: 'Heal 1 HP whenever an enemy dies.',
  },
  stone_seed: {
    name: 'Stone Seed', glyph: 'seed', hue: '#d6d3d1',
    text: 'Block no longer expires at end of turn (it halves instead).',
  },
};

export function rollRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  if (!pool.length) return null;
  return rng.pick(pool);
}

export function relicPrice() {
  return 140;
}
