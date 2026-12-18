// Mouse, touch and keyboard input: resolves clicks against G.hits,
// which the renderer rebuilds every frame.

import {
  G, newRun, playCreature, playSpell, attack, needsTarget, pickReward,
  concede, say, burst, floater,
} from './state.js';
import { runEnemyTurn } from './ai.js';
import { sfx, setMuted } from './audio.js';
import { boardX, L } from './render.js';

function clearSelection() { G.selHand = -1; G.selBoard = -1; G.pendingSpell = -1; }

function endTurn() {
  if (G.screen !== 'battle' || G.turn !== 'player' || G.busy || G.over) return;
  clearSelection();
  G.turn = 'enemy';
  runEnemyTurn();
}

function fxAt(action, data) {
  if (action === 'foeCreature') {
    const x = boardX(data.slot) + L.enemyBoard.w / 2;
    burst(x, L.enemyBoard.y + 60, '#ffb347', 18);
    floater(x, L.enemyBoard.y + 30, '💥', '#ffd76b');
  } else if (action === 'enemyHero') {
    burst(300, 292, '#ff8a5a', 22);
  }
}

export function handleAction(action, data = {}) {
  switch (action) {
    case 'start': sfx.turn(); newRun(); break;
    case 'title': G.screen = 'title'; G.overlay = null; break;
    case 'difficulty': G.difficulty = data.level; sfx.select(); break;
    case 'help': G.overlay = 'help'; sfx.select(); break;
    case 'closeOverlay': G.overlay = null; sfx.select(); break;
    case 'sound':
      G.muted = !G.muted; setMuted(G.muted);
      if (!G.muted) sfx.select();
      break;
    case 'concede': if (G.screen === 'battle' && !G.over) G.overlay = 'concede'; break;
    case 'concedeYes': G.overlay = null; concede(); break;
    case 'reward': pickReward(data.id); break;
    case 'endTurn': endTurn(); break;

    case 'hand': {
      if (G.turn !== 'player' || G.busy || G.over) return;
      const card = G.player.hand[data.index];
      if (!card) return;
      if (card.def.cost > G.player.energy) {
        say(`Not enough energy — ${card.def.name} costs ${card.def.cost}, you have ${G.player.energy}.`);
        sfx.error(); return;
      }
      clearSelection();
      if (card.def.type === 'creature') {
        if (!G.player.board.some((s) => !s)) { say('Your board is full (4 creatures).'); sfx.error(); return; }
        G.selHand = data.index;
      } else if (needsTarget(card.def)) {
        G.pendingSpell = data.index;
      } else {
        playSpell('player', data.index);
        burst(640, 430, '#a8ecff', 20);
      }
      sfx.select();
      break;
    }
    case 'slot': {
      if (G.selHand < 0) return;
      const idx = G.selHand;
      clearSelection();
      if (playCreature('player', idx, data.slot)) {
        burst(boardX(data.slot) + L.playerBoard.w / 2, L.playerBoard.y + 60, '#ffd76b', 18);
      }
      break;
    }
    case 'myCreature': {
      if (G.pendingSpell >= 0) {
        const idx = G.pendingSpell; clearSelection();
        playSpell('player', idx, { kind: 'creature', who: G.player, card: G.player.board[data.slot] });
        break;
      }
      if (G.turn !== 'player' || G.busy || G.over) return;
      const card = G.player.board[data.slot];
      if (!card) return;
      if (!card.canAttack) {
        say(card.justPlayed ? `${card.def.name} is still summoning — it attacks next turn.` : `${card.def.name} has already attacked.`);
        sfx.error(); return;
      }
      G.selBoard = G.selBoard === data.slot ? -1 : data.slot;
      G.selHand = -1;
      sfx.select();
      break;
    }
    case 'foeCreature': {
      if (G.pendingSpell >= 0) {
        const idx = G.pendingSpell; clearSelection();
        fxAt(action, data);
        playSpell('player', idx, { kind: 'creature', who: G.enemy, card: G.enemy.board[data.slot] });
        break;
      }
      if (G.selBoard < 0) return;
      const attacker = G.player.board[G.selBoard];
      const target = G.enemy.board[data.slot];
      if (attack('player', attacker, { kind: 'creature', card: target })) {
        fxAt(action, data);
        G.selBoard = -1;
      }
      break;
    }
    case 'enemyHero': {
      if (G.pendingSpell >= 0) {
        const idx = G.pendingSpell; clearSelection();
        fxAt(action, data);
        playSpell('player', idx, { kind: 'hero', who: G.enemy });
        break;
      }
      if (G.selBoard < 0) return;
      const attacker = G.player.board[G.selBoard];
      if (attack('player', attacker, { kind: 'hero' })) {
        fxAt(action, data);
        floater(300, 240, `-${attacker.atk} ♥`, '#ff8a5a', true);
        G.selBoard = -1;
      }
      break;
    }
    case 'playerHero': {
      if (G.pendingSpell >= 0) {
        const card = G.player.hand[G.pendingSpell];
        if (card && card.def.ability === 'zap2') {
          say('Spark Bolt is better spent on the foe!');
          sfx.error();
        }
      }
      break;
    }
  }
}

export function attachInput(canvas) {
  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    const src = e.touches ? e.touches[0] : e;
    return {
      x: (src.clientX - r.left) * (canvas.width / r.width),
      y: (src.clientY - r.top) * (canvas.height / r.height),
    };
  };
  canvas.addEventListener('mousemove', (e) => { G.mouse = pos(e); });
  const click = (e) => {
    e.preventDefault();
    const p = pos(e);
    G.mouse = p;
    // topmost hit wins
    for (let i = G.hits.length - 1; i >= 0; i--) {
      const h = G.hits[i];
      if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) {
        handleAction(h.action, h.data);
        return;
      }
    }
    if (G.screen === 'battle') clearSelection();
  };
  canvas.addEventListener('mousedown', click);
  canvas.addEventListener('touchstart', click, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { clearSelection(); G.overlay = null; }
    else if (e.key === ' ' || e.key.toLowerCase() === 'e') { e.preventDefault(); endTurn(); }
    else if (e.key.toLowerCase() === 'h') G.overlay = G.overlay === 'help' ? null : 'help';
    else if (e.key.toLowerCase() === 'm') handleAction('sound');
    else if (e.key === 'Enter' && G.screen === 'title') handleAction('start');
  });
}
