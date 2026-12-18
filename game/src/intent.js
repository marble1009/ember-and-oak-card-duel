// Ember & Oak — reading your opponent. Their next turn is telegraphed from
// the cards actually in their hand, so the player can counter it: shield
// against a big attack, burst before they mend, or race their poison. The
// estimate is honest but not exact — they draw two more cards when their
// turn begins. Works for every table of the gauntlet.
export function readOpponentIntent(foeHand, cards, foe, hero, nextEnergy, foeName = 'Bram') {
  const hand = foeHand.map((id) => cards[id]).filter(Boolean);
  const heal = hand.filter((c) => c.heal).sort((a, b) => b.heal - a.heal)[0];
  if (foe.hp <= 11 && heal) {
    return { kind: 'mend', icon: '🍲', amount: heal.heal,
      label: `${foeName} intends to MEND +${heal.heal}`,
      counter: 'Burst him down before he drinks' };
  }
  // Greedy estimate of the damage Bram can afford next turn.
  let energy = nextEnergy;
  let attack = 0;
  const attackers = hand.filter((c) => c.dmg)
    .sort((a, b) => (b.dmg * (b.hits || 1)) / Math.max(1, b.cost)
                   - (a.dmg * (a.hits || 1)) / Math.max(1, a.cost));
  for (const c of attackers) {
    if (c.cost <= energy) { energy -= c.cost; attack += c.dmg * (c.hits || 1); }
  }
  const poison = hand.reduce((sum, c) => sum + (c.poison || 0), 0);
  if (attack >= hero.hp + hero.shield && attack > 0) {
    return { kind: 'lethal', icon: '💀', amount: attack,
      label: `⚠️ ${foeName} has LETHAL — about ${attack} damage!`,
      counter: 'Shield, heal, or kill him first' };
  }
  if (poison >= 4 && attack < 7) {
    return { kind: 'poison', icon: '☠️', amount: poison,
      label: `${foeName} intends to POISON you (${poison})`,
      counter: 'Shield will not stop it — race him' };
  }
  if (attack >= 5) {
    return { kind: 'attack', icon: '⚔️', amount: attack,
      label: `${foeName} intends to ATTACK for ~${attack}`,
      counter: `Gain ${attack}+ Shield to block it` };
  }
  const shield = hand.filter((c) => c.shield).sort((a, b) => b.shield - a.shield)[0];
  if (shield) {
    return { kind: 'guard', icon: '🛡️', amount: shield.shield,
      label: `${foeName} intends to GUARD (+${shield.shield} Shield)`,
      counter: 'Poison ignores Shield — or strip it' };
  }
  return { kind: 'wait', icon: '🍺', amount: 0,
    label: `${foeName} is watching you over the table`,
    counter: 'A quiet turn — build your chain' };
}

export const readBramIntent = readOpponentIntent;

// True when the hero's current shield fully covers a telegraphed attack.
export function intentBlocked(intent, hero) {
  return !!intent && (intent.kind === 'attack' || intent.kind === 'lethal')
    && hero.shield >= intent.amount && intent.amount > 0;
}
