// ECLIPSE CIRCUIT — shared constants: canvas size, palette, and tuning numbers.
export const VIEW_W = 1280;
export const VIEW_H = 720;

export const PALETTE = {
  bgDeep: '#04060f',
  bgBlue: '#0a1230',
  bgViolet: '#160b2e',
  ink: '#eaf6ff',
  dim: '#8fb4d8',
  cyan: '#22e6ff',
  cyanDark: '#0b7ea6',
  yellow: '#ffd23e',
  magenta: '#ff2fd6',
  coral: '#ff4d4d',
  coralDark: '#a31621',
  panel: 'rgba(8,16,40,0.88)',
  panelEdge: 'rgba(90,200,255,0.55)',
};

export const CHARGE_COLORS = {
  cyan: PALETTE.cyan,
  yellow: PALETTE.yellow,
  magenta: PALETTE.magenta,
};

export const TUNING = {
  playerMaxHp: 60,
  energyPerTurn: 3,
  handSize: 5,
  ringSlots: 6,
  resonanceDamage: 18,
  defaultSeed: 20261212,
};
