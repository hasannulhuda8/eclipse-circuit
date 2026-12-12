// One branching map: 12 nodes across three visual zones, ending at the boss.
// Node kinds: battle, elite, treasure (card + relic), forge (upgrade), boss.
import { ELITE_POOL, NORMAL_POOL } from './enemies.js';
import { pickWith } from './random.js';

// depth -> node kinds at that depth (x grows with depth, y spreads branches)
const LAYOUT = [
  ['battle'],
  ['battle', 'treasure'],
  ['battle', 'forge'],
  ['elite'],
  ['battle', 'treasure'],
  ['battle'],
  ['elite'],
  ['forge'],
  ['boss'],
];

export function buildMap(rng) {
  const nodes = [];
  LAYOUT.forEach((kinds, depth) => {
    kinds.forEach((kind, lane) => {
      const lanes = kinds.length;
      const x = 150 + depth * 122;
      const y = lanes === 1 ? 372 : 238 + lane * 268;
      nodes.push({
        id: nodes.length,
        depth,
        lane,
        kind,
        x,
        y: y + (depth % 2 === 0 ? -14 : 14),
        zone: depth <= 2 ? 0 : depth <= 5 ? 1 : 2,
        enemyId: kind === 'battle' ? pickWith(rng, NORMAL_POOL)
          : kind === 'elite' ? pickWith(rng, ELITE_POOL)
          : kind === 'boss' ? 'eclipse-sovereign' : null,
        done: false,
        next: [],
      });
    });
  });
  // Connect each node to every node one depth ahead, except long diagonal
  // jumps stay allowed so both branches are always reachable choices.
  for (const node of nodes) {
    node.next = nodes.filter((n) => n.depth === node.depth + 1).map((n) => n.id);
  }
  return nodes;
}

export const NODE_LABELS = {
  battle: 'Battle',
  elite: 'ELITE',
  treasure: 'Cache',
  forge: 'Forge',
  boss: 'ECLIPSE',
};
