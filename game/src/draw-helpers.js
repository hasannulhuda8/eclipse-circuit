// Canvas drawing helpers shared by every screen.
import { PALETTE, VIEW_H, VIEW_W } from './config.js';

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackdrop(ctx, state, zoneTint = null) {
  const gradient = ctx.createLinearGradient(0, 0, VIEW_W, VIEW_H);
  gradient.addColorStop(0, PALETTE.bgBlue);
  gradient.addColorStop(0.55, PALETTE.bgDeep);
  gradient.addColorStop(1, zoneTint || PALETTE.bgViolet);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Deterministic starfield (same every frame, no flicker).
  ctx.fillStyle = 'rgba(200,230,255,0.8)';
  for (let i = 0; i < 130; i++) {
    const x = ((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1 * VIEW_W;
    const y = ((Math.sin(i * 311.7) * 12543.123) % 1 + 1) % 1 * VIEW_H;
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(state.time * 0.7 + i));
    ctx.globalAlpha = twinkle * 0.75;
    ctx.fillRect(x, y, i % 7 === 0 ? 2.6 : 1.6, i % 7 === 0 ? 2.6 : 1.6);
  }
  ctx.globalAlpha = 1;

  // Orbital circuit rings sweeping behind the action.
  ctx.lineWidth = 2;
  const rings = [
    { x: 905, y: 235, r: 255, color: 'rgba(255,77,77,0.20)' },
    { x: 905, y: 235, r: 315, color: 'rgba(255,47,214,0.13)' },
    { x: 360, y: 300, r: 190, color: 'rgba(34,230,255,0.18)' },
    { x: 360, y: 300, r: 245, color: 'rgba(34,230,255,0.09)' },
  ];
  for (const ring of rings) {
    ctx.strokeStyle = ring.color;
    ctx.setLineDash([26, 14]);
    ctx.lineDashOffset = -state.time * 12;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Circuit traces with node dots along the floor.
  ctx.strokeStyle = 'rgba(60,160,255,0.20)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 478 + i * 4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(300 + i * 130, y);
    ctx.lineTo(360 + i * 130, y - 26);
    ctx.lineTo(VIEW_W, y - 26);
    ctx.stroke();
  }
}

export function drawBar(ctx, x, y, w, h, fraction, fill, label) {
  roundedRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(2,6,18,0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,220,255,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const inner = Math.max(0, Math.min(1, fraction)) * (w - 6);
  if (inner > 4) {
    roundedRect(ctx, x + 3, y + 3, inner, h - 6, (h - 6) / 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.round(h * 0.72)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 5;
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.shadowBlur = 0;
}

export function drawParticlesAndFloaters(ctx, state) {
  for (const p of state.particles) {
    const age = state.time - p.born;
    const alpha = Math.max(0, 1 - age / p.life);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 60 * age * age, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const f of state.floaters) {
    const age = state.time - f.born;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.4);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 6;
    ctx.fillText(f.text, f.x, f.y - age * 46);
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;
}

export function drawMessage(ctx, state) {
  if (!state.message || state.time > state.messageUntil) return;
  ctx.font = 'bold 30px system-ui, sans-serif';
  const w = ctx.measureText(state.message).width + 56;
  roundedRect(ctx, VIEW_W / 2 - w / 2, 92, w, 46, 23);
  ctx.fillStyle = 'rgba(20,4,34,0.88)';
  ctx.fill();
  ctx.strokeStyle = PALETTE.magenta;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.message, VIEW_W / 2, 116);
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
  return Math.min(lines.length, maxLines);
}
