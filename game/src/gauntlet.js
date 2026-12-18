// Ember & Oak — the Three Tables gauntlet. One run is three duels back to
// back: clear a table, draft one of three reward cards into your deck, heal
// a little, and sit down at the next, harder table. Each table also posts a
// contract — an optional objective worth bonus coins — so every duel asks
// for a different line of play, not just "win".
export const TABLES = [
  {
    id: 'bram', name: 'Bram the Innkeeper', short: 'Bram', tag: 'Table 1 · House Champion',
    hpDelta: 0, dmgBonus: 0, extraCards: [],
    taunt: '“House rules, bard.”',
    winLine: 'Bram slumps onto the bar, laughing. “Never lost at my own table… until tonight.”',
    loseLine: 'Bram slides your empty tankard back across the oak. “House wins again. Another round, bard?”',
    contract: { id: 'chain4', icon: '🔗', label: 'Reach Chain ×4', reward: 30 },
  },
  {
    id: 'sable', name: 'Sable the Cardsharp', short: 'Sable', tag: 'Table 2 · Never Shows Her Hand',
    hpDelta: 2, dmgBonus: 0, extraCards: ['sleight', 'loadedDice', 'venom'],
    taunt: '“Cute chain. Watch mine.”',
    winLine: 'Sable fans her last hand face-up — every card a trick that never landed. “Well played, bard.”',
    loseLine: 'Sable rakes in the coins with two fingers. “The house always had a partner, darling.”',
    contract: { id: 'healthy', icon: '💚', label: 'Win with 15+ HP', reward: 40 },
  },
  {
    id: 'mother', name: 'Mother Hearth', short: 'Mother Hearth', tag: 'Table 3 · Keeper of the Tab',
    hpDelta: 6, dmgBonus: 1, extraCards: ['feast', 'hearthGuardian', 'phoenix'],
    taunt: '“Sit, child. Eat. Then we play for the tab.”',
    winLine: 'Mother Hearth stamps the great ledger: TAB PAID IN FULL. “Sing it pretty, bard.”',
    loseLine: 'Mother Hearth ladles you one last stew. “The tab grows, child. So will you.”',
    contract: { id: 'chain5', icon: '🌟', label: 'Reach Chain ×5', reward: 60 },
  },
];

// Reward draft pool: rare and epic cards offered three at a time between tables.
export const REWARD_POOL = [
  'dragon', 'storm', 'phoenix', 'feast', 'widowVenom', 'encore',
  'wildfire', 'mirrorShield', 'loadedDice', 'ironbark', 'splitter', 'flurry',
];

// Coins for clearing a table: base purse plus a speed bonus for fewer rounds.
export function tablePurse(tableIndex, rounds) {
  return 30 + tableIndex * 20 + Math.max(0, 8 - rounds) * 5;
}

// Whether a table's contract is satisfied by the run state right now.
export function contractMet(contract, state) {
  if (!contract) return false;
  if (contract.id === 'chain4') return state.stats.bestChain >= 4;
  if (contract.id === 'chain5') return state.stats.bestChain >= 5;
  if (contract.id === 'healthy') return state.hero.hp >= 15;
  return false;
}

export function contractProgress(contract, state) {
  if (!contract) return '';
  if (contract.id === 'chain4') return `best chain ×${state.stats.bestChain} / ×4`;
  if (contract.id === 'chain5') return `best chain ×${state.stats.bestChain} / ×5`;
  if (contract.id === 'healthy') return `your Health ${state.hero.hp} / 15+`;
  return '';
}
