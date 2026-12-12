// Title, branching map, reward draft, forge upgrade, victory and defeat.
import { PALETTE } from './config.js';
import { drawBackdrop, drawBar, drawMessage, drawParticlesAndFloaters, roundedRect } from './draw-helpers.js';
import { drawCard } from './card-art.js';
import { drawEnemyBody } from './enemy-art.js';
import { NODE_LABELS } from './map.js';
import { upgradedCard } from './cards.js';

function bigButton(ctx, state, region, label, sublabel) {
  const hovered = state.hover && state.hover.kind === region.kind;
  roundedRect(ctx, region.x, region.y, region.w, region.h, 18);
  const grad = ctx.createLinearGradient(region.x, region.y, region.x, region.y + region.h);
  grad.addColorStop(0, hovered ? '#1d7ea6' : '#0e4d73');
  grad.addColorStop(1, '#082a4d');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = PALETTE.cyan;
  ctx.lineWidth = 3;
  ctx.shadowColor = PALETTE.cyan;
  ctx.shadowBlur = hovered ? 22 : 8;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(label, region.x + region.w / 2, region.y + region.h / 2 - (sublabel ? 14 : 0));
  if (sublabel) {
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(sublabel, region.x + region.w / 2, region.y + region.h / 2 + 22);
  }
  state.clickRegions.push(region);
}

export function renderTitle(ctx, state) {
  drawBackdrop(ctx, state);
  // The eclipse looms behind the title; the orb faces it.
  drawEnemyBody(ctx, { shape: 'eclipse', hp: 150, maxHp: 150, flash: 0 }, 905, 250, 185, state.time);
  for (let slot = 0; slot < 6; slot++) {
    const start = -Math.PI / 2 + (slot / 6) * Math.PI * 2 + 0.06;
    const end = -Math.PI / 2 + ((slot + 1) / 6) * Math.PI * 2 - 0.06;
    ctx.beginPath();
    ctx.arc(330, 372, 118, start, end);
    ctx.strokeStyle = 'rgba(34,230,255,0.35)';
    ctx.lineWidth = 26;
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(330, 372, 66, 0, Math.PI * 2);
  const core = ctx.createRadialGradient(310, 348, 6, 330, 372, 84);
  core.addColorStop(0, '#eaffff');
  core.addColorStop(0.4, PALETTE.cyan);
  core.addColorStop(1, 'rgba(11,126,166,0.1)');
  ctx.fillStyle = core;
  ctx.shadowColor = PALETTE.cyan;
  ctx.shadowBlur = 40;
  ctx.fill();
  ctx.shadowBlur = 0;
  for (let slot = 0; slot < 6; slot++) {
    const angle = -Math.PI / 2 + (slot / 6) * Math.PI * 2;
    const colors = [PALETTE.cyan, PALETTE.cyan, PALETTE.cyan, PALETTE.yellow, PALETTE.magenta, null];
    ctx.beginPath();
    ctx.arc(330 + Math.cos(angle) * 118, 372 + Math.sin(angle) * 118, 19, 0, Math.PI * 2);
    ctx.fillStyle = colors[slot] || 'rgba(6,14,34,0.9)';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 84px system-ui, sans-serif';
  ctx.shadowColor = PALETTE.magenta;
  ctx.shadowBlur = 26;
  ctx.fillText('ECLIPSE', 70, 88);
  ctx.fillStyle = PALETTE.cyan;
  ctx.shadowColor = PALETTE.cyan;
  ctx.fillText('CIRCUIT', 70, 170);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '600 23px system-ui, sans-serif';
  ctx.fillText('Play cards. Charge the ring. Line up three matching', 74, 540);
  ctx.fillText('charges to unleash RESONANCE on the eclipse machines.', 74, 574);
  state.clickRegions = [];
  bigButton(ctx, state, { kind: 'start-run', x: 74, y: 606, w: 300, h: 76 }, 'START RUN', `seed ${state.seed} · click or Enter`);
  ctx.fillStyle = 'rgba(200,230,255,0.75)';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Keys 1–5 play cards · Space ends turn · M mutes', 1246, 688);
  drawParticlesAndFloaters(ctx, state);
}

const NODE_STYLE = {
  battle: { color: PALETTE.coral, glyph: '⚔' },
  elite: { color: PALETTE.magenta, glyph: '★' },
  treasure: { color: PALETTE.yellow, glyph: '◆' },
  forge: { color: PALETTE.cyan, glyph: '▲' },
  boss: { color: '#ff5a3c', glyph: '◉' },
};

export function renderMap(ctx, state) {
  drawBackdrop(ctx, state);
  // Three zone bands.
  const zoneNames = ['ZONE I — OUTER ORBIT', 'ZONE II — THE LOOM BELT', 'ZONE III — ECLIPSE CORE'];
  const zoneColors = ['rgba(34,230,255,0.07)', 'rgba(255,47,214,0.07)', 'rgba(255,77,77,0.09)'];
  for (let zone = 0; zone < 3; zone++) {
    const x = 60 + zone * 390;
    roundedRect(ctx, x, 118, 380, 500, 24);
    ctx.fillStyle = zoneColors[zone];
    ctx.fill();
    ctx.strokeStyle = 'rgba(140,200,255,0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(220,240,255,0.85)';
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(zoneNames[zone], x + 190, 148);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CHOOSE YOUR ORBIT', 40, 56);
  drawBar(ctx, 880, 34, 360, 34, state.player.hp / state.player.maxHp, '#2fe673',
    `HP ${state.player.hp} / ${state.player.maxHp} · Deck ${state.deck.length} · Relics ${state.relics.length}`);

  // Routes first, nodes on top.
  for (const node of state.map) {
    for (const nextId of node.next) {
      const next = state.map[nextId];
      const active = state.reachable.includes(nextId) && (node.done || state.currentNodeId === null);
      ctx.strokeStyle = active ? 'rgba(255,210,62,0.9)' : 'rgba(120,170,230,0.35)';
      ctx.lineWidth = active ? 5 : 3;
      ctx.setLineDash(active ? [14, 10] : [6, 10]);
      ctx.lineDashOffset = -state.time * 30;
      ctx.beginPath();
      ctx.moveTo(node.x, node.y);
      ctx.quadraticCurveTo((node.x + next.x) / 2, (node.y + next.y) / 2 - 24, next.x, next.y);
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  state.clickRegions = [];
  for (const node of state.map) {
    const style = NODE_STYLE[node.kind];
    const reachable = state.reachable.includes(node.id);
    const radius = node.kind === 'boss' ? 58 : node.kind === 'elite' ? 44 : 38;
    const pulse = reachable ? 1 + 0.07 * Math.sin(state.time * 4.5) : 1;
    ctx.beginPath();
    ctx.arc(node.x, node.y, radius * pulse, 0, Math.PI * 2);
    ctx.fillStyle = node.done ? 'rgba(20,40,30,0.92)' : 'rgba(8,14,36,0.94)';
    ctx.fill();
    ctx.strokeStyle = node.done ? '#2fe673' : style.color;
    ctx.lineWidth = reachable ? 5 : 3;
    ctx.shadowColor = style.color;
    ctx.shadowBlur = reachable ? 24 : 6;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = node.done ? 0.55 : 1;
    ctx.fillStyle = node.done ? '#2fe673' : style.color;
    ctx.font = `bold ${node.kind === 'boss' ? 44 : 32}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.done ? '✓' : style.glyph, node.x, node.y + 2);
    ctx.globalAlpha = 1;
    ctx.fillStyle = reachable ? '#ffffff' : 'rgba(200,225,250,0.8)';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(NODE_LABELS[node.kind], node.x, node.y + radius + 22);
    if (reachable) {
      state.clickRegions.push({ kind: 'map-node', index: node.id, x: node.x - radius, y: node.y - radius, w: radius * 2, h: radius * 2 });
    }
  }
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Glowing nodes are reachable. Every route ends at the Eclipse Sovereign.', 640, 676);
  drawParticlesAndFloaters(ctx, state);
  drawMessage(ctx, state);
}

export function renderReward(ctx, state) {
  drawBackdrop(ctx, state, '#1c0b33');
  const reward = state.reward;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 52px system-ui, sans-serif';
  ctx.shadowColor = PALETTE.yellow;
  ctx.shadowBlur = 18;
  ctx.fillText(reward.fromBattle ? 'VICTORY — CHOOSE A CARD' : 'CACHE OPENED — CHOOSE A CARD', 640, 84);
  ctx.shadowBlur = 0;
  state.clickRegions = [];
  const cardW = 216;
  const cardH = 300;
  const startX = 640 - (3 * cardW + 2 * 36) / 2;
  reward.choices.forEach((card, i) => {
    const hovered = state.hover && state.hover.kind === 'reward-card' && state.hover.index === i;
    const x = startX + i * (cardW + 36);
    const y = 150 - (hovered ? 14 : 0);
    drawCard(ctx, card, x, y, cardW, cardH, { hovered });
    state.clickRegions.push({ kind: 'reward-card', index: i, x, y, w: cardW, h: cardH });
  });
  if (reward.relic) {
    const y = 492;
    roundedRect(ctx, 340, y, 600, 84, 18);
    ctx.fillStyle = 'rgba(30,22,4,0.92)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.yellow;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = PALETTE.yellow;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(`★ RELIC GAINED: ${reward.relic.name}`, 640, y + 28);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText(reward.relic.text, 640, y + 58);
  }
  bigButton(ctx, state, { kind: 'reward-skip', x: 520, y: 606, w: 240, h: 64 }, 'SKIP CARD', 'keep the deck lean');
  drawParticlesAndFloaters(ctx, state);
  drawMessage(ctx, state);
}

export function renderForge(ctx, state) {
  drawBackdrop(ctx, state, '#06222e');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 50px system-ui, sans-serif';
  ctx.shadowColor = PALETTE.cyan;
  ctx.shadowBlur = 18;
  ctx.fillText('FORGE — UPGRADE A CARD', 640, 72);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillText('Pick one card from your deck. It comes back stronger, forever.', 640, 118);
  state.clickRegions = [];
  const shown = state.deck.slice(0, 10);
  const cardW = 148;
  const cardH = 204;
  shown.forEach((card, i) => {
    const col = i % 5;
    const row = Math.floor(i / 5);
    const x = 170 + col * (cardW + 42);
    const y = 150 + row * (cardH + 26);
    const hovered = state.hover && state.hover.kind === 'forge-card' && state.hover.index === i;
    drawCard(ctx, card.upgraded ? card : upgradedCard(card), x, y - (hovered ? 10 : 0), cardW, cardH, { hovered });
    if (!card.upgraded) {
      state.clickRegions.push({ kind: 'forge-card', index: i, x, y, w: cardW, h: cardH });
    }
  });
  bigButton(ctx, state, { kind: 'forge-heal', x: 470, y: 628, w: 340, h: 62 }, 'REST INSTEAD', 'heal 14 HP and move on');
  drawParticlesAndFloaters(ctx, state);
  drawMessage(ctx, state);
}

export function renderEnd(ctx, state, won) {
  drawBackdrop(ctx, state, won ? '#0a2e22' : '#2e0a12');
  if (won) {
    drawEnemyBody(ctx, { shape: 'eclipse', hp: 20, maxHp: 150, flash: 0 }, 905, 270, 160, state.time);
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = won ? '#2fe673' : PALETTE.coral;
  ctx.font = '900 76px system-ui, sans-serif';
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 24;
  ctx.fillText(won ? 'ECLIPSE BROKEN' : 'CIRCUIT DARK', 70, 150);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 26px system-ui, sans-serif';
  const lines = won
    ? ['The Sovereign shatters. Daylight floods the circuit.', 'Your orb hums with three colours at once.']
    : ['The eclipse swallows the last of the light…', 'But the ring remembers. Run it again.'];
  lines.forEach((line, i) => ctx.fillText(line, 74, 228 + i * 40));
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '600 23px system-ui, sans-serif';
  ctx.fillText(`Battles won ${state.stats.battlesWon} · Resonances ${state.stats.resonances} · Cards played ${state.stats.cardsPlayed}`, 74, 350);
  ctx.fillText(`Deck ${state.deck.length} cards · Relics ${state.relics.length} · HP ${state.player.hp}/${state.player.maxHp} · Seed ${state.seed}`, 74, 392);
  state.clickRegions = [];
  bigButton(ctx, state, { kind: 'restart', x: 74, y: 470, w: 320, h: 80 }, 'RUN AGAIN', 'same seed, new choices · R');
  drawParticlesAndFloaters(ctx, state);
  drawMessage(ctx, state);
}
