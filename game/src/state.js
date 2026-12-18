// Lanternfall duel engine: decks, turns, combat, abilities, the ladder.
// Rendering and input live elsewhere; this file only moves the game state.

import { byId, STARTER_DECK, REWARD_POOL, OPPONENTS } from './cards.js';
import { sfx } from './audio.js';

let uid = 1;
export function makeCard(id) {
  const def = byId[id];
  return { uid: uid++, def, atk: def.atk || 0, curHp: def.hp || 0, canAttack: false, justPlayed: false, shake: 0, glow: 0 };
}

export function shuffle(arr, rnd = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function duelist(name, hp) {
  return {
    name, hp, maxHp: hp, shield: 0, energy: 0, maxEnergy: 0,
    hand: [], deck: [], discard: [], board: [null, null, null, null], fatigue: 0,
  };
}

export const G = {
  screen: 'title',           // title | battle | reward | win | loss | champion
  overlay: null,             // help | pause | concede
  ladder: 0, coins: 0, score: 0, wins: 0,
  playerDeckIds: [...STARTER_DECK],
  player: duelist('You, the Challenger', 30),
  enemy: duelist('—', 22),
  opponent: OPPONENTS[0],
  round: 1, turn: 'player', busy: false, over: false,
  selHand: -1, selBoard: -1, pendingSpell: -1, hover: null,
  log: [], floaters: [], particles: [], banner: null, bannerT: 0,
  rewardChoices: [], stats: { dealt: 0, taken: 0, played: 0, kills: 0, turns: 0 },
  message: '', messageT: 0, shakeHero: { player: 0, enemy: 0 },
  startedAt: 0, finalStats: null, muted: false, difficulty: 1,
  hits: [], mouse: { x: 0, y: 0 }, time: 0,
};

export function log(msg, color = '#e8dcff') {
  G.log.push({ msg, color });
  if (G.log.length > 40) G.log.shift();
}

export function say(msg) { G.message = msg; G.messageT = 2600; }

export function floater(x, y, text, color = '#ffd76b', big = false) {
  G.floaters.push({ x, y, text, color, big, t: 0, life: 1300 });
}

export function burst(x, y, color, n = 16, speed = 160) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random() * 0.9);
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, life: 500 + Math.random() * 600, color, r: 2 + Math.random() * 3 });
  }
}

export function newRun() {
  G.ladder = 0; G.coins = 0; G.score = 0; G.wins = 0;
  G.playerDeckIds = [...STARTER_DECK];
  G.stats = { dealt: 0, taken: 0, played: 0, kills: 0, turns: 0 };
  startMatch(0);
}

export function startMatch(index) {
  G.ladder = index;
  G.opponent = OPPONENTS[index];
  const diffHp = [0, 0, 4][G.difficulty] || 0;
  G.player = duelist('You, the Challenger', 30);
  G.enemy = duelist(G.opponent.name, G.opponent.hp + diffHp);
  G.player.deck = shuffle(G.playerDeckIds).map(makeCard);
  G.enemy.deck = shuffle(G.opponent.deck).map(makeCard);
  G.round = 1; G.turn = 'player'; G.busy = false; G.over = false;
  G.selHand = -1; G.selBoard = -1; G.pendingSpell = -1;
  G.log = []; G.floaters = []; G.particles = []; G.overlay = null;
  G.screen = 'battle'; G.startedAt = Date.now();
  for (let i = 0; i < 4; i++) { drawCard(G.player, true); drawCard(G.enemy, true); }
  beginTurn('player', true);
  banner(`Duel ${index + 1} — ${G.opponent.name}`);
  log(`⚔ Duel ${index + 1}: ${G.opponent.name}, ${G.opponent.title}.`, '#ffd76b');
  log(`“${G.opponent.taunt}”`, '#c9b8ff');
  log('Your turn. Play cards, attack, then End Turn.', '#a8ecff');
}

export function banner(text) { G.banner = text; G.bannerT = 1900; }

export function drawCard(who, silent = false) {
  if (who.hand.length >= 8) { log(`${who.name}'s hand is full — draw burned.`, '#ff9d9d'); return null; }
  if (!who.deck.length) {
    who.fatigue += 1;
    damageHero(who, who.fatigue, 'fatigue');
    log(`${who.name} is out of cards! Fatigue ${who.fatigue}.`, '#ff9d9d');
    return null;
  }
  const card = who.deck.pop();
  who.hand.push(card);
  if (!silent) sfx.draw();
  return card;
}

export function beginTurn(side, first = false) {
  G.turn = side;
  const who = side === 'player' ? G.player : G.enemy;
  who.maxEnergy = Math.min(10, 2 + G.round);
  who.energy = who.maxEnergy;
  for (const c of who.board) if (c) { c.canAttack = true; c.justPlayed = false; }
  if (!first) drawCard(who);
  if (side === 'player') { G.stats.turns++; sfx.turn(); }
}

export function damageHero(who, amount, source = '') {
  if (amount <= 0 || G.over) return 0;
  let left = amount;
  if (who.shield > 0) {
    const absorbed = Math.min(who.shield, left);
    who.shield -= absorbed; left -= absorbed;
  }
  who.hp -= left;
  const isPlayer = who === G.player;
  G.shakeHero[isPlayer ? 'player' : 'enemy'] = 1;
  if (isPlayer) G.stats.taken += amount; else G.stats.dealt += amount;
  if (source) log(`${who.name} takes ${amount} damage${source ? ' (' + source + ')' : ''}.`, isPlayer ? '#ff9d9d' : '#ffd76b');
  checkEnd();
  return amount;
}

export function healHero(who, amount) {
  const before = who.hp;
  who.hp = Math.min(who.maxHp, who.hp + amount);
  if (who.hp > before) { log(`${who.name} heals ${who.hp - before}.`, '#a8ffb0'); sfx.heal(); }
}

function sweepDead() {
  for (const who of [G.player, G.enemy]) {
    who.board = who.board.map((c) => {
      if (c && c.curHp <= 0) {
        who.discard.push(c);
        log(`✦ ${c.def.name} is destroyed.`, '#c9b8ff');
        if (who === G.enemy) { G.stats.kills++; G.score += 25; }
        sfx.death();
        return null;
      }
      return c;
    });
  }
}

export function damageCreature(card, amount) {
  card.curHp -= amount;
  card.shake = 1;
  sfx.hurt();
  sweepDead();
}

// Apply an on-play / spell ability. side: 'player'|'enemy'.
// target: {kind:'hero'|'creature', who, card} for aimed spells.
export function applyAbility(side, def, target = null) {
  const me = side === 'player' ? G.player : G.enemy;
  const foe = side === 'player' ? G.enemy : G.player;
  const ab = def.ability || '';
  const num = parseInt(ab.replace(/\D/g, ''), 10) || 0;
  if (ab.startsWith('blast')) {
    log(`${def.name} blasts all enemy creatures for ${num}!`, '#ffb347'); sfx.zap();
    for (const c of [...foe.board]) if (c) c.curHp -= num, c.shake = 1;
    sweepDead();
  } else if (ab.startsWith('mend')) healHero(me, num);
  else if (ab.startsWith('ward')) { me.shield += num; log(`${me.name} gains ${num} shield.`, '#a8ecff'); sfx.shield(); }
  else if (ab.startsWith('draw')) { for (let i = 0; i < num; i++) drawCard(me); log(`${me.name} draws ${num}.`, '#a8ecff'); }
  else if (ab === 'zap2' && target) {
    sfx.zap();
    if (target.kind === 'hero') damageHero(target.who, 2, def.name);
    else { log(`${def.name} zaps ${target.card.def.name} for 2.`, '#ffb347'); damageCreature(target.card, 2); }
  } else if (ab === 'buff22' && target && target.kind === 'creature') {
    target.card.atk += 2; target.card.curHp += 2; target.card.glow = 1;
    log(`${target.card.def.name} grows +2/+2!`, '#a8ffb0'); sfx.heal();
  }
  checkEnd();
}

export function needsTarget(def) {
  return def.ability === 'zap2' || def.ability === 'buff22';
}

export function playCreature(side, handIndex, slot) {
  const me = side === 'player' ? G.player : G.enemy;
  const card = me.hand[handIndex];
  if (!card || card.def.type !== 'creature') return false;
  if (me.energy < card.def.cost || me.board[slot]) return false;
  me.energy -= card.def.cost;
  me.hand.splice(handIndex, 1);
  card.canAttack = card.def.ability === 'swift';
  card.justPlayed = true; card.glow = 1;
  me.board[slot] = card;
  if (side === 'player') { G.stats.played++; G.score += 10; }
  log(`${me.name} plays ${card.def.name} (${card.atk}/${card.curHp}).`, side === 'player' ? '#e8dcff' : '#ffb8b8');
  sfx.play();
  applyAbility(side, card.def);
  return true;
}

export function playSpell(side, handIndex, target = null) {
  const me = side === 'player' ? G.player : G.enemy;
  const card = me.hand[handIndex];
  if (!card || card.def.type !== 'spell') return false;
  if (me.energy < card.def.cost) return false;
  me.energy -= card.def.cost;
  me.hand.splice(handIndex, 1);
  me.discard.push(card);
  if (side === 'player') { G.stats.played++; G.score += 10; }
  log(`${me.name} casts ${card.def.name}.`, side === 'player' ? '#e8dcff' : '#ffb8b8');
  sfx.play();
  applyAbility(side, card.def, target);
  return true;
}

export function guardBlockers(defender) {
  return defender.board.filter((c) => c && c.def.ability === 'guard');
}

// Attacker creature (on attacker's board) hits target creature or hero.
export function attack(side, attacker, target) {
  const me = side === 'player' ? G.player : G.enemy;
  const foe = side === 'player' ? G.enemy : G.player;
  if (!attacker || !attacker.canAttack || G.over) return false;
  const guards = guardBlockers(foe);
  if (guards.length && !(target.kind === 'creature' && guards.includes(target.card))) {
    if (side === 'player') { say('A Guard creature blocks the way — attack it first!'); sfx.error(); }
    return false;
  }
  attacker.canAttack = false;
  attacker.glow = 1;
  sfx.attack();
  if (target.kind === 'hero') {
    log(`${attacker.def.name} strikes ${foe.name} for ${attacker.atk}!`, side === 'player' ? '#ffd76b' : '#ff9d9d');
    damageHero(foe, attacker.atk, attacker.def.name);
    if (attacker.def.ability === 'drain') healHero(me, attacker.atk);
  } else {
    const def = target.card;
    log(`${attacker.def.name} (${attacker.atk}/${attacker.curHp}) attacks ${def.def.name} (${def.atk}/${def.curHp}).`,
      side === 'player' ? '#e8dcff' : '#ffb8b8');
    def.curHp -= attacker.atk; def.shake = 1;
    attacker.curHp -= def.atk; attacker.shake = 1;
    if (attacker.def.ability === 'drain') healHero(me, attacker.atk);
    sweepDead();
  }
  checkEnd();
  return true;
}

export function checkEnd() {
  if (G.over || G.screen !== 'battle') return;
  if (G.enemy.hp <= 0) {
    G.over = true; G.wins++;
    const coins = 40 + G.ladder * 25 + Math.max(0, G.player.hp);
    G.coins += coins;
    G.score += 200 + G.ladder * 100 + G.player.hp * 5;
    G.finalStats = { coins, hpLeft: Math.max(0, G.player.hp), rounds: G.round };
    log(`🏆 ${G.opponent.name} is defeated! +${coins} coins.`, '#ffd76b');
    sfx.win(); sfx.coin();
    setTimeout(() => {
      if (G.ladder >= OPPONENTS.length - 1) G.screen = 'champion';
      else {
        G.rewardChoices = shuffle(REWARD_POOL).slice(0, 3);
        G.screen = 'reward';
      }
    }, 1400);
  } else if (G.player.hp <= 0) {
    G.over = true;
    G.finalStats = { coins: 0, hpLeft: 0, rounds: G.round, foeHp: Math.max(0, G.enemy.hp) };
    log(`💀 You fall to ${G.opponent.name}.`, '#ff9d9d');
    sfx.lose();
    setTimeout(() => { G.screen = 'loss'; }, 1400);
  }
}

export function pickReward(id) {
  G.playerDeckIds.push(id);
  log(`🎴 ${byId[id].name} joins your deck (${G.playerDeckIds.length} cards).`, '#ffd76b');
  sfx.coin();
  startMatch(G.ladder + 1);
}

export function concede() {
  if (G.screen !== 'battle' || G.over) return;
  G.player.hp = 0;
  checkEnd();
}

export function tickFx(dt) {
  G.time += dt;
  if (G.bannerT > 0) G.bannerT -= dt;
  if (G.messageT > 0) G.messageT -= dt;
  G.floaters = G.floaters.filter((f) => (f.t += dt) < f.life);
  G.particles = G.particles.filter((p) => {
    p.t += dt; p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; p.vy += 260 * dt / 1000;
    return p.t < p.life;
  });
  for (const who of [G.player, G.enemy]) {
    for (const c of [...who.board, ...who.hand]) {
      if (!c) continue;
      if (c.shake > 0) c.shake = Math.max(0, c.shake - dt / 380);
      if (c.glow > 0) c.glow = Math.max(0, c.glow - dt / 700);
    }
  }
  G.shakeHero.player = Math.max(0, G.shakeHero.player - dt / 420);
  G.shakeHero.enemy = Math.max(0, G.shakeHero.enemy - dt / 420);
}
