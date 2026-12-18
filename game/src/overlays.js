// Full-screen scenes: title, reward draft, victory, defeat and help.

import { G } from './state.js';
import { byId, OPPONENTS, CARDS } from './cards.js';
import { rr, drawBackdrop, drawCard, drawPortrait, elementIcon, wrapText } from './art.js';
import { panel, button, drawFx } from './render.js';

function hit(x, y, w, h, action, data = {}) { G.hits.push({ x, y, w, h, action, data }); }

const SHOWCASE = ['phoenix', 'comet-drake', 'moon-wolf', 'elder-treant', 'void-serpent'];

export function renderTitle(c, W, H) {
  drawBackdrop(c, W, H, G.time);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  elementIcon(c, 'flame', 640, 92, 30, '#ffb347');
  c.fillStyle = '#ffd76b'; c.font = '800 76px Georgia,serif';
  c.shadowColor = 'rgba(255,150,50,.55)'; c.shadowBlur = 34;
  c.fillText('LANTERNFALL', 640, 168);
  c.shadowBlur = 0;
  c.fillStyle = '#e8dcff'; c.font = 'italic 600 24px Georgia,serif';
  c.fillText('Card Duels of the Ember Court', 640, 216);
  c.fillStyle = '#c9b8ff'; c.font = '16px Georgia,serif';
  c.fillText('Out-duel five lantern-lit rivals. Build your deck as you climb. Guard, drain, blast — and mind your energy.', 640, 248);

  // showcase fan of legendary cards
  SHOWCASE.forEach((id, i) => {
    const x = 640 + (i - 2) * 128 - 59, y = 282 + Math.abs(i - 2) * 14;
    drawCard(c, { def: byId[id], atk: byId[id].atk, curHp: byId[id].hp }, x, y, 118, 165,
      { angle: (i - 2) * 0.055, lift: i === 2 });
  });

  // the ladder preview
  OPPONENTS.forEach((opp, i) => {
    const x = 190 + i * 180, y = 492;
    panel(c, x, y, 164, 104);
    drawPortrait(c, opp.face, x + 82, y + 36, 26, opp.el);
    c.fillStyle = '#f3ead2'; c.font = '700 12.5px Georgia,serif'; c.textAlign = 'center';
    c.fillText(opp.name, x + 82, y + 76, 154);
    c.fillStyle = '#c9b8ff'; c.font = 'italic 10.5px Georgia,serif';
    c.fillText(`Duel ${i + 1} · ♥ ${opp.hp}`, x + 82, y + 92);
  });

  const diffs = ['🌱 Gentle', '🔥 Court', '👑 Sovereign'];
  diffs.forEach((label, i) => {
    const x = 430 + i * 144;
    const active = G.difficulty === i;
    if (active) { c.fillStyle = 'rgba(255,179,71,.22)'; rr(c, x - 4, 610, 136, 48, 11); c.fill(); }
    button(c, x, 614, 128, 40, label, 'difficulty', { data: { level: i }, font: 14, primary: active });
  });
  button(c, 500, 664, 280, 48, '⚔  BEGIN THE DUELS', 'start', { primary: true, font: 19 });
  button(c, 800, 664, 150, 48, '❓ How to play', 'help', { font: 15 });
  c.fillStyle = 'rgba(201,184,255,.85)'; c.font = '12.5px Georgia,serif'; c.textAlign = 'center';
  c.fillText('Mouse or touch · 22 unique cards · 5 duelists · deck-building rewards · works offline', 640, 640 - 34);
  drawFx(c);
}

export function renderReward(c, W, H) {
  drawBackdrop(c, W, H, G.time);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#ffd76b'; c.font = '800 46px Georgia,serif';
  c.shadowColor = 'rgba(255,190,90,.5)'; c.shadowBlur = 24;
  c.fillText('🏆 DUEL WON!', 640, 120);
  c.shadowBlur = 0;
  c.fillStyle = '#e8dcff'; c.font = '600 19px Georgia,serif';
  c.fillText(`${G.opponent.name} bows out. +${G.finalStats?.coins ?? 0} coins · ${G.finalStats?.hpLeft ?? 0} HP remaining · ${G.finalStats?.rounds ?? 0} rounds`, 640, 162);
  c.fillStyle = '#c9b8ff'; c.font = 'italic 16px Georgia,serif';
  c.fillText('Choose one card to add to your deck for the duels ahead:', 640, 196);
  G.rewardChoices.forEach((id, i) => {
    const def = byId[id];
    const x = 640 + (i - 1) * 250 - 95, y = 232;
    const hover = G.mouse.x >= x && G.mouse.x <= x + 190 && G.mouse.y >= y && G.mouse.y <= y + 266;
    if (hover) {
      c.fillStyle = 'rgba(255,215,107,.2)'; rr(c, x - 8, y - 12, 206, 290, 16); c.fill();
    }
    drawCard(c, { def, atk: def.atk, curHp: def.hp }, x, y - (hover ? 8 : 0), 190, 266, { lift: hover, playable: hover });
    hit(x, y, 190, 266, 'reward', { id });
    c.fillStyle = '#ffd76b'; c.font = '800 14px Georgia,serif';
    c.fillText(hover ? '✦ CLICK TO DRAFT ✦' : 'click to draft', x + 95, y + 292);
  });
  panel(c, 390, 552, 500, 118, '📈 YOUR RUN SO FAR');
  c.textAlign = 'left'; c.font = '600 15px Georgia,serif'; c.fillStyle = '#e8dcff';
  const rows = [
    `Duels won: ${G.wins} / 5        Score: ${G.score}        Coins: 🪙 ${G.coins}`,
    `Damage dealt: ${G.stats.dealt}        Damage taken: ${G.stats.taken}`,
    `Cards played: ${G.stats.played}        Creatures felled: ${G.stats.kills}        Deck: ${G.playerDeckIds.length} cards`,
    `Next: ${OPPONENTS[G.ladder + 1]?.name} — ${OPPONENTS[G.ladder + 1]?.title}`,
  ];
  rows.forEach((r, i) => c.fillText(r, 420, 592 + i * 24));
  drawFx(c);
}

function endScene(c, W, H, won) {
  drawBackdrop(c, W, H, G.time);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  if (won) {
    for (let i = 0; i < 5; i++) elementIcon(c, 'flame', 440 + i * 100, 108, 20, '#ffb347');
    c.fillStyle = '#ffd76b'; c.font = '800 58px Georgia,serif';
    c.shadowColor = 'rgba(255,190,90,.6)'; c.shadowBlur = 30;
    c.fillText('👑 CHAMPION OF THE EMBER COURT', 640, 178);
    c.shadowBlur = 0;
    c.fillStyle = '#e8dcff'; c.font = 'italic 600 20px Georgia,serif';
    c.fillText('The Ashen Sovereign kneels. Every lantern in the court burns for you.', 640, 226);
  } else {
    elementIcon(c, 'moon', 640, 104, 30, '#8a7fc0');
    c.fillStyle = '#c9b8ff'; c.font = '800 58px Georgia,serif';
    c.fillText('💀 THE LANTERNS DIM', 640, 176);
    c.fillStyle = '#e8dcff'; c.font = 'italic 600 20px Georgia,serif';
    c.fillText(`${G.opponent.name} wins duel ${G.ladder + 1} with ${G.finalStats?.foeHp ?? 0} HP to spare. “${G.opponent.taunt}”`, 640, 226, 1100);
  }
  // final table snapshot: both heroes + surviving boards
  panel(c, 240, 262, 800, 252, won ? '🏆 FINAL TABLE' : '⚔ WHERE THE DUEL ENDED');
  drawPortrait(c, G.opponent.face, 360, 356, 44, G.opponent.el);
  drawPortrait(c, 'you', 920, 356, 44, 'moon');
  c.fillStyle = '#f3ead2'; c.font = '700 15px Georgia,serif';
  c.fillText(G.opponent.name, 360, 420, 220);
  c.fillText('You, the Challenger', 920, 420, 220);
  c.fillStyle = '#ff9d9d'; c.font = '800 22px Georgia,serif';
  c.fillText(`♥ ${Math.max(0, G.enemy.hp)} / ${G.enemy.maxHp}`, 360, 448);
  c.fillStyle = won ? '#a8ffb0' : '#ff9d9d';
  c.fillText(`♥ ${Math.max(0, G.player.hp)} / ${G.player.maxHp}`, 920, 448);
  c.fillStyle = '#ffd76b'; c.font = '800 30px Georgia,serif';
  c.fillText(won ? '5 — 0' : `${G.wins} — ${G.ladder + 1 - G.wins}`, 640, 340);
  c.fillStyle = '#c9b8ff'; c.font = 'italic 14px Georgia,serif';
  c.fillText('duels won', 640, 370);
  const survivors = G.player.board.filter(Boolean);
  survivors.slice(0, 4).forEach((card, i) => {
    drawCard(c, card, 512 + i * 68, 404, 60, 84, {});
  });
  if (!survivors.length) {
    c.fillStyle = '#9a8fc0'; c.font = 'italic 14px Georgia,serif';
    c.fillText('No friendly creatures survived.', 640, 448);
  }
  panel(c, 340, 532, 600, 92, '📈 RUN STATISTICS');
  c.textAlign = 'left'; c.fillStyle = '#e8dcff'; c.font = '600 15px Georgia,serif';
  c.fillText(`Score ${G.score}   ·   Coins 🪙 ${G.coins}   ·   Damage dealt ${G.stats.dealt}   ·   Taken ${G.stats.taken}`, 380, 572);
  c.fillText(`Cards played ${G.stats.played}   ·   Creatures felled ${G.stats.kills}   ·   Final deck ${G.playerDeckIds.length} cards`, 380, 600);
  button(c, 440, 644, 190, 50, '↻ Play again', 'start', { primary: true, font: 17 });
  button(c, 650, 644, 190, 50, '🏮 Title screen', 'title', { font: 16 });
  drawFx(c);
}

export const renderChampion = (c, W, H) => endScene(c, W, H, true);
export const renderLoss = (c, W, H) => endScene(c, W, H, false);

export function renderHelp(c, W, H) {
  c.fillStyle = 'rgba(8,5,20,.78)'; c.fillRect(0, 0, W, H);
  panel(c, 290, 66, 700, 588, '❓ HOW TO PLAY LANTERNFALL');
  const lines = [
    ['The goal', 'Reduce each duelist’s ♥ to zero before they do the same to you. Win all 5 duels to take the Ember Court crown.'],
    ['Your turn', 'Energy refills and grows each round (3 → 10). Click a glowing card in your hand, then click an empty slot to summon it. Spells that need a target ask you to click a creature or hero.'],
    ['Attacking', 'Creatures wake the turn after they are played (Swift ones attack at once). Click a ⚔ READY creature, then click an enemy creature or the enemy hero. Both creatures deal their ATK to each other.'],
    ['Guard', '🛡 Guard creatures must be attacked before anything behind them.'],
    ['Abilities', 'Drain heals your hero for the damage dealt. Blast hits every enemy creature. Ward grants shield, which absorbs damage before ♥. Mend heals, Draw refills your hand.'],
    ['The court plays open', 'You can see the duelist’s hand — plan around their big cards. Out of deck? Fatigue bites harder every draw.'],
    ['Between duels', 'Draft 1 of 3 reward cards into your deck. Later duelists are tougher, so draft finishers like Ash Phoenix and Void Serpent.'],
    ['Keys', 'Space / E = end turn · Esc = cancel selection · H = help · M = mute.'],
  ];
  let y = 122;
  c.textBaseline = 'middle';
  for (const [head, body] of lines) {
    c.textAlign = 'left'; c.fillStyle = '#ffd76b'; c.font = '800 16px Georgia,serif';
    c.fillText(head, 326, y);
    c.fillStyle = '#e8dcff'; c.font = '14.5px Georgia,serif';
    y = wrapText(c, body, 326 + 350, y + 22, 628, 19) + 30;
    // wrapText centres; redraw left-aligned by shifting is handled by cx param above
  }
  button(c, 540, 592, 200, 46, '✓ Got it', 'closeOverlay', { primary: true, font: 16 });
}

export function renderConcede(c, W, H) {
  c.fillStyle = 'rgba(8,5,20,.78)'; c.fillRect(0, 0, W, H);
  panel(c, 420, 250, 440, 210, '🏳 CONCEDE THIS DUEL?');
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#e8dcff'; c.font = '600 17px Georgia,serif';
  c.fillText('The lanterns will dim on this run.', 640, 322);
  c.fillStyle = '#c9b8ff'; c.font = 'italic 14px Georgia,serif';
  c.fillText('Your score and coins so far are kept on the results screen.', 640, 350);
  button(c, 470, 386, 160, 48, '🏳 Concede', 'concedeYes', { primary: true, font: 16 });
  button(c, 650, 386, 160, 48, '⚔ Fight on', 'closeOverlay', { font: 16 });
}

export { CARDS };
