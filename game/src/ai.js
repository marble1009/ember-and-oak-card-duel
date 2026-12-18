// Ember & Oak — Bram's brain. He hunts for lethal, mends when hurt, guards
// when the bard is loaded, chains his poison, and otherwise spends his
// energy on the best value in hand. He plays through the same playCard()
// path as the human, so every rule applies to him identically.
export function scoreCardForBram(card, foe, hero, dmgBonus, rand) {
  let score = 0;
  const dmg = (card.dmg || 0) * (card.hits || 1) + (card.dmg ? dmgBonus : 0);
  if (dmg >= hero.hp + hero.shield) score += 1000; // lethal
  score += dmg * 2.1;
  score += (card.poison || 0) * 2.6;
  if (card.strip) score += hero.shield * 1.4;
  const missing = foe.maxHp - foe.hp;
  score += Math.min(card.heal || 0, missing) * (foe.hp <= 12 ? 2.6 : 1.2);
  score += (card.shield || 0) * (hero.hand.length >= 5 ? 1.15 : 0.8);
  score += (card.draw || 0) * 2.2;
  score += (card.energy || 0) * 2.4;
  score -= (card.recoil || 0) * 1.5;
  score -= card.cost * 0.35;
  return score + rand() * 1.6; // a little tavern unpredictability
}

// Index of the card Bram plays next, or -1 when he passes the turn.
export function chooseBramCard(foe, hero, cards, dmgBonus, rand) {
  let best = -1;
  let bestScore = 1.2; // Bram won't play a card that does almost nothing
  foe.hand.forEach((id, i) => {
    const card = cards[id];
    if (!card || card.cost > foe.energy) return;
    const s = scoreCardForBram(card, foe, hero, dmgBonus, rand);
    if (s > bestScore) { bestScore = s; best = i; }
  });
  return best;
}
