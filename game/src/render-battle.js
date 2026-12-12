// Battle screen: diagonal composition — player orb centre-left, the great
// eclipse upper-right, intent above it, five big cards along the bottom.
import { CHARGE_COLORS, PALETTE } from './config.js';
import { currentIntent, } from './enemies.js';
import { intentText, ringSlotPosition } from './battle.js';
import { drawBackdrop, drawBar, drawMessage, drawParticlesAndFloaters, roundedRect } from './draw-helpers.js';
import { drawEnemyBody } from './enemy-art.js';
import { drawCard, drawCardIcon } from './card-art.js';
import { RELIC_BY_ID } from './relics.js';

export const ORB = { x: 360, y: 296, ringRadius: 108, coreRadius: 50 };
export const FOE = { x: 905, y: 238 };

export function foeRadius(enemy) {
  return enemy.tier === 'boss' ? 178 : enemy.tier === 'elite' ? 164 : 152;
}

function drawResonanceFx(ctx, state) {
  const battle = state.battle;
  if (!battle || battle.resonanceFx <= 0) return;
  const progress = 1 - battle.resonanceFx / 1.15; // 0 -> 1 over the burst
  const alpha = Math.sin(Math.min(1, progress) * Math.PI);
  ctx.save();
  // Magenta shockwave rings expanding from the orb toward the eclipse.
  for (let i = 0; i < 3; i++) {
    const r = 120 + progress * 420 + i * 46;
    ctx.globalAlpha = alpha * (0.55 - i * 0.14);
    ctx.strokeStyle = PALETTE.magenta;
    ctx.lineWidth = 10 - i * 2.5;
    ctx.shadowColor = PALETTE.magenta;
    ctx.shadowBlur = 26;
    ctx.beginPath();
    ctx.arc(ORB.x, ORB.y, r, -0.9, 0.9);
    ctx.stroke();
  }
  // Beam lancing into the eclipse core, behind both silhouettes.
  const beam = ctx.createLinearGradient(ORB.x, ORB.y, FOE.x, FOE.y);
  beam.addColorStop(0, 'rgba(255,47,214,0)');
  beam.addColorStop(0.5, `rgba(255,47,214,${0.75 * alpha})`);
  beam.addColorStop(1, `rgba(255,233,176,${0.9 * alpha})`);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = beam;
  ctx.lineWidth = 26 * alpha + 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ORB.x + 70, ORB.y - 30);
  ctx.quadraticCurveTo(640, 150, FOE.x - 60, FOE.y);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.strokeStyle = `rgba(255,255,255,${0.85 * alpha})`;
  ctx.stroke();
  // Halo bursting around the eclipse rim.
  ctx.globalAlpha = alpha * 0.8;
  ctx.strokeStyle = PALETTE.magenta;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(FOE.x, FOE.y, foeRadius(battle.enemy) * (1.06 + progress * 0.16), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPlayerOrb(ctx, state) {
  const battle = state.battle;
  // Segmented outer ring the charges sit in.
  for (let slot = 0; slot < 6; slot++) {
    const start = -Math.PI / 2 + (slot / 6) * Math.PI * 2 + 0.06;
    const end = -Math.PI / 2 + ((slot + 1) / 6) * Math.PI * 2 - 0.06;
    ctx.beginPath();
    ctx.arc(ORB.x, ORB.y, ORB.ringRadius, start, end);
    ctx.strokeStyle = 'rgba(34,230,255,0.35)';
    ctx.lineWidth = 26;
    ctx.stroke();
  }
  // Charge orbs in their slots; the next empty slot pulses.
  for (let slot = 0; slot < 6; slot++) {
    const pos = ringSlotPosition(ORB.x, ORB.y, ORB.ringRadius, slot);
    const charge = battle.ring[slot];
    if (charge) {
      const color = CHARGE_COLORS[charge];
      const glow = ctx.createRadialGradient(pos.x, pos.y, 2, pos.x, pos.y, 30);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(0.4, color);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(pos.x, pos.y, 30, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(pos.x, pos.y, 17, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(pos.x, pos.y, 15, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(6,14,34,0.9)'; ctx.fill();
      const isNext = slot === battle.ringPointer;
      ctx.strokeStyle = isNext ? `rgba(255,255,255,${0.55 + 0.4 * Math.sin(state.time * 5)})` : 'rgba(120,190,240,0.5)';
      ctx.lineWidth = isNext ? 3.5 : 2;
      ctx.stroke();
    }
  }
  // Cyan core with a bright heart.
  const core = ctx.createRadialGradient(ORB.x - 14, ORB.y - 16, 4, ORB.x, ORB.y, ORB.coreRadius + 16);
  core.addColorStop(0, '#eaffff');
  core.addColorStop(0.35, PALETTE.cyan);
  core.addColorStop(1, 'rgba(11,126,166,0.15)');
  ctx.fillStyle = core;
  ctx.shadowColor = PALETTE.cyan;
  ctx.shadowBlur = 34;
  ctx.beginPath(); ctx.arc(ORB.x, ORB.y, ORB.coreRadius, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#c9f7ff';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Inner rotating diamond.
  ctx.save();
  ctx.translate(ORB.x, ORB.y);
  ctx.rotate(state.time * 0.5);
  ctx.fillStyle = 'rgba(4,40,60,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, -26); ctx.lineTo(18, 0); ctx.lineTo(0, 26); ctx.lineTo(-18, 0);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawIntent(ctx, state) {
  const enemy = state.battle.enemy;
  const intent = currentIntent(enemy);
  const label = intentText(enemy);
  const icon = intent.kind === 'shield' ? 'defense'
    : intent.kind === 'drain' ? 'energy'
    : intent.kind === 'charge' ? 'rotate' : 'attack';
  const color = intent.kind === 'shield' ? PALETTE.dim
    : intent.kind === 'drain' ? PALETTE.magenta
    : intent.kind === 'charge' ? PALETTE.yellow : PALETTE.coral;
  ctx.font = 'bold 27px system-ui, sans-serif';
  const textW = ctx.measureText(label).width;
  const w = textW + 104;
  const x = FOE.x - w / 2;
  const y = 14;
  roundedRect(ctx, x, y, w, 56, 28);
  ctx.fillStyle = 'rgba(24,4,16,0.92)';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.stroke();
  ctx.shadowBlur = 0;
  drawCardIcon(ctx, icon, x + 38, y + 28, 40, color);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 72, y + 29);
}

function drawRelics(ctx, state) {
  ctx.textAlign = 'left';
  state.relics.slice(0, 4).forEach((id, i) => {
    const relic = RELIC_BY_ID[id];
    const x = 34 + i * 74;
    const y = 44;
    roundedRect(ctx, x - 30, y - 30, 60, 60, 14);
    ctx.fillStyle = 'rgba(8,16,40,0.85)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.yellow;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = PALETTE.yellow;
    ctx.strokeStyle = PALETTE.yellow;
    ctx.shadowColor = PALETTE.yellow;
    ctx.shadowBlur = 10;
    if (relic.shape === 'spindle') {
      ctx.beginPath();
      ctx.moveTo(0, -20); ctx.lineTo(11, 0); ctx.lineTo(0, 20); ctx.lineTo(-11, 0);
      ctx.closePath(); ctx.fill();
    } else if (relic.shape === 'prism') {
      ctx.beginPath();
      ctx.moveTo(0, -19); ctx.lineTo(17, 14); ctx.lineTo(-17, 14);
      ctx.closePath();
      ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
    } else if (relic.shape === 'capacitor') {
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-14, -16); ctx.lineTo(-14, 16);
      ctx.moveTo(14, -16); ctx.lineTo(14, 16);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  });
  if (state.hover && state.hover.kind === 'relic') {
    const relic = RELIC_BY_ID[state.relics[state.hover.index]];
    if (relic) {
      ctx.font = 'bold 19px system-ui, sans-serif';
      const label = `${relic.name} — ${relic.text}`;
      const w = ctx.measureText(label).width + 36;
      roundedRect(ctx, 16, 84, w, 40, 12);
      ctx.fillStyle = 'rgba(6,12,30,0.95)';
      ctx.fill();
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 34, 105);
    }
  }
}

function drawPile(ctx, x, y, count, label, faceColor) {
  for (let i = 2; i >= 0; i--) {
    roundedRect(ctx, x + i * 4, y - i * 4, 66, 92, 10);
    ctx.fillStyle = i === 0 ? faceColor : '#0d1838';
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x + 33, y + 40, 17, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.cyan;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(count), x + 33, y + 41);
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText(label, x + 33, y + 106);
}

export function renderBattle(ctx, state) {
  const battle = state.battle;
  const enemy = battle.enemy;
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  drawBackdrop(ctx, state);
  drawResonanceFx(ctx, state);
  drawEnemyBody(ctx, enemy, FOE.x, FOE.y, foeRadius(enemy), state.time);
  drawPlayerOrb(ctx, state);
  drawIntent(ctx, state);
  drawRelics(ctx, state);

  // Enemy name + HP/shield under the eclipse.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 25px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 6;
  ctx.fillText(enemy.name.toUpperCase(), FOE.x, 428);
  ctx.shadowBlur = 0;
  drawBar(ctx, FOE.x - 175, 446, 350, 30, enemy.hp / enemy.maxHp, PALETTE.coral,
    `${Math.max(0, enemy.hp)} / ${enemy.maxHp}${enemy.shield ? `   Shield ${enemy.shield}` : ''}`);

  // Player HP/shield under the orb.
  drawBar(ctx, ORB.x - 160, 438, 320, 32, state.player.hp / state.player.maxHp, '#2fe673',
    `${state.player.hp} / ${state.player.maxHp}${state.player.shield ? `   Shield ${state.player.shield}` : ''}`);
  ctx.fillStyle = PALETTE.cyan;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('YOUR ORB — line up 3 matching charges', ORB.x, 486);

  // Turn log, top centre-left.
  ctx.fillStyle = 'rgba(200,230,255,0.85)';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(battle.log, 24, 108);

  // Energy orb, big and yellow, beside the hand.
  const energyX = 152;
  const energyY = 622;
  const energyGlow = ctx.createRadialGradient(energyX, energyY, 4, energyX, energyY, 62);
  energyGlow.addColorStop(0, '#fff6c9');
  energyGlow.addColorStop(0.55, PALETTE.yellow);
  energyGlow.addColorStop(1, 'rgba(255,210,62,0)');
  ctx.fillStyle = energyGlow;
  ctx.beginPath(); ctx.arc(energyX, energyY, 62, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(energyX, energyY, 46, 0, Math.PI * 2);
  ctx.fillStyle = '#3a2a00'; ctx.fill();
  ctx.strokeStyle = PALETTE.yellow; ctx.lineWidth = 4; ctx.stroke();
  drawCardIcon(ctx, 'energy', energyX - 20, energyY, 44, PALETTE.yellow);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(state.player.energy), energyX + 20, energyY + 2);
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.yellow;
  ctx.fillText('ENERGY', energyX, energyY + 66);

  drawPile(ctx, 22, 596, battle.drawPile.length, 'DECK', '#12224d');
  drawPile(ctx, 1028, 596, battle.discardPile.length, 'DISCARD', '#241233');

  // Hand of big cards.
  const hand = battle.hand;
  const cardW = Math.min(148, Math.floor(770 / Math.max(1, hand.length)) - 10);
  const cardH = 196;
  const totalW = hand.length * cardW + (hand.length - 1) * 10;
  const startX = 620 - totalW / 2;
  state.clickRegions = state.clickRegions.filter((r) => r.kind !== 'card' && r.kind !== 'end-turn' && r.kind !== 'relic');
  state.relics.slice(0, 4).forEach((_, i) => {
    state.clickRegions.push({ kind: 'relic', index: i, x: 4 + i * 74, y: 14, w: 60, h: 60 });
  });
  hand.forEach((card, i) => {
    const x = startX + i * (cardW + 10);
    const hovered = state.hover && state.hover.kind === 'card' && state.hover.index === i;
    const y = 508 - (hovered ? 22 : 0);
    drawCard(ctx, card, x, y, cardW, cardH, {
      affordable: card.cost <= state.player.energy,
      hovered,
      keyLabel: i < 5 ? `[${i + 1}]` : '',
    });
    state.clickRegions.push({ kind: 'card', index: i, x, y, w: cardW, h: cardH });
  });

  // End Turn, big enough to slap.
  const endHovered = state.hover && state.hover.kind === 'end-turn';
  roundedRect(ctx, 1112, 584, 148, 104, 18);
  const endGrad = ctx.createLinearGradient(1112, 584, 1112, 688);
  endGrad.addColorStop(0, endHovered ? '#ff7a5c' : '#d63a2f');
  endGrad.addColorStop(1, '#7a1020');
  ctx.fillStyle = endGrad;
  ctx.fill();
  ctx.strokeStyle = '#ffb03c';
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(255,90,60,0.8)';
  ctx.shadowBlur = endHovered ? 24 : 10;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('END', 1186, 622);
  ctx.fillText('TURN', 1186, 656);
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('[Space]', 1186, 680);
  state.clickRegions.push({ kind: 'end-turn', x: 1112, y: 584, w: 148, h: 104 });

  drawParticlesAndFloaters(ctx, state);
  drawMessage(ctx, state);
  ctx.restore();
}
