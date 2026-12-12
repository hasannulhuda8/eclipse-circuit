// Battle rules: hand, energy, the six-slot charge ring, Resonance,
// enemy intents, and win/lose. Rendering lives in render-battle.js.
import { TUNING } from './config.js';
import { REWARD_POOL, makeCardInstance } from './cards.js';
import { currentIntent, spawnEnemy } from './enemies.js';
import { RELICS } from './relics.js';
import { sampleDistinct, shuffleWith } from './random.js';
import { hasRelic, say } from './state.js';
import { playTone } from './audio.js';

export function startBattle(state, node) {
  const enemy = spawnEnemy(node.enemyId);
  // Later zones hit a little harder so the run escalates.
  if (node.zone > 0 && enemy.tier === 'normal') {
    enemy.maxHp += node.zone * 8;
    enemy.hp = enemy.maxHp;
  }
  state.battle = {
    nodeId: node.id,
    enemy,
    drawPile: shuffleWith(state.rng, state.deck.slice()),
    hand: [],
    discardPile: [],
    ring: [null, null, null, null, null, null],
    ringPointer: 0,
    turn: 0,
    energyPenalty: 0,
    resonanceFx: 0, // seconds left on the explosion visual
    resonanceSlots: [],
    log: '',
  };
  state.player.shield = hasRelic(state, 'aegis-prism') ? 10 : 0;
  state.screen = 'battle';
  beginPlayerTurn(state, true);
}

function drawCards(state, count) {
  const battle = state.battle;
  for (let i = 0; i < count; i++) {
    if (battle.drawPile.length === 0) {
      if (battle.discardPile.length === 0) return;
      battle.drawPile = shuffleWith(state.rng, battle.discardPile);
      battle.discardPile = [];
    }
    battle.hand.push(battle.drawPile.pop());
  }
}

export function beginPlayerTurn(state, firstTurn = false) {
  const battle = state.battle;
  battle.turn += 1;
  let energy = TUNING.energyPerTurn - battle.energyPenalty;
  battle.energyPenalty = 0;
  if (firstTurn && hasRelic(state, 'ember-capacitor')) energy += 1;
  state.player.energy = Math.max(0, energy);
  let draw = TUNING.handSize;
  if (hasRelic(state, 'orbit-lens') && battle.turn % 3 === 0) draw += 1;
  drawCards(state, draw);
  battle.log = `Turn ${battle.turn} — ${battle.enemy.name} intends: ${intentText(battle.enemy)}`;
}

export function intentText(enemy) {
  const intent = currentIntent(enemy);
  const value = Math.max(0, intent.value - enemy.weakenedBy);
  switch (intent.kind) {
    case 'attack': return `Attack ${value}`;
    case 'heavy': return `ECLIPSE STRIKE ${value}`;
    case 'shield': return `Shield ${intent.value}`;
    case 'charge': return 'Charging a heavy strike…';
    case 'drain': return `Drain ${intent.value} Energy`;
    default: return intent.kind;
  }
}

function addFloater(state, x, y, text, color) {
  state.floaters.push({ x, y, text, color, born: state.time });
}

export function burstParticles(state, x, y, color, count, speed = 260) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + state.rng() * 0.5;
    const velocity = speed * (0.35 + state.rng() * 0.85);
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      life: 0.9 + state.rng() * 0.7,
      born: state.time,
      color,
      size: 2 + state.rng() * 4,
    });
  }
}

// Ring geometry shared with the renderer: slot 0 at top, clockwise.
export function ringSlotPosition(cx, cy, radius, slot) {
  const angle = -Math.PI / 2 + (slot / TUNING.ringSlots) * Math.PI * 2;
  return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
}

function findResonance(ring) {
  for (let start = 0; start < TUNING.ringSlots; start++) {
    const a = ring[start];
    if (!a) continue;
    const b = ring[(start + 1) % TUNING.ringSlots];
    const c = ring[(start + 2) % TUNING.ringSlots];
    if (a === b && b === c) {
      return [start, (start + 1) % TUNING.ringSlots, (start + 2) % TUNING.ringSlots];
    }
  }
  return null;
}

function triggerResonance(state, slots) {
  const battle = state.battle;
  for (const slot of slots) battle.ring[slot] = null;
  battle.resonanceFx = 1.15;
  battle.resonanceSlots = slots;
  state.stats.resonances += 1;
  const bonus = hasRelic(state, 'solar-spindle') ? 8 : 0;
  const damage = TUNING.resonanceDamage + bonus;
  say(state, `RESONANCE! ${damage} damage`, 1.6);
  burstParticles(state, 905, 235, '#ff2fd6', 46, 340);
  burstParticles(state, 360, 300, '#ff2fd6', 30, 240);
  state.shake = Math.max(state.shake, 7);
  playTone(state, 180, 0.35, 'sawtooth', 0.16);
  playTone(state, 720, 0.3, 'triangle', 0.1);
  dealDamageToEnemy(state, damage, true);
}

function checkResonance(state) {
  // A rotation can complete a second line after the first one bursts.
  let guard = 0;
  while (state.battle && state.screen === 'battle' && guard < 3) {
    const slots = findResonance(state.battle.ring);
    if (!slots) return;
    triggerResonance(state, slots);
    guard += 1;
  }
}

function insertCharge(state, color) {
  const battle = state.battle;
  for (let step = 0; step < TUNING.ringSlots; step++) {
    const slot = (battle.ringPointer + step) % TUNING.ringSlots;
    if (!battle.ring[slot]) {
      battle.ring[slot] = color;
      battle.ringPointer = (slot + 1) % TUNING.ringSlots;
      return;
    }
  }
  // Ring full: the oldest position under the pointer is overwritten.
  battle.ring[battle.ringPointer] = color;
  battle.ringPointer = (battle.ringPointer + 1) % TUNING.ringSlots;
}

function rotateRing(state) {
  const battle = state.battle;
  battle.ring = battle.ring.map((_, i) => battle.ring[(i - 1 + TUNING.ringSlots) % TUNING.ringSlots]);
  battle.ringPointer = (battle.ringPointer + 1) % TUNING.ringSlots;
}

export function dealDamageToEnemy(state, amount, isResonance = false) {
  const enemy = state.battle.enemy;
  let damage = amount;
  if (enemy.vulnerableTurns > 0) damage += 3;
  const absorbed = Math.min(enemy.shield, damage);
  enemy.shield -= absorbed;
  enemy.hp -= damage - absorbed;
  enemy.flash = 0.25;
  addFloater(state, 905, 150, `-${damage}`, isResonance ? '#ff2fd6' : '#ffd23e');
  if (enemy.hp <= 0) winBattle(state);
}

function damagePlayer(state, amount) {
  const absorbed = Math.min(state.player.shield, amount);
  state.player.shield -= absorbed;
  state.player.hp -= amount - absorbed;
  state.shake = Math.max(state.shake, 6);
  addFloater(state, 360, 190, `-${amount}`, '#ff4d4d');
  playTone(state, 110, 0.25, 'square', 0.12);
  if (state.player.hp <= 0) {
    state.player.hp = 0;
    state.screen = 'defeat';
    say(state, 'The circuit goes dark.', 4);
  }
}

export function playCard(state, handIndex) {
  const battle = state.battle;
  if (!battle || state.screen !== 'battle') return false;
  const card = battle.hand[handIndex];
  if (!card || card.cost > state.player.energy) {
    if (card) say(state, 'Not enough Energy.', 1.2);
    return false;
  }
  state.player.energy -= card.cost;
  battle.hand.splice(handIndex, 1);
  battle.discardPile.push(card);
  state.stats.cardsPlayed += 1;
  playTone(state, card.icon === 'attack' ? 520 : card.icon === 'defense' ? 340 : 660, 0.12, 'triangle', 0.08);

  if (card.rotate) rotateRing(state);
  if (card.color) insertCharge(state, card.color);
  if (card.shield) state.player.shield += card.shield;
  if (card.energy) state.player.energy += card.energy;
  if (card.heal) state.player.hp = Math.min(state.player.maxHp, state.player.hp + card.heal);
  if (card.vulnerable) battle.enemy.vulnerableTurns = card.vulnerable;
  if (card.weaken) battle.enemy.weakenedBy += card.weaken;
  if (card.draw) drawCards(state, card.draw);

  let damage = 0;
  if (card.damageFromShield) damage = state.player.shield;
  else if (card.damage) damage = card.damage;
  if (card.magentaBonus && battle.ring.includes('magenta')) damage += card.magentaBonus;
  const hits = card.hits || 1;
  for (let hit = 0; hit < hits && damage > 0 && state.screen === 'battle'; hit++) {
    dealDamageToEnemy(state, damage);
  }
  if (state.screen === 'battle') checkResonance(state);
  return true;
}

export function endTurn(state) {
  const battle = state.battle;
  if (!battle || state.screen !== 'battle') return;
  battle.discardPile.push(...battle.hand);
  battle.hand = [];
  const enemy = battle.enemy;
  const intent = currentIntent(enemy);
  const value = Math.max(0, intent.value - enemy.weakenedBy);
  enemy.weakenedBy = 0;
  if (intent.kind === 'attack' || intent.kind === 'heavy') {
    damagePlayer(state, value);
    burstParticles(state, 360, 300, '#ff4d4d', intent.kind === 'heavy' ? 40 : 20, 300);
  } else if (intent.kind === 'shield') {
    enemy.shield += intent.value;
    addFloater(state, 905, 150, `+${intent.value} Shield`, '#8fb4d8');
  } else if (intent.kind === 'drain') {
    battle.energyPenalty += intent.value;
    say(state, `Drained ${intent.value} Energy next turn!`, 1.8);
  } else if (intent.kind === 'charge') {
    say(state, `${enemy.name} is charging a heavy strike!`, 1.8);
    playTone(state, 90, 0.5, 'sawtooth', 0.12);
  }
  if (state.screen !== 'battle') return;
  enemy.intentIndex += 1;
  if (enemy.vulnerableTurns > 0) enemy.vulnerableTurns -= 1;
  state.player.shield = 0;
  beginPlayerTurn(state);
}

function offerReward(state, node, withRelic) {
  const choices = sampleDistinct(state.rng, REWARD_POOL, 3).map(makeCardInstance);
  let relic = null;
  if (withRelic) {
    const unowned = RELICS.filter((r) => !state.relics.includes(r.id));
    if (unowned.length) relic = unowned[Math.floor(state.rng() * unowned.length)];
  }
  state.reward = { choices, relic, nodeId: node.id, fromBattle: true };
  state.screen = 'reward';
}

export function winBattle(state) {
  const node = state.map[state.battle.nodeId];
  node.done = true;
  state.stats.battlesWon += 1;
  state.floaters = [];
  burstParticles(state, 905, 235, '#ffd23e', 60, 380);
  playTone(state, 880, 0.4, 'triangle', 0.12);
  if (node.kind === 'boss') {
    state.screen = 'victory';
    say(state, 'The eclipse breaks. The circuit is yours.', 5);
    return;
  }
  state.reachable = node.next.slice();
  offerReward(state, node, node.kind === 'elite');
}

export function claimRewardCard(state, choiceIndex) {
  const reward = state.reward;
  if (!reward) return;
  if (choiceIndex >= 0 && reward.choices[choiceIndex]) {
    state.deck.push(reward.choices[choiceIndex]);
  }
  if (reward.relic) state.relics.push(reward.relic.id);
  state.reward = null;
  state.screen = 'map';
}

export function openTreasure(state, node) {
  node.done = true;
  state.reachable = node.next.slice();
  offerReward(state, node, true);
  state.reward.fromBattle = false;
}
