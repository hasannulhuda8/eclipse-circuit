// Eight foes, each a different machine-shape with its own intent cycle.
// Intent kinds: attack, shield, charge (telegraphs a heavy hit), drain
// (steals energy next turn), heavy (the charged blow landing).
export const ENEMIES = {
  'triad-shard': {
    name: 'Triad Shard', shape: 'triad', maxHp: 46, tier: 'normal',
    intents: [
      { kind: 'attack', value: 10 },
      { kind: 'attack', value: 12 },
      { kind: 'shield', value: 12 },
    ],
  },
  'ring-husk': {
    name: 'Ring Husk', shape: 'husk', maxHp: 58, tier: 'normal',
    intents: [
      { kind: 'shield', value: 14 },
      { kind: 'attack', value: 11 },
      { kind: 'attack', value: 14 },
    ],
  },
  'hex-maw': {
    name: 'Hex Maw', shape: 'hexmaw', maxHp: 54, tier: 'normal',
    intents: [
      { kind: 'attack', value: 9 },
      { kind: 'charge', value: 0 },
      { kind: 'heavy', value: 21 },
    ],
  },
  'twin-comet': {
    name: 'Twin Comet', shape: 'comet', maxHp: 50, tier: 'normal',
    intents: [
      { kind: 'attack', value: 8 },
      { kind: 'attack', value: 8 },
      { kind: 'drain', value: 1 },
      { kind: 'attack', value: 13 },
    ],
  },
  'prism-sentry': {
    name: 'Prism Sentry', shape: 'prism', maxHp: 64, tier: 'normal',
    intents: [
      { kind: 'drain', value: 1 },
      { kind: 'attack', value: 12 },
      { kind: 'shield', value: 16 },
      { kind: 'attack', value: 15 },
    ],
  },
  'void-loom': {
    name: 'Void Loom', shape: 'loom', maxHp: 108, tier: 'elite',
    intents: [
      { kind: 'attack', value: 14 },
      { kind: 'shield', value: 18 },
      { kind: 'charge', value: 0 },
      { kind: 'heavy', value: 30 },
      { kind: 'drain', value: 1 },
    ],
  },
  'crown-engine': {
    name: 'Crown Engine', shape: 'crown', maxHp: 120, tier: 'elite',
    intents: [
      { kind: 'shield', value: 20 },
      { kind: 'attack', value: 16 },
      { kind: 'attack', value: 18 },
      { kind: 'charge', value: 0 },
      { kind: 'heavy', value: 33 },
    ],
  },
  'eclipse-sovereign': {
    name: 'Eclipse Sovereign', shape: 'eclipse', maxHp: 205, tier: 'boss',
    intents: [
      { kind: 'attack', value: 16 },
      { kind: 'drain', value: 1 },
      { kind: 'shield', value: 22 },
      { kind: 'charge', value: 0 },
      { kind: 'heavy', value: 36 },
      { kind: 'attack', value: 19 },
    ],
  },
};

export const NORMAL_POOL = Object.keys(ENEMIES).filter((id) => ENEMIES[id].tier === 'normal');
export const ELITE_POOL = Object.keys(ENEMIES).filter((id) => ENEMIES[id].tier === 'elite');

export function spawnEnemy(id) {
  const base = ENEMIES[id];
  return {
    id,
    name: base.name,
    shape: base.shape,
    tier: base.tier,
    maxHp: base.maxHp,
    hp: base.maxHp,
    shield: 0,
    intentIndex: 0,
    intents: base.intents,
    vulnerableTurns: 0,
    weakenedBy: 0,
    flash: 0,
  };
}

export function currentIntent(enemy) {
  return enemy.intents[enemy.intentIndex % enemy.intents.length];
}
