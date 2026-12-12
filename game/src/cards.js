// The 18 card designs. Every card carries a charge colour (cyan, yellow or
// magenta) that drops into the ring when played — except rotation cards,
// which spin the ring instead. `icon` picks the big symbol drawn on the card.
export const CARD_LIBRARY = [
  { id: 'solar-cut',    name: 'Solar Cut',    color: 'cyan',    cost: 1, icon: 'attack',  text: 'Deal 7 damage.',            damage: 7 },
  { id: 'comet-arc',    name: 'Comet Arc',    color: 'cyan',    cost: 2, icon: 'attack',  text: 'Deal 13 damage.',           damage: 13 },
  { id: 'twin-lance',   name: 'Twin Lance',   color: 'cyan',    cost: 1, icon: 'attack',  text: 'Deal 4 damage twice.',      damage: 4, hits: 2 },
  { id: 'phase-dart',   name: 'Phase Dart',   color: 'cyan',    cost: 0, icon: 'attack',  text: 'Deal 3 damage. Draw 1.',    damage: 3, draw: 1 },
  { id: 'guard-plate',  name: 'Guard Plate',  color: 'yellow',  cost: 1, icon: 'defense', text: 'Gain 8 Shield.',            shield: 8 },
  { id: 'aegis-loop',   name: 'Aegis Loop',   color: 'yellow',  cost: 2, icon: 'defense', text: 'Gain 15 Shield.',           shield: 15 },
  { id: 'mirror-shell', name: 'Mirror Shell', color: 'yellow',  cost: 1, icon: 'defense', text: 'Gain 5 Shield. Deal 5.',    shield: 5, damage: 5 },
  { id: 'bulwark-surge',name: 'Bulwark Surge',color: 'yellow',  cost: 2, icon: 'defense', text: 'Deal damage equal to your Shield.', damageFromShield: true },
  { id: 'spark-cell',   name: 'Spark Cell',   color: 'magenta', cost: 0, icon: 'energy',  text: 'Gain 1 Energy.',            energy: 1 },
  { id: 'charge-coil',  name: 'Charge Coil',  color: 'magenta', cost: 1, icon: 'energy',  text: 'Gain 2 Energy. Draw 1.',    energy: 2, draw: 1 },
  { id: 'overclock',    name: 'Overclock',    color: 'magenta', cost: 1, icon: 'energy',  text: 'Draw 3 cards.',             draw: 3 },
  { id: 'resonance-lance', name: 'Resonance Lance', color: 'magenta', cost: 2, icon: 'attack', text: 'Deal 9. +9 if the ring holds magenta.', damage: 9, magentaBonus: 9 },
  { id: 'rotate-ring',  name: 'Rotate Ring',  color: null,      cost: 0, icon: 'rotate',  text: 'Rotate all charges one step.', rotate: 1 },
  { id: 'reverse-orbit',name: 'Reverse Orbit',color: null,      cost: 1, icon: 'rotate',  text: 'Rotate. Gain 6 Shield.',    rotate: 1, shield: 6 },
  { id: 'gyro-strike',  name: 'Gyro Strike',  color: null,      cost: 1, icon: 'rotate',  text: 'Rotate. Deal 6 damage.',    rotate: 1, damage: 6 },
  { id: 'void-needle',  name: 'Void Needle',  color: 'cyan',    cost: 1, icon: 'attack',  text: 'Deal 5. Enemy takes +3 from every hit (2 turns).', damage: 5, vulnerable: 2 },
  { id: 'static-veil',  name: 'Static Veil',  color: 'yellow',  cost: 1, icon: 'defense', text: 'Gain 6 Shield. Enemy intent −4.', shield: 6, weaken: 4 },
  { id: 'repair-pulse', name: 'Repair Pulse', color: 'magenta', cost: 1, icon: 'energy',  text: 'Heal 6 HP. Draw 1.',        heal: 6, draw: 1 },
];

export const CARD_BY_ID = Object.fromEntries(CARD_LIBRARY.map((c) => [c.id, c]));

// The 10-card starting deck: strikes, guards, one spark, one rotation.
export const STARTER_DECK = [
  'solar-cut', 'solar-cut', 'solar-cut', 'solar-cut',
  'guard-plate', 'guard-plate', 'guard-plate',
  'phase-dart', 'spark-cell', 'rotate-ring',
];

// Cards offered as rewards (everything except the plain starter pieces).
export const REWARD_POOL = CARD_LIBRARY
  .map((c) => c.id)
  .filter((id) => !['solar-cut', 'guard-plate'].includes(id));

// An upgraded copy is stronger: numbers grow, cost sometimes drops.
export function upgradedCard(card) {
  if (card.upgraded) return card;
  const up = { ...card, upgraded: true, name: `${card.name}+` };
  if (up.damage) up.damage += 3;
  if (up.shield) up.shield += 4;
  if (up.heal) up.heal += 3;
  if (up.magentaBonus) up.magentaBonus += 4;
  if (!up.damage && !up.shield && !up.heal) up.draw = (up.draw || 0) + 1;
  up.text = describeCard(up);
  return up;
}

export function describeCard(card) {
  const parts = [];
  if (card.rotate) parts.push('Rotate all charges one step.');
  if (card.damageFromShield) parts.push('Deal damage equal to your Shield.');
  else if (card.damage) parts.push(`Deal ${card.damage} damage${card.hits ? ` ${card.hits} times` : ''}.`);
  if (card.magentaBonus) parts.push(`+${card.magentaBonus} if the ring holds magenta.`);
  if (card.shield) parts.push(`Gain ${card.shield} Shield.`);
  if (card.energy) parts.push(`Gain ${card.energy} Energy.`);
  if (card.heal) parts.push(`Heal ${card.heal} HP.`);
  if (card.draw) parts.push(`Draw ${card.draw}.`);
  if (card.vulnerable) parts.push(`Enemy takes +3 from every hit (${card.vulnerable} turns).`);
  if (card.weaken) parts.push(`Enemy intent −${card.weaken}.`);
  return parts.join(' ');
}

let instanceCounter = 0;
export function makeCardInstance(id) {
  instanceCounter += 1;
  return { ...CARD_BY_ID[id], uid: `${id}-${instanceCounter}` };
}
