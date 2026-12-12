// Whole-run state and screen flow: title -> map -> battle -> reward/forge.
import { TUNING } from './config.js';
import { STARTER_DECK, makeCardInstance } from './cards.js';
import { buildMap } from './map.js';
import { makeRng } from './random.js';

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    screen: 'title', // title | map | battle | reward | forge | victory | defeat
    time: 0,
    frozen: false, // screenshot staging holds one dramatic frame
    player: {
      hp: TUNING.playerMaxHp,
      maxHp: TUNING.playerMaxHp,
      shield: 0,
      energy: TUNING.energyPerTurn,
    },
    deck: STARTER_DECK.map(makeCardInstance),
    relics: ['solar-spindle'],
    map: buildMap(rng),
    currentNodeId: null,
    reachable: [0],
    battle: null,
    reward: null,
    message: '',
    messageUntil: 0,
    stats: { battlesWon: 0, resonances: 0, cardsPlayed: 0 },
    hover: null,
    clickRegions: [],
    particles: [],
    floaters: [],
    shake: 0,
    muted: false,
  };
}

export function say(state, text, seconds = 2.4) {
  state.message = text;
  state.messageUntil = state.time + seconds;
}

export function hasRelic(state, id) {
  return state.relics.includes(id);
}
