// Ember & Oak — duel engine. One player, one innkeeper, one shared card pool.
// State lives in `S`; render() paints it, playCard() mutates it, and the AI
// takes its turn through the same playCard() path as the human, so every
// rule (shield, poison, energy, reshuffle) applies identically to both.
import { CARDS, DECK, RARITY_COLOR } from './cards.js';
import { sfx, setMuted, isMuted } from './audio.js';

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
    stats: { dealt: 0, taken: 0, cardsPlayed: 0, healed: 0 },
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
  const el = $(targetId);
  const rect = el.getBoundingClientRect();
  const f = document.createElement('div');
  f.className = `floater ${cls}`;
  f.textContent = text;
  f.style.left = `${rect.left + rect.width / 2 + (rand() * 44 - 22)}px`;
  f.style.top = `${rect.top + rect.height / 2}px`;
  $('floaters').appendChild(f);
  setTimeout(() => f.remove(), 1200);
}

function portraitHit(side) {
  const el = $(`${side}-portrait`);
  el.classList.remove('shake', 'flash');
  void el.offsetWidth; // restart the animation
  el.classList.add('shake', 'flash');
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
      dealDamage(who, foe, card.dmg + bonus, foeSide);
      render();
      await sleep(hits > 1 ? 330 : 240);
      if (checkEnd()) return true;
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
    [S.stats.healed, 'Health restored'], [`${Math.max(0, S.hero.hp)} HP`, 'You ended with'],
  ].map(([v, label]) => `<div class="stat"><b>${v}</b><span>${label}</span></div>`).join('');
  log(won ? '🏆 <b>Victory!</b> Bram yields the table.' : '💀 <b>Defeat.</b> The house keeps its crown.', 'sys');
  $('status').textContent = won ? 'Victory. You beat Bram the Innkeeper.' : 'Defeat. Bram wins.';
  setTimeout(() => { $('end-overlay').hidden = false; }, 750);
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

// Bram's brain: finish the hero if possible, heal when hurt, keep a shield
// up when the hero is loaded, otherwise spend energy on the best value.
function aiScore(card) {
  const hero = S.hero;
  let score = 0;
  const dmg = (card.dmg || 0) * (card.hits || 1) + (card.dmg ? DIFFICULTY[difficulty].foeDmgBonus : 0);
  if (dmg >= hero.hp + hero.shield) score += 1000; // lethal
  score += dmg * 2.1;
  score += (card.poison || 0) * 2.6;
  if (card.strip) score += hero.shield * 1.4;
  const missing = S.foe.maxHp - S.foe.hp;
  score += Math.min(card.heal || 0, missing) * (S.foe.hp <= 12 ? 2.6 : 1.2);
  score += (card.shield || 0) * (hero.hand.length >= 5 ? 1.15 : 0.8);
  score += (card.draw || 0) * 2.2;
  score += (card.energy || 0) * 2.4;
  score -= (card.recoil || 0) * 1.5;
  score -= card.cost * 0.35;
  return score + rand() * 1.6; // a little tavern unpredictability
}

async function aiTurn() {
  await sleep(380);
  let guard = 0;
  while (!S.over && guard++ < 12) {
    let best = -1;
    let bestScore = 1.2; // Bram won't play a card that does almost nothing
    S.foe.hand.forEach((id, i) => {
      const card = CARDS[id];
      if (card.cost > S.foe.energy) return;
      const s = aiScore(card);
      if (s > bestScore) { bestScore = s; best = i; }
    });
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
    <span class="art" aria-hidden="true">${card.icon}</span>
    <span class="card-name">${card.name}</span>
    <span class="rarity-line">${card.rarity}</span>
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
}

// ---------- ember particles ----------
function startEmbers() {
  const canvas = $('embers');
  const ctx2d = canvas.getContext('2d');
  let w; let h;
  const resize = () => { w = canvas.width = innerWidth; h = canvas.height = innerHeight; };
  resize();
  addEventListener('resize', resize);
  const motes = Array.from({ length: 55 }, () => ({
    x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.2,
    speed: 0.00025 + Math.random() * 0.0008, sway: Math.random() * Math.PI * 2,
  }));
  (function frame(t) {
    ctx2d.clearRect(0, 0, w, h);
    for (const m of motes) {
      m.y -= m.speed;
      if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
      const x = (m.x + Math.sin(t / 1600 + m.sway) * 0.008) * w;
      const flicker = 0.45 + 0.4 * Math.sin(t / 300 + m.sway * 3);
      ctx2d.beginPath();
      ctx2d.arc(x, m.y * h, m.r, 0, Math.PI * 2);
      ctx2d.fillStyle = `rgba(255, ${150 + Math.floor(60 * flicker)}, 60, ${0.25 + 0.45 * flicker})`;
      ctx2d.fill();
    }
    requestAnimationFrame(frame);
  })(0);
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
  S.foe.hand = ['slam', 'bark', 'arrow', 'leech', 'jab'];
  S.stats = { dealt: 15, taken: 11, cardsPlayed: 7, healed: 4 };
  $('log').innerHTML = '';
  log('🎴 You play <b>🌋 Ember Storm</b>.');
  log('☠️ Bram is poisoned (3 total).');
  log('🎴 Bram plays <b>🌳 Ironbark</b>.', 'foe-line');
  log('— Round 4: your turn —', 'sys');
  if (kind === 'victory') { S.foe.hp = 0; S.hero.hp = 14; endGame(true); $('end-overlay').hidden = false; }
  if (kind === 'defeat') { S.hero.hp = 0; S.foe.hp = 9; endGame(false); $('end-overlay').hidden = false; }
  render();
}

startEmbers();
const shot = params.get('shot');
if (shot) {
  stageShot(shot);
} else {
  // Paint a live table behind the title so the first screen already shows the duel.
  newGame();
  $('title-overlay').hidden = false;
}
