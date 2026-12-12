// Four passive relics, drawn as bold geometric charms in the corner.
export const RELICS = [
  {
    id: 'solar-spindle', name: 'Solar Spindle', shape: 'spindle',
    text: 'Resonance deals +8 damage.',
  },
  {
    id: 'aegis-prism', name: 'Aegis Prism', shape: 'prism',
    text: 'Start every battle with 10 Shield.',
  },
  {
    id: 'ember-capacitor', name: 'Ember Capacitor', shape: 'capacitor',
    text: '+1 Energy on the first turn of every battle.',
  },
  {
    id: 'orbit-lens', name: 'Orbit Lens', shape: 'lens',
    text: 'Draw 1 extra card every third turn.',
  },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
