// Ember & Oak — the card pool: 28 distinct cards. Every card is a plain data
// record; the duel engine in main.js interprets the effect fields, so new
// cards are one line. Fields: cost (energy), dmg, hits, shield, heal, draw,
// poison, energy, strip (remove enemy shield), recoil (self damage),
// bonusIfChain (extra damage at Chain ×3+), gambit (flip: double or zero),
// shieldToDmg (damage from your current Shield), exhaust (leaves the duel
// instead of discarding), rarity, suit (ember/oak/hearth/trick — alternating
// suits builds your Chain), icon, hue, text.
export const CARDS = {
  jab:      { name: 'Ember Jab',      cost: 1, dmg: 4,  rarity: 'common', suit: 'ember', icon: '🔥', hue: 18,  text: 'Deal 4 damage.' },
  arrow:    { name: 'Cinder Arrow',   cost: 1, dmg: 3, poison: 1, rarity: 'common', suit: 'ember', icon: '🏹', hue: 32, text: 'Deal 3 damage. Apply 1 Poison.' },
  slam:     { name: 'Oak Slam',       cost: 2, dmg: 7,  rarity: 'common', suit: 'oak', icon: '🪵', hue: 28,  text: 'Deal 7 damage.' },
  bash:     { name: 'Shield Bash',    cost: 1, dmg: 3, shield: 4, rarity: 'common', suit: 'oak', icon: '🛡️', hue: 210, text: 'Deal 3 damage. Gain 4 Shield.' },
  bark:     { name: 'Barkskin',       cost: 1, shield: 6, rarity: 'common', suit: 'oak', icon: '🌿', hue: 120, text: 'Gain 6 Shield.' },
  ironbark: { name: 'Ironbark',       cost: 2, shield: 11, rarity: 'rare', suit: 'oak', icon: '🌳', hue: 140, text: 'Gain 11 Shield.' },
  stew:     { name: 'Hearth Stew',    cost: 2, heal: 7, rarity: 'common', suit: 'hearth', icon: '🍲', hue: 45,  text: 'Restore 7 Health.' },
  coin:     { name: 'Lucky Coin',     cost: 0, energy: 1, rarity: 'rare', suit: 'trick', icon: '🪙', hue: 50, text: 'Gain 1 Energy this turn.' },
  trick:    { name: 'Card Trick',     cost: 1, draw: 2, rarity: 'common', suit: 'trick', icon: '🃏', hue: 275, text: 'Draw 2 cards.' },
  venom:    { name: 'Venom Vial',     cost: 2, poison: 4, rarity: 'rare', suit: 'trick', icon: '🧪', hue: 95,  text: 'Apply 4 Poison.' },
  leech:    { name: 'Leech Song',     cost: 2, dmg: 4, heal: 4, rarity: 'rare', suit: 'hearth', icon: '🎻', hue: 320, text: 'Deal 4 damage. Restore 4 Health.' },
  flurry:   { name: 'Tankard Flurry', cost: 3, dmg: 3, hits: 3, rarity: 'rare', suit: 'ember', icon: '🍺', hue: 38, text: 'Deal 3 damage 3 times.' },
  splitter: { name: 'Axe Splitter',   cost: 2, dmg: 5, strip: true, rarity: 'rare', suit: 'oak', icon: '🪓', hue: 0, text: 'Remove all enemy Shield. Deal 5 damage.' },
  ballad:   { name: "Bard's Ballad",  cost: 2, heal: 4, draw: 1, rarity: 'rare', suit: 'hearth', icon: '🎵', hue: 190, text: 'Restore 4 Health. Draw 1 card.' },
  dragon:   { name: "Dragon's Breath", cost: 4, dmg: 14, recoil: 2, rarity: 'epic', suit: 'ember', icon: '🐉', hue: 8, text: 'Deal 14 damage. Take 2 damage.' },
  feast:    { name: 'Harvest Feast',  cost: 3, heal: 10, shield: 5, rarity: 'epic', suit: 'hearth', icon: '🍖', hue: 55, text: 'Restore 10 Health. Gain 5 Shield.' },
  storm:    { name: 'Ember Storm',    cost: 3, dmg: 6, poison: 2, draw: 1, rarity: 'epic', suit: 'ember', icon: '🌋', hue: 14, text: 'Deal 6 damage. Apply 2 Poison. Draw 1 card.' },
  phoenix:  { name: 'Phoenix Song',   cost: 3, dmg: 6, heal: 6, rarity: 'epic', suit: 'hearth', icon: '🦅', hue: 22, text: 'Deal 6 damage. Restore 6 Health.' },
  thorn:    { name: 'Thornwall',      cost: 2, shield: 7, draw: 1, rarity: 'rare', suit: 'oak', icon: '🌵', hue: 130, text: 'Gain 7 Shield. Draw 1 card.' },
  sleight:  { name: 'Sleight of Hand', cost: 0, draw: 1, rarity: 'rare', suit: 'trick', icon: '🎩', hue: 265, text: 'Draw 1 card. Free — perfect chain glue.' },
  wildfire: { name: 'Wildfire Waltz', cost: 2, dmg: 5, bonusIfChain: 4, rarity: 'rare', suit: 'ember', icon: '💃', hue: 16, text: 'Deal 5 damage. At Chain ×3+, deal 4 more.' },
  avalanche:{ name: 'Oak Avalanche',  cost: 3, dmg: 9, shield: 4, rarity: 'rare', suit: 'oak', icon: '🪓', hue: 100, text: 'Deal 9 damage. Gain 4 Shield.' },
  moonshine:{ name: 'Moonshine',      cost: 1, heal: 4, energy: 1, rarity: 'common', suit: 'hearth', icon: '🌙', hue: 240, text: 'Restore 4 Health. Gain 1 Energy.' },
  loadedDice:{ name: 'Loaded Dice',   cost: 1, dmg: 4, gambit: true, rarity: 'rare', suit: 'trick', icon: '🎲', hue: 285, text: 'Flip a coin: deal 8 damage, or 0.' },
  mirrorShield:{ name: 'Mirror Shield', cost: 2, shield: 5, shieldToDmg: true, rarity: 'rare', suit: 'oak', icon: '🪞', hue: 195, text: 'Gain 5 Shield. Deal damage equal to half your Shield.' },
  encore:   { name: 'Encore!',        cost: 2, draw: 2, energy: 1, rarity: 'epic', suit: 'trick', icon: '🎤', hue: 305, text: 'Draw 2 cards. Gain 1 Energy.' },
  hearthGuardian:{ name: 'Hearth Guardian', cost: 3, shield: 8, heal: 4, rarity: 'rare', suit: 'hearth', icon: '🏠', hue: 36, text: 'Gain 8 Shield. Restore 4 Health.' },
  widowVenom:{ name: "Widow's Venom", cost: 3, poison: 6, exhaust: true, rarity: 'epic', suit: 'trick', icon: '🕷️', hue: 80, text: 'Apply 6 Poison. Exhaust.' },
};

// The shared 32-card tavern deck both duelists draw from (their own copies;
// drafted reward cards and each table's signature cards are added on top).
export const DECK = [
  'jab', 'jab', 'jab', 'arrow', 'arrow', 'slam', 'slam', 'bash', 'bash',
  'bark', 'bark', 'ironbark', 'stew', 'stew', 'coin', 'trick', 'trick',
  'venom', 'leech', 'flurry', 'splitter', 'ballad', 'dragon', 'feast',
  'storm', 'jab', 'phoenix', 'thorn', 'sleight',
  'wildfire', 'moonshine', 'loadedDice',
];

export const RARITY_COLOR = { common: '#b8c4ce', rare: '#4db2ff', epic: '#c77dff' };
