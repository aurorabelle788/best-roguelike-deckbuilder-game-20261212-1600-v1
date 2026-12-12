// events.js — strange rooms on the climb: a choice, a trade-off, no free
// lunch. main.js resolves each choice's `effect` id against the run.

export const EVENTS = [
  {
    id: 'weeping_willow',
    title: 'THE WEEPING WILLOW',
    body: 'An ancient willow weeps golden sap into a stone cup. A carved sign reads: "Drink, and grow. The tower remembers every sip."',
    choices: [
      { label: 'Drink deep — heal 18 HP, gain a Withered curse', effect: 'willow_drink', hint: 'Healing now, a dead draw later.' },
      { label: 'Tap the roots — gain 60 gold, lose 6 HP', effect: 'willow_tap', hint: 'The roots bite back.' },
      { label: 'Walk away', effect: 'leave', hint: 'Nothing ventured.' },
    ],
  },
  {
    id: 'mole_gambler',
    title: 'THE MOLE GAMBLER',
    body: 'A mole in a velvet waistcoat shuffles three seed cups. "Fifty gold says you cannot find the ember seed, gardener. Double or nothing!"',
    choices: [
      { label: 'Bet 50 gold on the middle cup', effect: 'mole_bet', hint: '50% chance to win 110 gold.', needsGold: 50 },
      { label: 'Buy his lucky charm instead — 40 gold, gain a relic', effect: 'mole_charm', hint: 'A relic, if he has one left.', needsGold: 40 },
      { label: 'Decline politely', effect: 'leave', hint: 'Keep your gold.' },
    ],
  },
  {
    id: 'thorn_shrine',
    title: 'SHRINE OF THORNS',
    body: 'A shrine of woven briar hums with old magic. Offerings of blood are carved into every thorn: power, at the usual price.',
    choices: [
      { label: 'Offer blood — lose 8 HP, upgrade a random card', effect: 'shrine_blood', hint: 'A card grows stronger (+).' },
      { label: 'Offer gold — pay 75 gold, gain Max HP +10', effect: 'shrine_gold', hint: 'Grow heartier.', needsGold: 75 },
      { label: 'Leave the shrine be', effect: 'leave', hint: 'The thorns watch you go.' },
    ],
  },
  {
    id: 'lost_seedling',
    title: 'THE LOST SEEDLING',
    body: 'A trembling seedling sprout hides from the briar beasts, clutching a pouch of seeds. It looks up at you with enormous eyes.',
    choices: [
      { label: 'Share your supplies — lose 30 gold, gain a rare card', effect: 'seedling_help', hint: 'Kindness, repaid in seeds.', needsGold: 30 },
      { label: 'Take the pouch — gain 45 gold and a Withered curse', effect: 'seedling_rob', hint: 'The tower remembers cruelty too.' },
      { label: 'Point it toward the stairs', effect: 'leave', hint: 'It scampers off, grateful.' },
    ],
  },
  {
    id: 'mirror_pool',
    title: 'THE MIRROR POOL',
    body: 'Still black water shows your reflection — older, thorn-crowned, holding a ledger. It mouths one word: "Choose."',
    choices: [
      { label: 'Step in — remove a random card from your deck', effect: 'pool_remove', hint: 'Prune the weakest growth.' },
      { label: 'Drink — gain a potion and heal 8 HP', effect: 'pool_drink', hint: 'It tastes of rain and iron.' },
      { label: 'Break the surface and leave', effect: 'leave', hint: 'Your reflection smiles anyway.' },
    ],
  },
];

export function rollEvent(rng) {
  return rng.pick(EVENTS);
}
