// Battle-table rendering: rails, heroes, boards, hands, log and effects.
// Every clickable region is registered in G.hits for input.js to resolve.

import { G, guardBlockers } from './state.js';
import { ELEMENTS, OPPONENTS } from './cards.js';
import { rr, drawBackdrop, drawCard, drawPortrait, elementIcon, wrapText } from './art.js';

export const L = {
  enemyHand: { y: 150, w: 60, h: 84 },
  enemyBoard: { y: 232, w: 94, h: 132, gap: 12 },
  playerBoard: { y: 380, w: 94, h: 132, gap: 12 },
  playerHand: { y: 528, w: 118, h: 165 },
};
export const boardX = (i) => 640 - (4 * L.enemyBoard.w + 3 * L.enemyBoard.gap) / 2 + i * (L.enemyBoard.w + L.enemyBoard.gap);

function hit(x, y, w, h, action, data = {}) { G.hits.push({ x, y, w, h, action, data }); }

export function panel(c, x, y, w, h, title) {
  c.fillStyle = 'rgba(18,11,38,.78)'; rr(c, x, y, w, h, 12); c.fill();
  c.strokeStyle = 'rgba(255,196,107,.35)'; c.lineWidth = 1.6; rr(c, x, y, w, h, 12); c.stroke();
  if (title) {
    c.fillStyle = '#ffbe5a'; c.font = '700 13px Georgia,serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(title, x + 12, y + 16);
    c.strokeStyle = 'rgba(255,196,107,.25)';
    c.beginPath(); c.moveTo(x + 12, y + 28); c.lineTo(x + w - 12, y + 28); c.stroke();
  }
}

export function button(c, x, y, w, h, label, action, opts = {}) {
  const hover = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  const g = c.createLinearGradient(0, y, 0, y + h);
  if (opts.disabled) { g.addColorStop(0, '#4a4258'); g.addColorStop(1, '#332c40'); }
  else if (opts.primary) { g.addColorStop(0, hover ? '#ffb347' : '#f59a2e'); g.addColorStop(1, '#c96a12'); }
  else { g.addColorStop(0, hover ? '#5a4396' : '#453173'); g.addColorStop(1, '#2e1f56'); }
  c.fillStyle = g; rr(c, x, y, w, h, 9); c.fill();
  c.strokeStyle = opts.primary ? '#ffe2a8' : 'rgba(255,196,107,.55)'; c.lineWidth = 1.8;
  rr(c, x, y, w, h, 9); c.stroke();
  c.fillStyle = opts.disabled ? '#9a92ad' : opts.primary ? '#2b1602' : '#f3ead2';
  c.font = `800 ${opts.font || 16}px Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(label, x + w / 2, y + h / 2 + 1);
  if (!opts.disabled) hit(x, y, w, h, action, opts.data || {});
  return hover;
}

function heroChip(c, who, side, x, y) {
  const isPlayer = side === 'player';
  const face = isPlayer ? 'you' : G.opponent.face;
  const el = isPlayer ? 'moon' : G.opponent.el;
  const shake = G.shakeHero[side] * Math.sin(G.time * 0.09) * 5;
  const targetable = G.selBoard >= 0 && !isPlayer || G.pendingSpell >= 0 && !isPlayer;
  c.save(); c.translate(shake, 0);
  if (targetable) {
    c.strokeStyle = '#ff5a5a'; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, 47 + Math.sin(G.time * 0.01) * 3, 0, 7); c.stroke();
  }
  drawPortrait(c, face, x, y, 40, el);
  // name plate
  c.fillStyle = 'rgba(18,11,38,.88)'; rr(c, x - 78, y + 44, 156, 44, 8); c.fill();
  c.strokeStyle = 'rgba(255,196,107,.4)'; c.lineWidth = 1.4; rr(c, x - 78, y + 44, 156, 44, 8); c.stroke();
  c.fillStyle = '#f3ead2'; c.font = '700 13px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(who.name, x, y + 57, 148);
  // hp bar
  const pct = Math.max(0, who.hp / who.maxHp);
  c.fillStyle = '#241743'; rr(c, x - 66, y + 68, 132, 13, 6); c.fill();
  const hg = c.createLinearGradient(x - 66, 0, x + 66, 0);
  hg.addColorStop(0, pct > 0.35 ? '#3fae5a' : '#d94f4f'); hg.addColorStop(1, pct > 0.35 ? '#7ac74f' : '#ff8a5a');
  c.fillStyle = hg; if (pct > 0) { rr(c, x - 66, y + 68, 132 * pct, 13, 6); c.fill(); }
  c.fillStyle = '#fff'; c.font = '800 11px Georgia,serif';
  c.fillText(`♥ ${Math.max(0, who.hp)} / ${who.maxHp}${who.shield ? `   🛡 ${who.shield}` : ''}`, x, y + 75);
  c.restore();
  hit(x - 80, y - 44, 160, 134, isPlayer ? 'playerHero' : 'enemyHero');
}

function pile(c, x, y, count, label, faceDownCard) {
  if (count > 0) {
    drawCard(c, { def: faceDownCard }, x + 3, y - 3, 56, 78, { faceDown: true });
    drawCard(c, { def: faceDownCard }, x, y, 56, 78, { faceDown: true });
  } else {
    c.strokeStyle = 'rgba(255,196,107,.35)'; c.setLineDash([5, 5]); c.lineWidth = 1.6;
    rr(c, x, y, 56, 78, 7); c.stroke(); c.setLineDash([]);
  }
  c.fillStyle = '#f3ead2'; c.font = '800 15px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(String(count), x + 28, y + 92);
  c.fillStyle = '#c9b8ff'; c.font = '700 10px Georgia,serif';
  c.fillText(label, x + 28, y + 106);
}

function energyGems(c, who, x, y) {
  c.fillStyle = '#a8ecff'; c.font = '800 13px Georgia,serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(`ENERGY ${who.energy}/${who.maxEnergy}`, x, y - 14);
  for (let i = 0; i < who.maxEnergy; i++) {
    const gx = x + 10 + i * 21;
    c.fillStyle = i < who.energy ? '#3fb6d9' : 'rgba(63,182,217,.18)';
    c.save(); c.translate(gx, y + 8); c.rotate(Math.PI / 4); c.fillRect(-6, -6, 12, 12); c.restore();
    c.strokeStyle = 'rgba(168,236,255,.7)'; c.lineWidth = 1;
    c.save(); c.translate(gx, y + 8); c.rotate(Math.PI / 4); c.strokeRect(-6, -6, 12, 12); c.restore();
  }
}

function boardRow(c, who, side, layout) {
  const isPlayer = side === 'player';
  for (let i = 0; i < 4; i++) {
    const x = boardX(i), y = layout.y, card = who.board[i];
    if (!card) {
      const canPlace = isPlayer && G.selHand >= 0 && G.player.hand[G.selHand]?.def.type === 'creature';
      c.fillStyle = canPlace ? 'rgba(255,215,107,.16)' : 'rgba(255,255,255,.045)';
      rr(c, x, y, layout.w, layout.h, 10); c.fill();
      c.strokeStyle = canPlace ? '#ffd76b' : 'rgba(255,196,107,.28)';
      c.lineWidth = canPlace ? 2.4 : 1.5; c.setLineDash(canPlace ? [] : [6, 6]);
      rr(c, x, y, layout.w, layout.h, 10); c.stroke(); c.setLineDash([]);
      elementIcon(c, isPlayer ? 'moon' : G.opponent.el === 'ember' ? 'flame' : ELEMENTS[G.opponent.el].icon,
        x + layout.w / 2, y + layout.h / 2, 15, 'rgba(255,196,107,.35)');
      if (isPlayer) hit(x, y, layout.w, layout.h, 'slot', { slot: i });
      continue;
    }
    const shakeX = card.shake * Math.sin(G.time * 0.11 + i) * 6;
    const selected = isPlayer && G.selBoard === i;
    const lift = selected ? -10 : 0;
    if (card.glow > 0) {
      c.fillStyle = `rgba(255,215,107,${card.glow * 0.35})`;
      rr(c, x - 5, y + lift - 5, layout.w + 10, layout.h + 10, 13); c.fill();
    }
    drawCard(c, card, x + shakeX, y + lift, layout.w, layout.h, {
      selected, playable: isPlayer && card.canAttack && G.turn === 'player' && !G.busy,
      dim: isPlayer && !card.canAttack && G.turn === 'player',
    });
    if (card.def.ability === 'guard') {
      c.fillStyle = '#2b6cb0'; c.beginPath(); c.arc(x + layout.w - 8, y + lift + 8, 13, 0, 7); c.fill();
      c.strokeStyle = '#bfe3ff'; c.lineWidth = 1.6; c.stroke();
      c.fillStyle = '#fff'; c.font = '800 12px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('🛡', x + layout.w - 8, y + lift + 9);
    }
    if (isPlayer && card.canAttack && G.turn === 'player' && !G.busy && !selected) {
      c.fillStyle = 'rgba(60,36,2,.92)'; rr(c, x + layout.w / 2 - 34, y + lift + layout.h - 20, 68, 17, 8); c.fill();
      c.strokeStyle = '#ffd76b'; c.lineWidth = 1.2; rr(c, x + layout.w / 2 - 34, y + lift + layout.h - 20, 68, 17, 8); c.stroke();
      c.fillStyle = '#ffd76b'; c.font = '800 10.5px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('⚔ READY', x + layout.w / 2, y + lift + layout.h - 11);
    }
    if (card.justPlayed && !card.canAttack) {
      c.fillStyle = 'rgba(201,184,255,.9)'; c.font = 'italic 700 10px Georgia,serif'; c.textAlign = 'center';
      c.fillText('summoning…', x + layout.w / 2, y + layout.h + 12);
    }
    hit(x, y + lift, layout.w, layout.h, isPlayer ? 'myCreature' : 'foeCreature', { slot: i });
  }
}

function leftRail(c) {
  panel(c, 22, 122, 182, 576, '🏮 THE LADDER');
  OPPONENTS.forEach((opp, i) => {
    const y = 162 + i * 62;
    const state = i < G.ladder || (i === G.ladder && G.wins > i) ? 'done' : i === G.ladder ? 'now' : 'next';
    c.fillStyle = state === 'now' ? 'rgba(255,179,71,.18)' : 'rgba(255,255,255,.04)';
    rr(c, 32, y, 162, 54, 9); c.fill();
    c.strokeStyle = state === 'now' ? '#ffb347' : 'rgba(255,196,107,.25)'; c.lineWidth = state === 'now' ? 2 : 1.2;
    rr(c, 32, y, 162, 54, 9); c.stroke();
    drawPortrait(c, opp.face, 58, y + 27, 20, opp.el);
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = state === 'next' ? '#9a8fc0' : '#f3ead2';
    c.font = '700 12px Georgia,serif';
    c.fillText(opp.name, 86, y + 17, 104);
    c.fillStyle = '#c9b8ff'; c.font = 'italic 10px Georgia,serif';
    c.fillText(state === 'done' ? '✓ defeated' : state === 'now' ? `♥ ${G.enemy.hp}/${G.enemy.maxHp} · duelling` : `♥ ${opp.hp} · waiting`, 86, y + 36);
  });
  const sy = 162 + 5 * 62 + 8;
  c.textAlign = 'left';
  const rows = [
    ['Round', String(G.round)], ['Score', String(G.score)],
    ['Coins', `🪙 ${G.coins}`], ['Your deck', `${G.playerDeckIds.length} cards`],
    ['Damage dealt', String(G.stats.dealt)], ['Creatures felled', String(G.stats.kills)],
  ];
  rows.forEach(([k, v], i) => {
    c.fillStyle = '#c9b8ff'; c.font = '600 12px Georgia,serif'; c.fillText(k, 36, sy + i * 21);
    c.fillStyle = '#ffd76b'; c.font = '800 13px Georgia,serif'; c.textAlign = 'right';
    c.fillText(v, 192, sy + i * 21); c.textAlign = 'left';
  });
}

function rightRail(c) {
  panel(c, 1076, 122, 182, 400, '📜 BATTLE LOG');
  c.save(); c.beginPath(); c.rect(1086, 156, 164, 356); c.clip();
  const lines = [];
  c.font = '11px Georgia,serif';
  for (const entry of G.log.slice(-16)) {
    const words = entry.msg.split(' ');
    let line = '';
    for (const w of words) {
      if (c.measureText(line + ' ' + w).width > 158 && line) { lines.push({ t: line, color: entry.color }); line = w; }
      else line = line ? line + ' ' + w : w;
    }
    if (line) lines.push({ t: line, color: entry.color });
  }
  const show = lines.slice(-24);
  show.forEach((l, i) => {
    c.fillStyle = l.color; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(l.t, 1088, 168 + i * 14.5);
  });
  c.restore();

  const myTurn = G.turn === 'player' && !G.busy && !G.over;
  button(c, 1076, 534, 182, 54, G.busy ? '⏳ FOE THINKING…' : 'END TURN ➤', 'endTurn',
    { primary: true, disabled: !myTurn, font: 17 });
  button(c, 1076, 598, 86, 40, '❓ Help', 'help', { font: 14 });
  button(c, 1172, 598, 86, 40, G.muted ? '🔇 Sound' : '🔊 Sound', 'sound', { font: 14 });
  button(c, 1076, 646, 182, 40, '🏳 Concede duel', 'concede', { font: 14 });
}

export function renderBattle(c, W, H) {
  drawBackdrop(c, W, H, G.time);
  leftRail(c);
  rightRail(c);

  // centre title strip
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#ffbe5a'; c.font = '800 19px Georgia,serif';
  c.fillText(`🏮 LANTERNFALL · Duel ${G.ladder + 1} of 5 · Round ${G.round}`, 640, 138);

  // enemy hand (face-up: the court plays open-handed)
  const eh = G.enemy.hand, el = L.enemyHand;
  const ehW = eh.length ? eh.length * (el.w + 6) - 6 : 0;
  eh.forEach((card, i) => {
    const x = 640 - ehW / 2 + i * (el.w + 6);
    drawCard(c, card, x, el.y, el.w, el.h, { dim: G.turn === 'player' });
  });
  c.fillStyle = '#ffb8b8'; c.font = '700 11px Georgia,serif'; c.textAlign = 'right';
  c.fillText(`${G.opponent.name}'s hand (${eh.length}) →`, 640 - ehW / 2 - 14, el.y + el.h / 2);
  c.textAlign = 'center';
  energyGems(c, G.enemy, 872, 196);

  heroChip(c, G.enemy, 'enemy', 300, 292);
  heroChip(c, G.player, 'player', 300, 446);
  pile(c, 952, 252, G.enemy.deck.length, 'FOE DECK', G.enemy.deck[0]?.def || { el: 'ember', name: '', cost: 0, type: 'spell', rarity: 'common', shape: 'bolt', text: '' });
  pile(c, 952, 404, G.player.deck.length, 'YOUR DECK', G.player.deck[0]?.def || { el: 'moon', name: '', cost: 0, type: 'spell', rarity: 'common', shape: 'bolt', text: '' });
  c.fillStyle = '#c9b8ff'; c.font = '700 11px Georgia,serif'; c.textAlign = 'center';
  c.fillText(`discard ${G.enemy.discard.length}`, 980, 382);
  c.fillText(`discard ${G.player.discard.length}`, 980, 534);

  boardRow(c, G.enemy, 'enemy', L.enemyBoard);
  boardRow(c, G.player, 'player', L.playerBoard);
  // centre divider with turn lantern, drawn over both rows
  c.strokeStyle = 'rgba(255,196,107,.35)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(400, 374); c.lineTo(552, 374); c.moveTo(728, 374); c.lineTo(880, 374); c.stroke();
  const turnColor = G.turn === 'player' ? '#7ac74f' : '#ff8a5a';
  c.fillStyle = 'rgba(18,11,38,.94)'; rr(c, 556, 360, 168, 28, 14); c.fill();
  c.strokeStyle = turnColor; c.lineWidth = 1.8; rr(c, 556, 360, 168, 28, 14); c.stroke();
  c.fillStyle = turnColor; c.font = '800 13px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(G.over ? '✦ DUEL DECIDED ✦' : G.turn === 'player' ? '● YOUR TURN ●' : `● ${G.opponent.name.split(' ')[0].toUpperCase()}'S TURN ●`, 640, 375);

  energyGems(c, G.player, 224, 566);

  // player hand, fanned
  const hand = G.player.hand, pl = L.playerHand;
  const overlap = hand.length > 5 ? 88 : pl.w + 8;
  const totalW = hand.length ? (hand.length - 1) * overlap + pl.w : 0;
  hand.forEach((card, i) => {
    const x = 640 - totalW / 2 + i * overlap;
    const selected = G.selHand === i || G.pendingSpell === i;
    const playable = G.turn === 'player' && !G.busy && card.def.cost <= G.player.energy;
    const hover = G.mouse.x >= x && G.mouse.x <= x + pl.w && G.mouse.y >= pl.y && G.mouse.y <= pl.y + pl.h;
    const lift = selected ? -34 : hover && playable ? -16 : 0;
    const angle = (i - (hand.length - 1) / 2) * 0.022;
    drawCard(c, card, x, pl.y + lift, pl.w, pl.h, {
      selected, playable, lift: selected || hover, dim: !playable && G.turn === 'player', angle,
    });
    hit(x, pl.y + lift, pl.w, pl.h, 'hand', { index: i });
  });
  if (!hand.length) {
    c.fillStyle = '#c9b8ff'; c.font = 'italic 600 15px Georgia,serif'; c.textAlign = 'center';
    c.fillText('Your hand is empty — end the turn to draw.', 640, 600);
  }

  // contextual hint
  let hint = '';
  if (G.over) hint = G.enemy.hp <= 0 ? 'Victory! The court applauds…' : 'The lanterns dim…';
  else if (G.busy) hint = `${G.opponent.name} is plotting…`;
  else if (G.pendingSpell >= 0) hint = 'Choose a target for your spell (click a creature or hero).';
  else if (G.selHand >= 0) hint = 'Choose an empty slot on your side of the table.';
  else if (G.selBoard >= 0) hint = guardBlockers(G.enemy).length
    ? 'A Guard blocks — click the Guard creature to attack it.'
    : 'Click an enemy creature — or the enemy hero — to attack.';
  else if (G.turn === 'player') hint = 'Click a glowing card to play it · click a ⚔ READY creature to attack.';
  if (hint) {
    c.fillStyle = 'rgba(18,11,38,.85)';
    const w = c.measureText(hint).width + 44;
    c.font = '600 14px Georgia,serif';
    const w2 = c.measureText(hint).width + 44;
    rr(c, 640 - w2 / 2, 686, w2, 28, 14); c.fill();
    c.strokeStyle = 'rgba(255,196,107,.4)'; c.lineWidth = 1.4; rr(c, 640 - w2 / 2, 686, w2, 28, 14); c.stroke();
    c.fillStyle = '#f3ead2'; c.textAlign = 'center'; c.fillText(hint, 640, 701);
  }
  if (G.messageT > 0 && G.message) {
    c.globalAlpha = Math.min(1, G.messageT / 500);
    c.fillStyle = 'rgba(90,20,20,.92)'; rr(c, 440, 318, 400, 40, 10); c.fill();
    c.strokeStyle = '#ff8a5a'; c.lineWidth = 2; rr(c, 440, 318, 400, 40, 10); c.stroke();
    c.fillStyle = '#ffe2d9'; c.font = '700 15px Georgia,serif'; c.textAlign = 'center';
    c.fillText(G.message, 640, 339, 384);
    c.globalAlpha = 1;
  }
  drawFx(c);
  if (G.bannerT > 0 && G.banner) {
    const a = Math.min(1, G.bannerT / 450, (1900 - G.bannerT) / 220 + 0.2);
    c.globalAlpha = Math.max(0, Math.min(1, a));
    c.fillStyle = 'rgba(14,8,32,.82)'; c.fillRect(214, 318, 852, 76);
    c.strokeStyle = '#ffbe5a'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(214, 318); c.lineTo(1066, 318); c.moveTo(214, 394); c.lineTo(1066, 394); c.stroke();
    c.fillStyle = '#ffd76b'; c.font = '800 34px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(G.banner, 640, 357, 820);
    c.globalAlpha = 1;
  }
}

export function drawFx(c) {
  for (const p of G.particles) {
    c.globalAlpha = 1 - p.t / p.life;
    c.fillStyle = p.color;
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  for (const f of G.floaters) {
    const k = f.t / f.life;
    c.globalAlpha = 1 - k * k;
    c.fillStyle = f.color;
    c.font = `800 ${f.big ? 34 : 24}px Georgia,serif`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.strokeStyle = 'rgba(10,6,24,.8)'; c.lineWidth = 4;
    const y = f.y - k * 64;
    c.strokeText(f.text, f.x, y); c.fillText(f.text, f.x, y);
  }
  c.globalAlpha = 1;
}

export { wrapText };
