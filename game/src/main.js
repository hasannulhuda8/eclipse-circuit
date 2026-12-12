// ECLIPSE CIRCUIT entry point: canvas setup, the frame loop, screen routing.
import { TUNING, VIEW_H, VIEW_W } from './config.js';
import { newRun } from './state.js';
import { applyShot } from './shots.js';
import { handleClick, handleHover, handleKey, toGameCoords } from './input.js';
import { renderBattle } from './render-battle.js';
import { renderEnd, renderForge, renderMap, renderReward, renderTitle } from './render-screens.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || TUNING.defaultSeed;
let state = newRun(seed);
applyShot(state, params.get('shot'));
// A debug/testing handle: lets automated checks read the run state.
window.__eclipseCircuit = () => state;

function restartRun() {
  const muted = state.muted;
  state = newRun(seed);
  state.muted = muted;
  state.screen = 'map';
  window.__eclipseCircuit = () => state;
}

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

canvas.addEventListener('mousemove', (event) => {
  const point = toGameCoords(canvas, event);
  handleHover(state, point.x, point.y);
});
canvas.addEventListener('click', (event) => {
  const point = toGameCoords(canvas, event);
  handleClick(state, point.x, point.y, restartRun);
});
window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  handleKey(state, event.key, restartRun);
});

function updateWorld(deltaSeconds) {
  if (state.frozen) return;
  state.time += deltaSeconds;
  state.shake = Math.max(0, state.shake - deltaSeconds * 26);
  if (state.battle) {
    state.battle.resonanceFx = Math.max(0, state.battle.resonanceFx - deltaSeconds);
    state.battle.enemy.flash = Math.max(0, state.battle.enemy.flash - deltaSeconds);
  }
  state.particles = state.particles.filter((p) => state.time - p.born < p.life);
  state.floaters = state.floaters.filter((f) => state.time - f.born < 1.4);
}

function drawFrame() {
  const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#04060f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale,
    (canvas.width - VIEW_W * scale) / 2,
    (canvas.height - VIEW_H * scale) / 2);
  switch (state.screen) {
    case 'title': renderTitle(ctx, state); break;
    case 'map': renderMap(ctx, state); break;
    case 'battle': renderBattle(ctx, state); break;
    case 'reward': renderReward(ctx, state); break;
    case 'forge': renderForge(ctx, state); break;
    case 'victory': renderEnd(ctx, state, true); break;
    case 'defeat': renderEnd(ctx, state, false); break;
    default: renderTitle(ctx, state);
  }
  if (statusLine) {
    statusLine.textContent = state.battle && state.screen === 'battle'
      ? state.battle.log
      : `Eclipse Circuit, ${state.screen} screen.`;
  }
}

let lastTimestamp = performance.now();
function frameLoop(timestamp) {
  const delta = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  updateWorld(delta);
  drawFrame();
  requestAnimationFrame(frameLoop);
}
requestAnimationFrame(frameLoop);
