// Screenshot staging (?shot=battle|map|reward|boss): real game states,
// arranged at their most readable moment and held still for the camera.
import { makeCardInstance } from './cards.js';
import { startBattle } from './battle.js';
import { RELIC_BY_ID } from './relics.js';

function stageBattle(state, enemyNodeKind) {
  state.relics = ['solar-spindle', 'aegis-prism', 'ember-capacitor'];
  const node = state.map.find((n) => n.kind === enemyNodeKind) || state.map[0];
  if (enemyNodeKind === 'battle') node.enemyId = 'hex-maw';
  startBattle(state, node);
  const battle = state.battle;
  // A hand that shows every symbol: attack, defense, energy, rotation.
  battle.hand = ['comet-arc', 'guard-plate', 'charge-coil', 'rotate-ring', 'solar-cut']
    .map(makeCardInstance);
  battle.drawPile = state.deck.slice(0, 7);
  battle.discardPile = state.deck.slice(0, 3);
  state.player.energy = 3;
  state.player.shield = 8;
  battle.turn = 3;
  return battle;
}

export function applyShot(state, shot) {
  if (!shot) return;
  state.frozen = true;
  state.time = 4.2;
  if (shot === 'battle') {
    const battle = stageBattle(state, 'battle');
    battle.enemy.hp = 31;
    battle.enemy.intentIndex = 2; // heavy strike telegraphed
    // Two cyan charges sit in the ring; Resonance is bursting right now.
    battle.ring = ['cyan', 'cyan', null, 'yellow', 'magenta', null];
    battle.ringPointer = 2;
    battle.resonanceFx = 0.72;
    battle.resonanceSlots = [0, 1, 2];
    battle.log = 'Turn 3 — Resonance tears into the Hex Maw!';
    state.message = 'RESONANCE! 26 damage';
    state.messageUntil = state.time + 99;
  } else if (shot === 'map') {
    state.screen = 'map';
    state.map[0].done = true;
    state.map[1].done = true;
    state.currentNodeId = 1;
    state.reachable = state.map[1].next.slice();
    state.player.hp = 47;
    state.deck.push(makeCardInstance('comet-arc'), makeCardInstance('aegis-loop'));
    state.relics = ['solar-spindle', 'aegis-prism'];
  } else if (shot === 'reward') {
    state.screen = 'reward';
    state.reward = {
      choices: ['resonance-lance', 'aegis-loop', 'gyro-strike'].map(makeCardInstance),
      relic: RELIC_BY_ID['ember-capacitor'],
      nodeId: 2,
      fromBattle: true,
    };
  } else if (shot === 'boss') {
    const battle = stageBattle(state, 'boss');
    battle.enemy.hp = 92; // cracked, below half
    battle.enemy.shield = 12;
    battle.enemy.intentIndex = 3; // charging the eclipse strike
    battle.ring = ['magenta', 'magenta', null, 'cyan', 'yellow', null];
    battle.ringPointer = 2;
    battle.log = 'Turn 6 — the Sovereign charges its eclipse strike…';
    state.player.hp = 38;
  }
}
