// mapgen.js — the branching climb up the living briar tower.
// 15 floors of nodes (battle / elite / rest / shop / event / treasure),
// paths that split and rejoin, and the Verdant Creditor waiting at the top.
// Only nodes reachable from where you stand can be entered: the map always
// shows the road ahead, and every route ends at the boss.

export const FLOORS = 15;
export const NODE_KINDS = {
  battle: { label: 'Battle', glyph: 'swords', hue: '#e4572e' },
  elite: { label: 'Elite', glyph: 'horns', hue: '#d00000' },
  rest: { label: 'Rest', glyph: 'camp', hue: '#f2b544' },
  shop: { label: 'Shop', glyph: 'coin', hue: '#ffd166' },
  event: { label: 'Event', glyph: 'question', hue: '#4cc9f0' },
  treasure: { label: 'Treasure', glyph: 'chest', hue: '#ffb703' },
  boss: { label: 'BOSS', glyph: 'skull', hue: '#ef476f' },
};

function kindForFloor(rng, floor) {
  if (floor === 1) return 'battle';
  if (floor === FLOORS - 1) return 'rest'; // a breath before the boss
  const roll = rng.next();
  if (floor >= 5 && roll < 0.14) return 'elite';
  if (roll < 0.24) return 'event';
  if (roll < 0.36) return 'rest';
  if (roll < 0.46) return 'shop';
  if (roll < 0.52) return 'treasure';
  return 'battle';
}

// Returns { floors: [[node,...],...], boss } where node =
// { id, floor, col, kind, x, y (0..1 layout), next: [ids], visited }
export function generateMap(rng) {
  const floors = [];
  let id = 0;
  for (let floor = 1; floor <= FLOORS; floor++) {
    const width = floor === FLOORS ? 1 : rng.int(2, 4);
    const row = [];
    for (let col = 0; col < width; col++) {
      row.push({
        id: id++,
        floor,
        col,
        kind: floor === FLOORS ? 'boss' : kindForFloor(rng, floor),
        x: width === 1 ? 0.5 : 0.05 + (0.9 * col) / (width - 1) + (rng.next() - 0.5) * 0.05,
        y: (floor - 1) / (FLOORS - 1),
        next: [],
        visited: false,
      });
    }
    floors.push(row);
  }
  // Guarantee at least one shop and one treasure on the climb.
  const flat = floors.flat();
  if (!flat.some((n) => n.kind === 'shop')) floors[6][0].kind = 'shop';
  if (!flat.some((n) => n.kind === 'treasure')) floors[8][floors[8].length - 1].kind = 'treasure';
  if (!flat.some((n) => n.kind === 'elite')) floors[9][0].kind = 'elite';

  // Link each node to 1-2 nodes on the floor above (nearby columns only),
  // then repair so every node above has at least one path in.
  for (let f = 0; f < FLOORS - 1; f++) {
    const here = floors[f];
    const above = floors[f + 1];
    for (const node of here) {
      const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
      node.next = [...new Set(node.next)];
    }
    for (const up of above) {
      const hasIn = here.some((n) => n.next.includes(up.id));
      if (!hasIn) {
        const nearest = [...here].sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return { floors, nodes: flat };
}

export function nodeById(map, id) {
  return map.nodes.find((n) => n.id === id) || null;
}

// Nodes the player may enter next: floor 1 at the start, otherwise the
// `next` list of the node they stand on.
export function reachableNodes(map, currentId) {
  if (currentId === null || currentId === undefined) return map.floors[0];
  const current = nodeById(map, currentId);
  if (!current) return [];
  return current.next.map((id) => nodeById(map, id)).filter(Boolean);
}
