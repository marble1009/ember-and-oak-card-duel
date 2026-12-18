// Ember & Oak — duel engine. One player, one innkeeper, one shared card pool.
// State lives in `S`; render() paints it, playCard() mutates it, and the AI
// takes its turn through the same playCard() path as the human, so every
// rule (shield, poison, energy, reshuffle) applies identically to both.
import { CARDS, DECK, RARITY_COLOR } from './cards.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { SUITS, nextChain, chainBonusDamage, chainReward, chainHint } from './combos.js';
import { readBramIntent, intentBlocked } from './intent.js';
import { chooseBramCard } from './ai.js';
import { startEmberMotes, spawnFloater, portraitHitReaction, confettiBurst } from './effects.js';

const $ = (id) => document.getElementById(id);
const DIFFICULTY = {
  casual: { foeHp: 28, foeDmgBonus: 0, label: 'Casual' },
  bold: { foeHp: 34, foeDmgBonus: 0, label: 'Bold' },
  brutal: { foeHp: 40, foeDmgBonus: 1, label: 'Brutal' },
};
const HAND_LIMIT = 8;
const SHIELD_CAP = 24;

// Deterministic RNG when ?seed= is present (screenshots, replays); otherwise
// seeded from the clock so every duel shuffles differently.
const params = new URLSearchParams(location.search);
let rngState = (Number(params.get('seed')) || (Date.now() % 2147483647)) >>> 0 || 1;
function rand() {
  rngState ^= rngState << 13; rngState ^= rngState >>> 17; rngState ^= rngState << 5;
  return ((rngState >>> 0) / 4294967296);
}
function shuffled(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function makeDuelist(name, hp) {
  return {
    name, hp, maxHp: hp, shield: 0, poison: 0,
    deck: shuffled(DECK), hand: [], discard: [], energy: 0, maxEnergy: 3,
  };
}

let S = null; // whole game state
let difficulty = 'bold';
let busy = false; // true while animations / the AI turn are running

function newGame() {
  const diff = DIFFICULTY[difficulty];
  S = {
    hero: makeDuelist('You', 32),
    foe: makeDuelist('Bram', diff.foeHp),
    round: 1,
    turn: 'hero',
    over: false,
    stats: { dealt: 0, taken: 0, cardsPlayed: 0, healed: 0, bestChain: 0 },
    chain: 0, lastSuit: null, intent: null, lastPlayed: null,
  };
  draw(S.hero, 5, true);
  draw(S.foe, 5, true);
  S.hero.energy = S.hero.maxEnergy = 3;
  S.foe.energy = S.foe.maxEnergy = 3;
  $('log').innerHTML = '';
  log(`⚔️ The duel begins on <b>${diff.label}</b>. Bram grins: “House rules, bard.”`, 'sys');
  log('Your turn — play cards, then End Turn.');
  $('end-overlay').hidden = true;
  $('title-overlay').hidden = true;
  updateIntent();
  render();
}

function draw(who, n, silent = false) {
  for (let i = 0; i < n; i++) {
    if (who.hand.length >= HAND_LIMIT) {
      if (!silent) log(`✋ ${who.name}'s hand is full — a card burns away.`, 'sys');
      continue;
    }
    if (who.deck.length === 0) {
      if (who.discard.length === 0) return;
      who.deck = shuffled(who.discard);
      who.discard = [];
      log(`🔀 ${who.name} shuffles the discard pile back into the deck.`, 'sys');
    }
    who.hand.push(who.deck.pop());
  }
  if (!silent && who === S.hero) sfx.draw();
}

function log(html, cls = '') {
  const p = document.createElement('p');
  if (cls) p.className = cls;
  p.innerHTML = html;
  const box = $('log');
  box.appendChild(p);
  while (box.children.length > 40) box.removeChild(box.firstChild);
  box.scrollTop = box.scrollHeight;
}

function floater(targetId, text, cls) {
  spawnFloater($('floaters'), $(targetId), text, cls, rand() * 44 - 22);
}

function portraitHit(side) {
  portraitHitReaction($(`${side}-portrait`));
}

// Bram's telegraphed next turn, read from his actual hand (intent.js).
function updateIntent() {
  if (!S) return;
  const nextEnergy = Math.min(6, 2 + S.round + (S.turn === 'hero' ? 0 : 1));
  S.intent = readBramIntent(S.foe.hand, CARDS, S.foe, S.hero, nextEnergy);
}

// Applies damage through shield. Returns the HP actually lost.
function dealDamage(attacker, defender, amount, side) {
  const absorbed = Math.min(defender.shield, amount);
  defender.shield -= absorbed;
  const lost = amount - absorbed;
  defender.hp = Math.max(0, defender.hp - lost);
  if (attacker === S.hero) S.stats.dealt += lost;
  if (defender === S.hero) S.stats.taken += lost;
  floater(`${side}-portrait`, absorbed && !lost ? `🛡️ −${absorbed}` : `−${lost}${absorbed ? ` (🛡️${absorbed})` : ''}`, 'dmg');
  portraitHit(side);
  sfx.hit();
  return lost;
}

async function playCard(who, foe, handIndex) {
  const id = who.hand[handIndex];
  const card = CARDS[id];
  if (!card || card.cost > who.energy || S.over) return false;
  who.hand.splice(handIndex, 1);
  who.energy -= card.cost;
  who.discard.push(id);
  if (who === S.hero) S.stats.cardsPlayed++;
  const whoSide = who === S.hero ? 'hero' : 'foe';
  const foeSide = who === S.hero ? 'foe' : 'hero';
  S.lastPlayed = { card, byHero: who === S.hero };
  let chainBonus = 0;
  if (who === S.hero) {
    S.chain = nextChain(S.chain, S.lastSuit, card.suit);
    S.lastSuit = card.suit;
    S.stats.bestChain = Math.max(S.stats.bestChain, S.chain);
    if (card.dmg) chainBonus = chainBonusDamage(S.chain);
    if (S.chain >= 2) log(`🔗 <b>Chain ×${S.chain}</b> (${SUITS[card.suit].icon} ${SUITS[card.suit].label})${chainBonus ? ` — +${chainBonus} bonus damage!` : ''}`);
  }
  showPlayedCard(card);
  sfx.play();
  log(`${who === S.hero ? '🎴 You play' : '🎴 Bram plays'} <b>${card.icon} ${card.name}</b>.`,
      who === S.hero ? '' : 'foe-line');
  render();
  await sleep(430);

  const bonus = who === S.foe ? DIFFICULTY[difficulty].foeDmgBonus : 0;
  if (card.strip && foe.shield > 0) {
    log(`🪓 ${foe.name}'s shield shatters (${foe.shield} gone)!`);
    foe.shield = 0;
    render();
    await sleep(260);
  }
  if (card.dmg) {
    const hits = card.hits || 1;
    for (let h = 0; h < hits; h++) {
      dealDamage(who, foe, card.dmg + bonus + (h === 0 ? chainBonus : 0), foeSide);
      render();
      await sleep(hits > 1 ? 330 : 240);
      if (checkEnd()) return true;
    }
  }
  if (who === S.hero) {
    const reward = chainReward(S.chain);
    if (reward) {
      log(`🔗 <b>${reward.label}</b>`);
      floater('hero-portrait', `🔗 ×${S.chain}`, 'shield');
      if (reward.draw) draw(who, reward.draw);
      if (reward.energy) who.energy += reward.energy;
      if (reward.heal) {
        const healed = Math.min(reward.heal, who.maxHp - who.hp);
        who.hp += healed; S.stats.healed += healed;
        floater('hero-portrait', `💚 +${healed}`, 'heal');
      }
      render();
      await sleep(260);
    }
  }
  if (card.poison) {
    foe.poison += card.poison;
    floater(`${foeSide}-portrait`, `☠️ +${card.poison}`, 'poison');
    sfx.poison();
    log(`☠️ ${foe.name} is poisoned (${foe.poison} total).`);
  }
  if (card.shield) {
    who.shield = Math.min(SHIELD_CAP, who.shield + card.shield);
    floater(`${whoSide}-portrait`, `🛡️ +${card.shield}`, 'shield');
    sfx.shield();
  }
  if (card.heal) {
    const healed = Math.min(card.heal, who.maxHp - who.hp);
    who.hp += healed;
    if (who === S.hero) S.stats.healed += healed;
    floater(`${whoSide}-portrait`, `💚 +${healed}`, 'heal');
    sfx.heal();
  }
  if (card.energy) { who.energy += card.energy; sfx.coin(); }
  if (card.draw) draw(who, card.draw);
  if (card.recoil) {
    log(`🔥 The flames bite back at ${who.name} for ${card.recoil}.`);
    dealDamage(foe, who, card.recoil, whoSide);
  }
  render();
  await sleep(200);
  checkEnd();
  return true;
}

function showPlayedCard(card) {
  const stage = $('played-card');
  stage.innerHTML = '';
  stage.appendChild(cardElement(card, null));
  stage.hidden = false;
  clearTimeout(showPlayedCard.timer);
  showPlayedCard.timer = setTimeout(() => { stage.hidden = true; }, 1060);
}

function checkEnd() {
  if (S.over) return true;
  if (S.foe.hp <= 0) { endGame(true); return true; }
  if (S.hero.hp <= 0) { endGame(false); return true; }
  return false;
}

function endGame(won) {
  S.over = true;
  busy = false;
  render();
  const diff = DIFFICULTY[difficulty];
  $('end-icon').textContent = won ? '🏆' : '💀';
  $('end-title').textContent = won ? 'Victory!' : 'Defeat';
  $('end-text').textContent = won
    ? `Bram slumps onto the bar, laughing. “Never lost at my own table… until tonight. The tab is yours, bard.” (${diff.label})`
    : `Bram slides your empty tankard back across the oak. “House wins again. Another round, bard?” (${diff.label})`;
  $('end-stats').innerHTML = [
    [S.round, 'Rounds'], [S.stats.dealt, 'Damage dealt'],
    [S.stats.taken, 'Damage taken'], [S.stats.cardsPlayed, 'Cards played'],
    [`×${S.stats.bestChain}`, 'Best chain'],
    [S.stats.healed, 'Health restored'], [`${Math.max(0, S.hero.hp)} HP`, 'You ended with'],
  ].map(([v, label]) => `<div class="stat"><b>${v}</b><span>${label}</span></div>`).join('');
  log(won ? '🏆 <b>Victory!</b> Bram yields the table.' : '💀 <b>Defeat.</b> The house keeps its crown.', 'sys');
  $('status').textContent = won ? 'Victory. You beat Bram the Innkeeper.' : 'Defeat. Bram wins.';
  setTimeout(() => {
    $('end-overlay').hidden = false;
    if (won) confettiBurst($('end-overlay'));
  }, 750);
  if (won) sfx.win(); else sfx.lose();
}

// Start-of-turn upkeep: poison ticks (ignoring shield), shield fades,
// energy refills and grows with the round, then draw.
async function beginTurn(side) {
  const who = S[side];
  const foe = side === 'hero' ? S.foe : S.hero;
  S.turn = side;
  if (who.poison > 0) {
    who.hp = Math.max(0, who.hp - who.poison);
    floater(`${side}-portrait`, `☠️ −${who.poison}`, 'poison');
    portraitHit(side);
    sfx.poison();
    log(`☠️ Poison bites ${who.name} for ${who.poison}.`);
    who.poison = Math.max(0, who.poison - 1);
    render();
    await sleep(520);
    if (checkEnd()) return false;
  }
  who.shield = 0;
  who.maxEnergy = Math.min(6, 2 + S.round);
  who.energy = who.maxEnergy;
  draw(who, 2);
  if (side === 'hero') { S.chain = 0; S.lastSuit = null; }
  updateIntent();
  render();
  return true;
}

async function endHeroTurn() {
  if (busy || S.over || S.turn !== 'hero') return;
  busy = true;
  render();
  log('— Bram\'s turn —', 'sys');
  await sleep(420);
  if (!(await beginTurn('foe'))) { busy = false; return; }
  await aiTurn();
  if (S.over) { busy = false; return; }
  S.round++;
  log(`— Round ${S.round}: your turn —`, 'sys');
  sfx.turn();
  await beginTurn('hero');
  busy = false;
  render();
}

// Bram takes his turn through ai.js scoring and the shared playCard() path.
async function aiTurn() {
  await sleep(380);
  let guard = 0;
  while (!S.over && guard++ < 12) {
    const best = chooseBramCard(S.foe, S.hero, CARDS, DIFFICULTY[difficulty].foeDmgBonus, rand);
    if (best === -1) break;
    await playCard(S.foe, S.hero, best);
    if (S.over) return;
    await sleep(300);
  }
  log('🍺 Bram ends his turn and wipes the bar.');
  render();
}

// ---------- rendering ----------
function cardElement(card, keyIndex) {
  const el = document.createElement(keyIndex === null ? 'div' : 'button');
  el.className = 'card';
  el.style.setProperty('--hue', card.hue);
  el.style.setProperty('--rarity', RARITY_COLOR[card.rarity]);
  el.innerHTML = `
    <span class="cost">${card.cost}</span>
    ${keyIndex === null ? '' : `<span class="key">${keyIndex + 1}</span>`}
    <span class="art" aria-hidden="true">${card.icon}<span class="suit-badge" style="--suit:${SUITS[card.suit].color}">${SUITS[card.suit].icon} ${SUITS[card.suit].label}</span></span>
    <span class="card-name">${card.name}</span>
    <span class="rarity-line">${card.rarity} · ${SUITS[card.suit].label}</span>
    <span class="card-text">${card.text}</span>`;
  if (keyIndex !== null) el.type = 'button';
  return el;
}

function renderDuelist(side) {
  const who = S[side];
  $(`${side}-hp-fill`).style.width = `${Math.max(0, (who.hp / who.maxHp) * 100)}%`;
  $(`${side}-hp-text`).textContent = `${who.hp} / ${who.maxHp}`;
  const shield = $(`${side}-shield-badge`);
  shield.hidden = who.shield <= 0;
  shield.querySelector('b').textContent = who.shield;
  const poison = $(`${side}-poison-badge`);
  poison.hidden = who.poison <= 0;
  poison.querySelector('b').textContent = who.poison;
  $(`${side}-panel`).classList.toggle('active', !S.over && S.turn === side);
}

function render() {
  if (!S) return;
  renderDuelist('hero');
  renderDuelist('foe');
  $('hero-deck-count').textContent = S.hero.deck.length;
  $('hero-discard-count').textContent = S.hero.discard.length;
  $('hero-energy').textContent = `${S.hero.energy} / ${S.hero.maxEnergy}`;
  $('foe-hand-count').textContent = S.foe.hand.length;
  $('foe-deck-count').textContent = S.foe.deck.length;
  $('foe-energy').textContent = S.foe.energy;
  $('round-label').textContent = `Round ${S.round} · ${DIFFICULTY[difficulty].label}`;
  $('turn-banner').textContent = S.over
    ? (S.foe.hp <= 0 ? '🏆 Victory!' : '💀 Defeat')
    : S.turn === 'hero' ? '⚔️ Your turn' : '🍺 Bram\'s turn';

  const pips = $('energy-pips');
  pips.innerHTML = '';
  for (let i = 0; i < S.hero.maxEnergy; i++) {
    const pip = document.createElement('span');
    pip.className = `pip${i < S.hero.energy ? ' on' : ''}`;
    pips.appendChild(pip);
  }

  const foeHand = $('foe-hand');
  foeHand.innerHTML = '';
  S.foe.hand.forEach((_, i) => {
    const back = document.createElement('div');
    back.className = 'card-back';
    const mid = (S.foe.hand.length - 1) / 2;
    back.style.setProperty('--tilt', `${(i - mid) * 4}deg`);
    back.style.setProperty('--lift', `${Math.abs(i - mid) * 3}px`);
    foeHand.appendChild(back);
  });

  const hand = $('hand');
  hand.innerHTML = '';
  const canPlay = !busy && !S.over && S.turn === 'hero';
  S.hero.hand.forEach((id, i) => {
    const card = CARDS[id];
    const el = cardElement(card, i);
    const playable = canPlay && card.cost <= S.hero.energy;
    el.classList.add(playable ? 'playable' : 'unplayable');
    el.disabled = !playable;
    const mid = (S.hero.hand.length - 1) / 2;
    el.style.setProperty('--tilt', `${(i - mid) * 2.6}deg`);
    el.style.setProperty('--lift', `${Math.abs(i - mid) * 5}px`);
    el.setAttribute('aria-label', `${card.name}, cost ${card.cost}. ${card.text}`);
    el.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      render();
      await playCard(S.hero, S.foe, i);
      busy = false;
      render();
    });
    hand.appendChild(el);
  });
  $('end-turn').disabled = !canPlay;

  const intent = S.intent;
  if (intent) {
    const blocked = intentBlocked(intent, S.hero);
    $('intent-icon').textContent = blocked ? '✅' : intent.icon;
    $('intent-text').textContent = blocked ? `${intent.label} — BLOCKED by your shield!` : intent.label;
    $('intent-counter').textContent = blocked ? 'Your shield covers it' : intent.counter;
    $('intent-pill').className = blocked ? 'blocked' : intent.kind;
  }
  $('chain-label').textContent = `🔗 Chain ×${S.chain}${S.chain >= 2 ? ` · +${chainBonusDamage(S.chain)} dmg` : ''}`;
  $('chain-hint').textContent = chainHint(S.chain, S.lastSuit);
  const chainPips = $('chain-pips');
  chainPips.innerHTML = '';
  for (let i = 1; i <= 5; i++) {
    const pip = document.createElement('span');
    pip.className = `chain-pip${i <= S.chain ? ' on' : ''}`;
    pip.textContent = i;
    chainPips.appendChild(pip);
  }
  const last = $('last-played');
  last.innerHTML = '';
  if (S.lastPlayed) {
    const mini = cardElement(S.lastPlayed.card, null);
    mini.classList.add('mini-card', S.lastPlayed.byHero ? 'by-hero' : 'by-foe');
    last.appendChild(mini);
    const cap = document.createElement('div');
    cap.className = 'last-caption';
    cap.textContent = S.lastPlayed.byHero ? 'You played' : 'Bram played';
    last.appendChild(cap);
  } else {
    last.innerHTML = '<div class="tableau-empty">🂠<span>Played cards land here</span></div>';
  }
}

// ---------- wiring ----------
document.querySelectorAll('.diff').forEach((btn) => {
  btn.addEventListener('click', () => {
    difficulty = btn.dataset.diff;
    document.querySelectorAll('.diff').forEach((b) => b.classList.toggle('selected', b === btn));
    sfx.click();
  });
});
$('start-btn').addEventListener('click', () => { sfx.turn(); newGame(); });
$('again-btn').addEventListener('click', () => { sfx.turn(); newGame(); });
$('menu-btn').addEventListener('click', () => {
  $('end-overlay').hidden = true;
  $('title-overlay').hidden = false;
});
$('end-turn').addEventListener('click', endHeroTurn);
$('restart-btn').addEventListener('click', () => { if (S) newGame(); });
const openHelp = () => { $('help-overlay').hidden = false; };
$('help-btn').addEventListener('click', openHelp);
$('title-help-btn').addEventListener('click', openHelp);
$('help-close').addEventListener('click', () => { $('help-overlay').hidden = true; });
$('sound-toggle').addEventListener('click', (e) => {
  setMuted(!isMuted());
  e.currentTarget.textContent = isMuted() ? '🔇' : '🔊';
});
document.addEventListener('keydown', (e) => {
  if (!$('help-overlay').hidden) {
    if (e.key === 'Escape' || e.key === 'Enter') $('help-overlay').hidden = true;
    return;
  }
  if (!S || S.over || busy) {
    if ((e.key === 'Enter' || e.key === ' ') && !$('title-overlay').hidden) { e.preventDefault(); newGame(); }
    return;
  }
  if (e.key >= '1' && e.key <= '8') {
    const i = Number(e.key) - 1;
    const card = CARDS[S.hero.hand[i]];
    if (card && card.cost <= S.hero.energy && S.turn === 'hero') {
      busy = true; render();
      playCard(S.hero, S.foe, i).then(() => { busy = false; render(); });
    }
  } else if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    endHeroTurn();
  } else if (e.key.toLowerCase() === 'r') {
    newGame();
  }
});

// Screenshot / demo states (?shot=title|duel|victory|defeat): real renders of
// the game's own code in a staged mid-duel position, for the entry dossier.
function stageShot(kind) {
  newGame();
  if (kind === 'title') {
    $('title-overlay').hidden = false;
    return;
  }
  S.round = 4;
  S.hero.hp = 21; S.hero.shield = 6; S.hero.energy = 4; S.hero.maxEnergy = 5;
  S.foe.hp = 19; S.foe.poison = 3; S.foe.shield = 4;
  S.hero.hand = ['dragon', 'bash', 'stew', 'trick', 'venom', 'coin'];
  S.foe.hand = ['slam', 'bark', 'stew', 'ballad', 'coin'];
  S.stats = { dealt: 15, taken: 11, cardsPlayed: 7, healed: 4, bestChain: 3 };
  S.chain = 3; S.lastSuit = 'ember';
  S.lastPlayed = { card: CARDS.storm, byHero: true };
  updateIntent();
  $('log').innerHTML = '';
  log('🎴 You play <b>🌋 Ember Storm</b>.');
  log('🔗 <b>Chain ×3</b> (🔥 Ember) — +2 bonus damage!');
  log('🔗 <b>Chain ×3 — draw 1 card!</b>');
  log('☠️ Bram is poisoned (3 total).');
  log('👁️ Bram intends to ATTACK — your 🛡️ 6 shield covers most of it.', 'sys');
  log('— Round 4: your turn —', 'sys');
  if (kind === 'victory') { S.foe.hp = 0; S.hero.hp = 14; endGame(true); $('end-overlay').hidden = false; confettiBurst($('end-overlay')); }
  if (kind === 'defeat') { S.hero.hp = 0; S.foe.hp = 9; endGame(false); $('end-overlay').hidden = false; }
  render();
}

startEmberMotes($('embers'));
const shot = params.get('shot');
if (shot) {
  stageShot(shot);
} else {
  // Paint a live table behind the title so the first screen already shows the duel.
  newGame();
  $('title-overlay').hidden = false;
}
