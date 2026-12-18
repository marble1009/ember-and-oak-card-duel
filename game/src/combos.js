// Ember & Oak — the Bard's Chain. Alternating card suits on your turn builds
// a chain: damage cards hit harder, and long chains pay out card draw,
// healing and energy. Repeating a suit breaks the chain back to one, so the
// order you play a hand in is a real decision, not just the cards you pick.
export const SUITS = {
  ember: { label: 'Ember', icon: '🔥', color: '#ff7a3c' },
  oak: { label: 'Oak', icon: '🌿', color: '#7ed957' },
  hearth: { label: 'Hearth', icon: '🍲', color: '#ffd76a' },
  trick: { label: 'Trick', icon: '✨', color: '#c77dff' },
};

// Chain length after playing `suit` following `lastSuit` at `chain`.
export function nextChain(chain, lastSuit, suit) {
  if (!lastSuit) return 1;
  return suit === lastSuit ? 1 : chain + 1;
}

// Bonus damage a damage card deals at this chain length (once per card).
export function chainBonusDamage(chain) {
  return Math.min(3, Math.max(0, chain - 1));
}

// Milestone payout when a chain first reaches a length, or null.
export function chainReward(chain) {
  if (chain === 3) return { draw: 1, label: 'Chain ×3 — draw 1 card!' };
  if (chain === 4) return { heal: 3, label: 'Chain ×4 — restore 3 Health!' };
  if (chain >= 5) return { energy: 1, label: 'Chain ×5 — gain 1 Energy!' };
  return null;
}

export function chainHint(chain, lastSuit) {
  if (!lastSuit) return 'Play a card to start your chain';
  const next = SUITS[lastSuit].label;
  return `Chain ×${chain} — play a non-${next} suit to grow it`;
}
