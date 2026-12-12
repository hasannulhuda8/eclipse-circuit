// Card faces and the big symbols on them: sword, shield, bolt, rotation.
import { CHARGE_COLORS, PALETTE } from './config.js';
import { roundedRect, wrapText } from './draw-helpers.js';

export function drawCardIcon(ctx, icon, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = size * 0.11;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  const s = size;
  if (icon === 'attack') {
    // Crossed energy blade.
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, s * 0.42);
    ctx.lineTo(s * 0.3, -s * 0.3);
    ctx.lineTo(s * 0.48, -s * 0.52);
    ctx.lineTo(s * 0.34, -s * 0.08);
    ctx.lineTo(-s * 0.2, s * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.18);
    ctx.lineTo(-s * 0.18, s * 0.5);
    ctx.stroke();
  } else if (icon === 'defense') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.55);
    ctx.quadraticCurveTo(s * 0.5, -s * 0.42, s * 0.46, -s * 0.05);
    ctx.quadraticCurveTo(s * 0.44, s * 0.38, 0, s * 0.58);
    ctx.quadraticCurveTo(-s * 0.44, s * 0.38, -s * 0.46, -s * 0.05);
    ctx.quadraticCurveTo(-s * 0.5, -s * 0.42, 0, -s * 0.55);
    ctx.closePath();
    ctx.globalAlpha = 0.28;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.34);
    ctx.lineTo(0, s * 0.34);
    ctx.stroke();
  } else if (icon === 'energy') {
    ctx.beginPath();
    ctx.moveTo(s * 0.14, -s * 0.58);
    ctx.lineTo(-s * 0.34, s * 0.08);
    ctx.lineTo(-s * 0.02, s * 0.08);
    ctx.lineTo(-s * 0.16, s * 0.58);
    ctx.lineTo(s * 0.36, -s * 0.1);
    ctx.lineTo(s * 0.02, -s * 0.1);
    ctx.closePath();
    ctx.fill();
  } else if (icon === 'rotate') {
    for (const flip of [0, Math.PI]) {
      ctx.save();
      ctx.rotate(flip);
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.42, -0.4, Math.PI * 0.85);
      ctx.stroke();
      const tipAngle = Math.PI * 0.85;
      const tipX = Math.cos(tipAngle) * s * 0.42;
      const tipY = Math.sin(tipAngle) * s * 0.42;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(tipX + s * 0.22, tipY - s * 0.02);
      ctx.lineTo(tipX + s * 0.04, tipY + s * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawCard(ctx, card, x, y, w, h, options = {}) {
  const color = card.color ? CHARGE_COLORS[card.color] : '#eaf6ff';
  const affordable = options.affordable !== false;
  ctx.save();
  if (!affordable) ctx.globalAlpha = 0.55;
  // Body with a coloured crown band.
  roundedRect(ctx, x, y, w, h, 14);
  const body = ctx.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, '#16264d');
  body.addColorStop(1, '#070d24');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = options.hovered ? '#ffffff' : color;
  ctx.lineWidth = options.hovered ? 4 : 3;
  ctx.shadowColor = color;
  ctx.shadowBlur = options.hovered ? 22 : 8;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.save();
  roundedRect(ctx, x, y, w, h, 14);
  ctx.clip();
  ctx.fillStyle = color;
  ctx.globalAlpha *= 0.9;
  ctx.fillRect(x, y, w, h * 0.13);
  ctx.restore();

  // Cost gem.
  ctx.beginPath();
  ctx.arc(x + 24, y + 24, 19, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.yellow;
  ctx.fill();
  ctx.strokeStyle = '#7a5200';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#241a00';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(card.cost), x + 24, y + 25);

  // Charge colour pip, top-right (rotation cards show the spin mark).
  if (card.color) {
    ctx.beginPath();
    ctx.arc(x + w - 24, y + 24, 13, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Faint charge-ring motif behind the symbol so tall cards never look empty.
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha *= 0.3;
  ctx.lineWidth = 5;
  ctx.setLineDash([16, 10]);
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h * 0.4, Math.min(w, h) * 0.34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  drawCardIcon(ctx, card.icon, x + w / 2, y + h * 0.4, Math.min(w, h) * 0.42, color);

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.max(14, w * 0.115)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(card.name, x + w / 2, y + h * 0.64);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = `${Math.max(11.5, w * 0.088)}px system-ui, sans-serif`;
  const textLines = wrapText(ctx, card.text, x + w / 2, y + h * 0.725, w - 18, h * 0.08, 3);
  // Charge label along the foot, only where the rules text leaves room.
  if (textLines <= 1 || h >= 280) {
    ctx.fillStyle = color;
    ctx.font = `bold ${Math.max(11, w * 0.078)}px system-ui, sans-serif`;
    ctx.fillText(card.color ? `${card.color.toUpperCase()} CHARGE` : 'ROTATION', x + w / 2, y + h - 30);
  }

  if (options.keyLabel) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(options.keyLabel, x + w / 2, y + h - 12);
  }
  ctx.restore();
}
