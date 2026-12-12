// Enemy bodies: eight distinct machine-shapes, all vector-drawn, no faces.
// Each takes (ctx, cx, cy, radius, time, flash) and fills its silhouette.
import { PALETTE } from './config.js';

function body(ctx, flash) {
  ctx.fillStyle = flash > 0 ? '#5a1020' : '#0a0d1d';
  ctx.strokeStyle = PALETTE.coral;
  ctx.lineWidth = 5;
  ctx.shadowColor = 'rgba(255,77,77,0.65)';
  ctx.shadowBlur = 26;
}
function clearShadow(ctx) { ctx.shadowBlur = 0; }

function drawEclipse(ctx, cx, cy, r, time, flash, cracked) {
  // Jagged corona rays behind the black disc.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(time * 0.05);
  ctx.fillStyle = flash > 0 ? '#ff8a5c' : '#ff5a3c';
  ctx.shadowColor = 'rgba(255,90,60,0.9)';
  ctx.shadowBlur = 34;
  ctx.beginPath();
  const rays = 26;
  for (let i = 0; i < rays * 2; i++) {
    const angle = (i / (rays * 2)) * Math.PI * 2;
    const length = i % 2 === 0 ? r * (1.22 + 0.08 * Math.sin(time * 2 + i)) : r * 0.99;
    const x = Math.cos(angle) * length;
    const y = Math.sin(angle) * length;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  clearShadow(ctx);

  // Layered black discs with machine rings.
  for (const [scale, edge] of [[1, '#ffb03c'], [0.86, PALETTE.coral], [0.7, '#7a1626']]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r * scale, 0, Math.PI * 2);
    ctx.fillStyle = flash > 0 && scale === 1 ? '#2a0a14' : '#05060e';
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = scale === 1 ? 6 : 3;
    ctx.stroke();
  }
  // Segmented machine ring.
  ctx.strokeStyle = 'rgba(255,176,60,0.85)';
  ctx.lineWidth = 10;
  for (let i = 0; i < 8; i++) {
    const start = time * 0.12 + (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.78, start, start + 0.5);
    ctx.stroke();
  }
  // Glowing cracks.
  ctx.strokeStyle = '#ff7a3c';
  ctx.lineWidth = cracked ? 5 : 3;
  ctx.shadowColor = '#ff5a3c';
  ctx.shadowBlur = 12;
  const cracks = cracked ? 7 : 4;
  for (let i = 0; i < cracks; i++) {
    const angle = (i / cracks) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    let x = cx + Math.cos(angle) * r * 0.2;
    let y = cy + Math.sin(angle) * r * 0.2;
    ctx.moveTo(x, y);
    for (let step = 1; step <= 3; step++) {
      const wobble = Math.sin(i * 9 + step * 4) * 0.16;
      x = cx + Math.cos(angle + wobble) * r * (0.2 + step * 0.2);
      y = cy + Math.sin(angle + wobble) * r * (0.2 + step * 0.2);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  clearShadow(ctx);
  // Red core.
  const pulse = 1 + 0.1 * Math.sin(time * 3.2);
  const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 0.24 * pulse);
  core.addColorStop(0, '#ffe9b0');
  core.addColorStop(0.35, '#ff4d4d');
  core.addColorStop(1, 'rgba(163,22,33,0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.24 * pulse, 0, Math.PI * 2);
  ctx.fill();
}

function drawTriad(ctx, cx, cy, r, time, flash) {
  body(ctx, flash);
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const angle = -Math.PI / 2 + (i / 3) * Math.PI * 2 + Math.sin(time) * 0.06;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke(); clearShadow(ctx);
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.coral; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe9b0'; ctx.fill();
}

function drawHusk(ctx, cx, cy, r, time, flash) {
  body(ctx, flash);
  ctx.lineWidth = r * 0.34;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.8, time * 0.2, time * 0.2 + Math.PI * 1.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.8, time * 0.2 + Math.PI * 1.7, time * 0.2 + Math.PI * 1.95);
  ctx.stroke();
  clearShadow(ctx);
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = '#160a24'; ctx.fill();
  ctx.strokeStyle = PALETTE.magenta; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.13, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.magenta; ctx.fill();
}

function drawHexMaw(ctx, cx, cy, r, time, flash) {
  // Outer corona spikes so the maw reads as a machine eclipse, not a sun.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-time * 0.06);
  ctx.fillStyle = flash > 0 ? '#ff8a5c' : '#c22e2e';
  ctx.shadowColor = 'rgba(255,77,77,0.8)';
  ctx.shadowBlur = 22;
  ctx.beginPath();
  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * Math.PI * 2;
    const length = i % 2 === 0 ? r * 1.18 : r * 0.98;
    const x = Math.cos(angle) * length;
    const y = Math.sin(angle) * length;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  clearShadow(ctx);
  body(ctx, flash);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + time * 0.08;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke(); clearShadow(ctx);
  // Teeth around a glowing throat.
  ctx.fillStyle = '#ffd9c9';
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const outer = r * 0.62;
    const inner = r * (0.34 + 0.05 * Math.sin(time * 4 + i));
    const spread = 0.13;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle - spread) * outer, cy + Math.sin(angle - spread) * outer);
    ctx.lineTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle + spread) * outer, cy + Math.sin(angle + spread) * outer);
    ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = '#ff5a3c'; ctx.fill();
}

function drawComet(ctx, cx, cy, r, time, flash) {
  for (const side of [-1, 1]) {
    const ox = cx + side * r * 0.55;
    const oy = cy + Math.sin(time * 2 + side) * r * 0.12;
    // Tail streaming away from the centre.
    const tail = ctx.createLinearGradient(ox, oy, ox + side * r * 1.5, oy - r * 0.5);
    tail.addColorStop(0, 'rgba(255,122,60,0.85)');
    tail.addColorStop(1, 'rgba(255,47,214,0)');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(ox, oy - r * 0.42);
    ctx.lineTo(ox + side * r * 1.55, oy - r * 0.62);
    ctx.lineTo(ox + side * r * 1.2, oy + r * 0.1);
    ctx.lineTo(ox, oy + r * 0.42);
    ctx.closePath(); ctx.fill();
    body(ctx, flash);
    ctx.beginPath(); ctx.arc(ox, oy, r * 0.52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    clearShadow(ctx);
    ctx.beginPath(); ctx.arc(ox, oy, r * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe9b0'; ctx.fill();
  }
}

function drawPrism(ctx, cx, cy, r, time, flash) {
  body(ctx, flash);
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 1.15);
  ctx.lineTo(cx + r * 0.78, cy);
  ctx.lineTo(cx, cy + r * 1.15);
  ctx.lineTo(cx - r * 0.78, cy);
  ctx.closePath(); ctx.fill(); ctx.stroke(); clearShadow(ctx);
  ctx.strokeStyle = 'rgba(255,47,214,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 1.15); ctx.lineTo(cx, cy + r * 1.15);
  ctx.moveTo(cx - r * 0.78, cy); ctx.lineTo(cx + r * 0.78, cy);
  ctx.stroke();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(time * 0.6);
  ctx.fillStyle = PALETTE.magenta;
  ctx.fillRect(-r * 0.2, -r * 0.2, r * 0.4, r * 0.4);
  ctx.restore();
}

function drawLoom(ctx, cx, cy, r, time, flash) {
  // A woven web of violet threads around a dark spindle.
  ctx.strokeStyle = 'rgba(190,90,255,0.75)';
  ctx.lineWidth = 3;
  for (let ring = 1; ring <= 3; ring++) {
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const angle = (i / 10) * Math.PI * 2 + ring * 0.2;
      const wobble = 1 + 0.08 * Math.sin(time * 2 + i + ring);
      const x = cx + Math.cos(angle) * r * 0.34 * ring * wobble;
      const y = cy + Math.sin(angle) * r * 0.34 * ring * wobble;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * r * 1.05, cy + Math.sin(angle) * r * 1.05);
    ctx.stroke();
  }
  body(ctx, flash);
  ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.3, r * 0.62, time * 0.15, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke(); clearShadow(ctx);
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = '#e9b0ff'; ctx.fill();
}

function drawCrown(ctx, cx, cy, r, time, flash) {
  // Gear ring with crown spikes.
  body(ctx, flash);
  ctx.beginPath();
  const teeth = 12;
  for (let i = 0; i < teeth * 2; i++) {
    const angle = (i / (teeth * 2)) * Math.PI * 2 + time * 0.1;
    const length = i % 2 === 0 ? r * 1.08 : r * 0.88;
    const x = cx + Math.cos(angle) * length;
    const y = cy + Math.sin(angle) * length;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke(); clearShadow(ctx);
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.66, 0, Math.PI * 2);
  ctx.fillStyle = '#14081f'; ctx.fill();
  ctx.strokeStyle = PALETTE.yellow; ctx.lineWidth = 4; ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + (i - 2) * 0.42;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(angle) * r * 0.66, cy + Math.sin(angle) * r * 0.66, r * 0.09, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.yellow; ctx.fill();
  }
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.coral; ctx.fill();
}

export function drawEnemyBody(ctx, enemy, cx, cy, radius, time) {
  const flash = enemy.flash || 0;
  const bob = Math.sin(time * 1.6) * 6;
  const y = cy + bob;
  switch (enemy.shape) {
    case 'eclipse': {
      const cracked = enemy.hp < enemy.maxHp * 0.55;
      drawEclipse(ctx, cx, y, radius, time, flash, cracked);
      // Two companion cores orbit the boss, each with its own glow.
      for (const side of [-1, 1]) {
        const angle = time * 0.7 + (side > 0 ? 0.5 : Math.PI + 0.5);
        const ox = cx + Math.cos(angle) * radius * 1.28;
        const oy = y + Math.sin(angle) * radius * 0.72;
        ctx.beginPath(); ctx.arc(ox, oy, radius * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = '#0a0d1d'; ctx.fill();
        ctx.strokeStyle = side > 0 ? PALETTE.magenta : PALETTE.yellow;
        ctx.lineWidth = 4; ctx.stroke();
        ctx.beginPath(); ctx.arc(ox, oy, radius * 0.08, 0, Math.PI * 2);
        ctx.fillStyle = side > 0 ? PALETTE.magenta : PALETTE.yellow; ctx.fill();
      }
      break;
    }
    case 'triad': drawTriad(ctx, cx, y, radius, time, flash); break;
    case 'husk': drawHusk(ctx, cx, y, radius, time, flash); break;
    case 'hexmaw': drawHexMaw(ctx, cx, y, radius, time, flash); break;
    case 'comet': drawComet(ctx, cx, y, radius, time, flash); break;
    case 'prism': drawPrism(ctx, cx, y, radius, time, flash); break;
    case 'loom': drawLoom(ctx, cx, y, radius, time, flash); break;
    case 'crown': drawCrown(ctx, cx, y, radius, time, flash); break;
    default: drawEclipse(ctx, cx, y, radius, time, flash, false);
  }
}
