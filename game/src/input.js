// Mouse and keyboard: clicks land on the regions the renderer registered.
import { VIEW_H, VIEW_W } from './config.js';
import { claimRewardCard, endTurn, openTreasure, playCard, startBattle } from './battle.js';
import { upgradedCard } from './cards.js';
import { say } from './state.js';

export function toGameCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
  const offsetX = (rect.width - VIEW_W * scale) / 2;
  const offsetY = (rect.height - VIEW_H * scale) / 2;
  return {
    x: (event.clientX - rect.left - offsetX) / scale,
    y: (event.clientY - rect.top - offsetY) / scale,
  };
}

function regionAt(state, x, y) {
  for (let i = state.clickRegions.length - 1; i >= 0; i--) {
    const r = state.clickRegions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
  }
  return null;
}

export function handleHover(state, x, y) {
  state.hover = regionAt(state, x, y);
}

export function enterNode(state, node) {
  state.currentNodeId = node.id;
  state.message = '';
  state.messageUntil = 0;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startBattle(state, node);
  } else if (node.kind === 'treasure') {
    openTreasure(state, node);
  } else if (node.kind === 'forge') {
    node.done = true;
    state.reachable = node.next.slice();
    state.screen = 'forge';
  }
}

export function handleClick(state, x, y, restartRun) {
  const region = regionAt(state, x, y);
  if (!region) return;
  switch (region.kind) {
    case 'start-run':
      state.screen = 'map';
      say(state, 'Pick a glowing node to begin.', 2.5);
      break;
    case 'map-node':
      enterNode(state, state.map[region.index]);
      break;
    case 'card':
      playCard(state, region.index);
      break;
    case 'end-turn':
      endTurn(state);
      break;
    case 'reward-card':
      claimRewardCard(state, region.index);
      say(state, 'Card added to your deck.', 2);
      break;
    case 'reward-skip':
      claimRewardCard(state, -1);
      break;
    case 'forge-card': {
      const card = state.deck[region.index];
      if (card && !card.upgraded) {
        state.deck[region.index] = { ...upgradedCard(card), uid: card.uid };
        say(state, `${card.name} upgraded!`, 2.2);
      }
      state.screen = 'map';
      break;
    }
    case 'forge-heal':
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + 14);
      say(state, 'Rested. +14 HP.', 2.2);
      state.screen = 'map';
      break;
    case 'restart':
      restartRun();
      break;
    default:
      break;
  }
}

export function handleKey(state, key, restartRun) {
  if (key === 'm' || key === 'M') {
    state.muted = !state.muted;
    say(state, state.muted ? 'Sound off.' : 'Sound on.', 1.2);
    return;
  }
  if (state.screen === 'title' && (key === 'Enter' || key === ' ')) {
    state.screen = 'map';
    return;
  }
  if ((state.screen === 'victory' || state.screen === 'defeat') && (key === 'r' || key === 'R' || key === 'Enter')) {
    restartRun();
    return;
  }
  if (state.screen !== 'battle') return;
  if (key >= '1' && key <= '5') playCard(state, Number(key) - 1);
  else if (key === ' ' || key === 'e' || key === 'E') endTurn(state);
}
