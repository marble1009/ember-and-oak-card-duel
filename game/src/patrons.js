// Ember & Oak — tavern patrons. Before the run you pick one regular to
// cheer (and cheat) for you from the next stool. Each patron bends one rule
// of the duel, so the same hand plays three different ways depending on who
// is watching: Mira rewards long chains, Old Tom rewards shielding early,
// and Pip makes every poison sting harder.
export const PATRONS = {
  mira: {
    id: 'mira', name: 'Mira the Fiddler', icon: '🎻', color: '#c77dff',
    tagline: 'Chain ×3 also deals 3 damage',
    detail: 'When your Chain reaches ×3, Mira saws a refrain that deals 3 damage.',
  },
  tom: {
    id: 'tom', name: 'Old Tom', icon: '🍺', color: '#f0a832',
    tagline: 'First Shield each round +4',
    detail: 'The first Shield card you play each round grants 4 extra Shield.',
  },
  pip: {
    id: 'pip', name: 'Pip the Ratcatcher', icon: '🐀', color: '#7ed957',
    tagline: 'Your Poison applies +1',
    detail: 'Every Poison you apply is 1 stronger. Pip knows where it hurts.',
  },
};

export const PATRON_ORDER = ['mira', 'tom', 'pip'];

// Extra shield Old Tom adds to the first shield card of the round.
export function patronShieldBonus(patronId, shieldAlreadyGainedThisRound) {
  return patronId === 'tom' && !shieldAlreadyGainedThisRound ? 4 : 0;
}

// Extra poison Pip adds to every poison application.
export function patronPoisonBonus(patronId) {
  return patronId === 'pip' ? 1 : 0;
}

// Damage Mira deals when a chain first reaches three.
export function patronChainDamage(patronId, chain) {
  return patronId === 'mira' && chain === 3 ? 3 : 0;
}
