// Lanternfall entry point: canvas loop, screen routing, responsive fit,
// and deterministic ?shot= staging states for the entry screenshots.

import { G, startMatch, makeCard, tickFx, log } from './state.js';
import { renderBattle } from './render.js';
import { renderTitle, renderReward, renderChampion, renderLoss, renderHelp, renderConcede } from './overlays.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;

function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fit);
fit();
attachInput(canvas);

// ---- screenshot staging: real game states, arranged deterministically ----
function stage(shot) {
  if (shot === 'title') { G.screen = 'title'; return; }
  if (shot === 'battle') {
    startMatch(2); // Old Bram, mid-ladder
    G.round = 5; G.score = 640; G.coins = 125; G.wins = 2;
    G.stats = { dealt: 38, taken: 17, played: 14, kills: 6, turns: 9 };
    G.player.hp = 24; G.player.shield = 3;
    G.player.energy = 5; G.player.maxEnergy = 7;
    G.enemy.hp = 19; G.enemy.energy = 2; G.enemy.maxEnergy = 7;
    const put = (who, slot, id, hp, atk, ready) => {
      const c = makeCard(id);
      if (hp != null) c.curHp = hp;
      if (atk != null) c.atk = atk;
      c.canAttack = !!ready;
      who.board[slot] = c;
    };
    put(G.enemy, 0, 'moss-turtle', 4, null, false);
    put(G.enemy, 1, 'thorn-dryad', 3, null, false);
    put(G.enemy, 2, 'magma-golem', 5, null, false);
    put(G.player, 0, 'ember-fox', 2, null, true);
    put(G.player, 1, 'reef-knight', 6, null, true);
    put(G.player, 2, 'star-owl', 5, null, false);
    G.player.hand = ['comet-drake', 'spark-bolt', 'healing-rain', 'moon-wolf', 'fate-draw'].map(makeCard);
    G.enemy.hand = ['elder-treant', 'wild-growth', 'spark-bolt', 'moon-shield'].map(makeCard);
    G.selBoard = 1;
    G.log = [];
    log('⚔ Duel 3: Old Bram the Gardener, Warden of the Thorn Rows.', '#ffd76b');
    log('“Everything here grows teeth.”', '#c9b8ff');
    log('Old Bram plays Magma Golem (4/6).', '#ffb8b8');
    log('You cast Spark Bolt — Thorn Dryad zapped for 2.', '#e8dcff');
    log('Ember Fox strikes Old Bram for 4!', '#ffd76b');
    log('✦ Lantern Moth is destroyed.', '#c9b8ff');
    log('— Your turn (round 5) · energy 5/7 —', '#a8ecff');
    log('Reef Knight is ready. A Guard blocks the way…', '#e8dcff');
    G.banner = null; G.bannerT = 0;
    return;
  }
  if (shot === 'win') {
    startMatch(4);
    G.wins = 5; G.score = 1840; G.coins = 430;
    G.stats = { dealt: 96, taken: 41, played: 38, kills: 21, turns: 26 };
    G.enemy.hp = 0; G.player.hp = 14; G.player.shield = 4;
    G.player.board = ['phoenix', 'reef-knight', 'moon-wolf', null].map((id) => id ? makeCard(id) : null);
    G.finalStats = { coins: 165, hpLeft: 14, rounds: 8 };
    G.screen = 'champion';
    return;
  }
  if (shot === 'loss') {
    startMatch(3);
    G.wins = 3; G.score = 920; G.coins = 210;
    G.stats = { dealt: 57, taken: 62, played: 24, kills: 11, turns: 17 };
    G.player.hp = 0; G.enemy.hp = 9;
    G.player.board = [null, null, null, null];
    G.enemy.board = ['comet-drake', 'star-owl', null, null].map((id) => id ? makeCard(id) : null);
    G.finalStats = { coins: 0, hpLeft: 0, rounds: 7, foeHp: 9 };
    G.screen = 'loss';
  }
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stage(shot);

// exposed for automated play-testing in a real browser
window.__lanternfall = { G, startMatch };

let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  tickFx(dt);
  G.hits = [];
  if (G.screen === 'title') renderTitle(ctx, W, H);
  else if (G.screen === 'battle') renderBattle(ctx, W, H);
  else if (G.screen === 'reward') renderReward(ctx, W, H);
  else if (G.screen === 'champion') renderChampion(ctx, W, H);
  else if (G.screen === 'loss') renderLoss(ctx, W, H);
  if (G.overlay === 'help') renderHelp(ctx, W, H);
  else if (G.overlay === 'concede') renderConcede(ctx, W, H);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
