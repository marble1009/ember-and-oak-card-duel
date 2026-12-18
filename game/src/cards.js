// Ember & Oak — the card pool. Every card is a plain data record; the duel
// engine in main.js interprets the effect fields, so new cards are one line.
// Fields: cost (energy), dmg, hits, shield, heal, draw, poison, energy,
// strip (remove enemy shield), recoil (self damage), rarity, icon, hue, text.
export const CARDS = {
  jab:      { name: 'Ember Jab',      cost: 1, dmg: 4,  rarity: 'common', icon: '🔥', hue: 18,  text: 'Deal 4 damage.' },
  arrow:    { name: 'Cinder Arrow',   cost: 1, dmg: 3, poison: 1, rarity: 'common', icon: '🏹', hue: 32, text: 'Deal 3 damage. Apply 1 Poison.' },
  slam:     { name: 'Oak Slam',       cost: 2, dmg: 7,  rarity: 'common', icon: '🪵', hue: 28,  text: 'Deal 7 damage.' },
  bash:     { name: 'Shield Bash',    cost: 1, dmg: 3, shield: 4, rarity: 'common', icon: '🛡️', hue: 210, text: 'Deal 3 damage. Gain 4 Shield.' },
  bark:     { name: 'Barkskin',       cost: 1, shield: 6, rarity: 'common', icon: '🌿', hue: 120, text: 'Gain 6 Shield.' },
  ironbark: { name: 'Ironbark',       cost: 2, shield: 11, rarity: 'rare', icon: '🌳', hue: 140, text: 'Gain 11 Shield.' },
  stew:     { name: 'Hearth Stew',    cost: 2, heal: 7, rarity: 'common', icon: '🍲', hue: 45,  text: 'Restore 7 Health.' },
  coin:     { name: 'Lucky Coin',     cost: 0, energy: 1, rarity: 'rare', icon: '🪙', hue: 50, text: 'Gain 1 Energy this turn.' },
  trick:    { name: 'Card Trick',     cost: 1, draw: 2, rarity: 'common', icon: '🃏', hue: 275, text: 'Draw 2 cards.' },
  venom:    { name: 'Venom Vial',     cost: 2, poison: 4, rarity: 'rare', icon: '🧪', hue: 95,  text: 'Apply 4 Poison.' },
  leech:    { name: 'Leech Song',     cost: 2, dmg: 4, heal: 4, rarity: 'rare', icon: '🎻', hue: 320, text: 'Deal 4 damage. Restore 4 Health.' },
  flurry:   { name: 'Tankard Flurry', cost: 3, dmg: 3, hits: 3, rarity: 'rare', icon: '🍺', hue: 38, text: 'Deal 3 damage 3 times.' },
  splitter: { name: 'Axe Splitter',   cost: 2, dmg: 5, strip: true, rarity: 'rare', icon: '🪓', hue: 0, text: 'Remove all enemy Shield. Deal 5 damage.' },
  ballad:   { name: "Bard's Ballad",  cost: 2, heal: 4, draw: 1, rarity: 'rare', icon: '🎵', hue: 190, text: 'Restore 4 Health. Draw 1 card.' },
  dragon:   { name: "Dragon's Breath", cost: 4, dmg: 14, recoil: 2, rarity: 'epic', icon: '🐉', hue: 8, text: 'Deal 14 damage. Take 2 damage.' },
  feast:    { name: 'Harvest Feast',  cost: 3, heal: 10, shield: 5, rarity: 'epic', icon: '🍖', hue: 55, text: 'Restore 10 Health. Gain 5 Shield.' },
  storm:    { name: 'Ember Storm',    cost: 3, dmg: 6, poison: 2, draw: 1, rarity: 'epic', icon: '🌋', hue: 14, text: 'Deal 6 damage. Apply 2 Poison. Draw 1 card.' },
};

// The shared 26-card tavern deck both duelists draw from (their own copies).
export const DECK = [
  'jab', 'jab', 'jab', 'arrow', 'arrow', 'slam', 'slam', 'bash', 'bash',
  'bark', 'bark', 'ironbark', 'stew', 'stew', 'coin', 'trick', 'trick',
  'venom', 'leech', 'flurry', 'splitter', 'ballad', 'dragon', 'feast',
  'storm', 'jab',
];

export const RARITY_COLOR = { common: '#b8c4ce', rare: '#4db2ff', epic: '#c77dff' };
