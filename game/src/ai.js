// The Ember Court duelists' brain: spend energy on the best plays first,
// remove threats with spells, trade into Guards, then go for the hero.

import {
  G, beginTurn, playCreature, playSpell, attack, guardBlockers, log, banner,
} from './state.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const cardValue = (c) => c.def.type === 'creature'
  ? c.def.atk * 1.4 + c.def.hp + (c.def.ability === 'guard' ? 2 : 0) + (c.def.ability === 'swift' ? 1.5 : 0)
  : c.def.cost * 1.6;

function bestSpellTarget(card) {
  const ab = card.def.ability;
  if (ab === 'zap2') {
    const killable = G.player.board.filter((c) => c && c.curHp <= 2)
      .sort((a, b) => b.atk - a.atk)[0];
    if (killable) return { kind: 'creature', who: G.player, card: killable };
    if (G.player.hp <= 4) return { kind: 'hero', who: G.player };
    const big = G.player.board.filter(Boolean).sort((a, b) => b.atk - a.atk)[0];
    return big ? { kind: 'creature', who: G.player, card: big } : { kind: 'hero', who: G.player };
  }
  if (ab === 'buff22') {
    const mine = G.enemy.board.filter(Boolean).sort((a, b) => b.atk - a.atk)[0];
    return mine ? { kind: 'creature', who: G.enemy, card: mine } : null;
  }
  if (ab.startsWith('mend') && G.enemy.hp > G.enemy.maxHp - 3) return null; // hold heals
  if (ab.startsWith('blast') && !G.player.board.some(Boolean)) return null;   // hold board clears
  return { kind: 'none' };
}

async function enemyPlays() {
  let guard = 0;
  while (!G.over && guard++ < 12) {
    const affordable = G.enemy.hand
      .map((c, i) => ({ c, i }))
      .filter(({ c }) => c.def.cost <= G.enemy.energy)
      .sort((a, b) => cardValue(b.c) - cardValue(a.c));
    if (!affordable.length) break;
    let acted = false;
    for (const { c, i } of affordable) {
      if (c.def.type === 'creature') {
        const slot = G.enemy.board.findIndex((s) => !s);
        if (slot < 0) continue;
        if (playCreature('enemy', i, slot)) { acted = true; await wait(620); break; }
      } else {
        const target = bestSpellTarget(c);
        if (!target) continue;
        if (playSpell('enemy', i, target.kind === 'none' ? null : target)) { acted = true; await wait(620); break; }
      }
    }
    if (!acted) break;
  }
}

async function enemyAttacks() {
  for (const attacker of [...G.enemy.board]) {
    if (G.over) return;
    if (!attacker || !attacker.canAttack || attacker.curHp <= 0) continue;
    const guards = guardBlockers(G.player);
    let target;
    if (guards.length) {
      target = { kind: 'creature', card: guards.sort((a, b) => a.curHp - b.curHp)[0] };
    } else {
      // Trade up when a kill is free-ish; otherwise race the hero.
      const prey = G.player.board.filter((c) => c && c.curHp <= attacker.atk && c.atk >= 3)
        .sort((a, b) => b.atk - a.atk)[0];
      const lethal = G.player.board.filter(Boolean).reduce((s, c) => s + c.atk, 0) >= G.enemy.hp;
      if (prey && (lethal || attacker.curHp > prey.atk || G.player.hp > 12)) {
        target = { kind: 'creature', card: prey };
      } else {
        target = { kind: 'hero' };
      }
    }
    attack('enemy', attacker, target);
    await wait(680);
  }
}

export async function runEnemyTurn() {
  if (G.over || G.busy) return;
  G.busy = true;
  G.selHand = -1; G.selBoard = -1; G.pendingSpell = -1;
  banner(`${G.opponent.name}'s turn`);
  log(`— ${G.opponent.name}'s turn (round ${G.round}) —`, '#ffb8b8');
  await wait(750);
  beginTurn('enemy');
  await enemyPlays();
  await enemyAttacks();
  if (!G.over) {
    G.round++;
    beginTurn('player');
    banner('Your turn');
    log(`— Your turn (round ${G.round}) · energy ${G.player.energy}/${G.player.maxEnergy} —`, '#a8ecff');
  }
  G.busy = false;
}
