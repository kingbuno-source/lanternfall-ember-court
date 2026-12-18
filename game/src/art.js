// Procedural art for Lanternfall: the court table, illustrated cards,
// duelist portraits and element iconography. All canvas paths, no images.

import { ELEMENTS, RARITY_COLORS } from './cards.js';

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function drawBackdrop(c, W, H, t) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241743'); g.addColorStop(0.55, '#1a1136'); g.addColorStop(1, '#100a24');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // arched court windows with a night sky
  for (let i = 0; i < 5; i++) {
    const x = 90 + i * 255, y = 26, w = 150, h = 210;
    c.save();
    c.beginPath();
    c.moveTo(x, y + h); c.lineTo(x, y + 60); c.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 60);
    c.lineTo(x + w, y + h); c.closePath(); c.clip();
    const sky = c.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, '#2c2560'); sky.addColorStop(1, '#4a2c6e');
    c.fillStyle = sky; c.fillRect(x, y - 40, w, h + 40);
    const rnd = seeded(700 + i * 131);
    c.fillStyle = 'rgba(255,240,200,.9)';
    for (let s = 0; s < 26; s++) {
      const sx = x + rnd() * w, sy = y + rnd() * h * 0.8, r = rnd() * 1.7 + 0.5;
      c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.001 + s));
      c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
    c.fillStyle = '#f6e7b8';
    c.beginPath(); c.arc(x + w * 0.72, y + 52, 17, 0, 7); c.fill();
    c.fillStyle = '#3a2a66';
    c.beginPath(); c.arc(x + w * 0.72 + 9, y + 46, 15, 0, 7); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(255,196,107,.35)'; c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x, y + h); c.lineTo(x, y + 60); c.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 60);
    c.lineTo(x + w, y + h); c.stroke();
    c.strokeStyle = 'rgba(255,196,107,.16)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x + w / 2, y + 6); c.lineTo(x + w / 2, y + h); c.stroke();
  }
  // hanging lanterns
  for (let i = 0; i < 7; i++) {
    const x = 70 + i * 190, sway = Math.sin(t * 0.0009 + i * 1.7) * 5;
    const y = 66 + (i % 2) * 26;
    c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x + sway, y); c.stroke();
    const glow = c.createRadialGradient(x + sway, y + 16, 2, x + sway, y + 16, 58);
    glow.addColorStop(0, 'rgba(255,190,90,.55)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = glow; c.beginPath(); c.arc(x + sway, y + 16, 58, 0, 7); c.fill();
    c.fillStyle = '#3a2410'; rr(c, x + sway - 11, y, 22, 30, 6); c.fill();
    c.fillStyle = '#ffbe5a'; rr(c, x + sway - 7, y + 5, 14, 20, 4); c.fill();
    c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(x + sway, y + 15, 4.5, 0, 7); c.fill();
  }
  // the great table: wood rim, violet felt
  const tg = c.createLinearGradient(0, 120, 0, H);
  tg.addColorStop(0, '#5a3a20'); tg.addColorStop(1, '#38220f');
  c.fillStyle = tg; rr(c, 8, 108, W - 16, H - 116, 26); c.fill();
  c.strokeStyle = 'rgba(255,196,107,.4)'; c.lineWidth = 2; rr(c, 8, 108, W - 16, H - 116, 26); c.stroke();
  const felt = c.createRadialGradient(W / 2, H / 2 + 40, 120, W / 2, H / 2 + 40, 720);
  felt.addColorStop(0, '#3d2a6e'); felt.addColorStop(0.7, '#2e1f56'); felt.addColorStop(1, '#221544');
  c.fillStyle = felt; rr(c, 22, 122, W - 44, H - 144, 20); c.fill();
  // felt filigree rings
  c.strokeStyle = 'rgba(255,196,107,.13)'; c.lineWidth = 2;
  for (const r of [150, 235, 320]) {
    c.beginPath(); c.ellipse(W / 2, 415, r * 1.55, r * 0.62, 0, 0, 7); c.stroke();
  }
  // drifting embers
  const rnd = seeded(42);
  for (let i = 0; i < 40; i++) {
    const ex = (rnd() * W + Math.sin(t * 0.0004 + i) * 18 + W) % W;
    const ey = H - ((rnd() * H + t * 0.018 * (0.5 + rnd())) % H);
    c.globalAlpha = 0.25 + 0.5 * rnd();
    c.fillStyle = i % 3 ? '#ffb347' : '#ffe2a8';
    c.beginPath(); c.arc(ex, ey, 1.4 + rnd() * 1.8, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}

export function elementIcon(c, icon, x, y, s, color) {
  c.save(); c.translate(x, y); c.fillStyle = color; c.strokeStyle = color;
  if (icon === 'flame') {
    c.beginPath();
    c.moveTo(0, -s); c.quadraticCurveTo(s * 0.85, -s * 0.1, s * 0.55, s * 0.55);
    c.quadraticCurveTo(s * 0.3, s, 0, s); c.quadraticCurveTo(-s * 0.3, s, -s * 0.55, s * 0.55);
    c.quadraticCurveTo(-s * 0.85, -s * 0.1, 0, -s); c.fill();
  } else if (icon === 'wave') {
    c.lineWidth = s * 0.34; c.lineCap = 'round';
    for (const dy of [-0.45, 0.35]) {
      c.beginPath();
      c.moveTo(-s, dy * s);
      c.quadraticCurveTo(-s * 0.5, dy * s - s * 0.7, 0, dy * s);
      c.quadraticCurveTo(s * 0.5, dy * s + s * 0.7, s, dy * s);
      c.stroke();
    }
  } else if (icon === 'leaf') {
    c.beginPath();
    c.moveTo(-s * 0.7, s * 0.8);
    c.quadraticCurveTo(-s * 0.8, -s * 0.6, s * 0.8, -s * 0.9);
    c.quadraticCurveTo(s * 0.8, s * 0.7, -s * 0.7, s * 0.8); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = s * 0.14;
    c.beginPath(); c.moveTo(-s * 0.6, s * 0.7); c.quadraticCurveTo(0, 0, s * 0.65, -s * 0.75); c.stroke();
  } else if (icon === 'star') {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.45 : s;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill();
  } else { // moon
    c.beginPath(); c.arc(0, 0, s * 0.9, 0, 7); c.fill();
    c.globalCompositeOperation = 'destination-out';
    c.beginPath(); c.arc(s * 0.45, -s * 0.3, s * 0.75, 0, 7); c.fill();
    c.globalCompositeOperation = 'source-over';
  }
  c.restore();
}

// Stylised creature silhouettes, drawn inside the card's art window.
function creatureArt(c, shape, x, y, w, h, el) {
  const cx = x + w / 2, cy = y + h / 2, u = Math.min(w, h) / 100;
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, el.deep); sky.addColorStop(1, '#14102a');
  c.fillStyle = sky; c.fillRect(x, y, w, h);
  const rnd = seeded(shape.length * 977 + shape.charCodeAt(0) * 31);
  c.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 16; i++) { c.globalAlpha = 0.25 + rnd() * 0.6; c.fillRect(x + rnd() * w, y + rnd() * h * 0.7, 2, 2); }
  c.globalAlpha = 1;
  const halo = c.createRadialGradient(cx, cy, 4, cx, cy, w * 0.55);
  halo.addColorStop(0, el.glow + '66'); halo.addColorStop(1, el.glow + '00');
  c.fillStyle = halo; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(0,0,0,.35)';
  c.beginPath(); c.ellipse(cx, y + h - 7 * u, w * 0.34, 6 * u, 0, 0, 7); c.fill();

  const body = '#1d1533', rim = el.main;
  c.lineJoin = 'round';
  const poly = (pts, fill = body) => {
    c.fillStyle = fill; c.beginPath();
    pts.forEach(([px, py], i) => i ? c.lineTo(cx + px * u, cy + py * u) : c.moveTo(cx + px * u, cy + py * u));
    c.closePath(); c.fill();
    c.strokeStyle = rim; c.lineWidth = 2.2 * u; c.globalAlpha = 0.85; c.stroke(); c.globalAlpha = 1;
  };
  const blob = (px, py, rx, ry, fill = body) => {
    c.fillStyle = fill; c.beginPath(); c.ellipse(cx + px * u, cy + py * u, rx * u, ry * u, 0, 0, 7); c.fill();
    c.strokeStyle = rim; c.lineWidth = 2.2 * u; c.globalAlpha = 0.85; c.stroke(); c.globalAlpha = 1;
  };
  const eyes = (dx, dy, gap = 11, r = 3.4) => {
    c.fillStyle = '#ffe9a8';
    for (const s of [-1, 1]) { c.beginPath(); c.arc(cx + (dx + s * gap) * u, cy + dy * u, r * u, 0, 7); c.fill(); }
  };
  const wing = (s, lift = 0) => poly([[s * 8, -6], [s * 46, -34 - lift], [s * 40, -2], [s * 48, 8], [s * 14, 14]]);

  switch (shape) {
    case 'imp': poly([[-14, 34], [-18, -6], [-30, -34], [-8, -20], [0, -38], [8, -20], [30, -34], [18, -6], [14, 34]]); eyes(0, -8); break;
    case 'moth': wing(-1, 8); wing(1, 8); blob(0, 4, 11, 30); eyes(0, -18, 6, 3);
      c.strokeStyle = rim; c.lineWidth = 2 * u;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 4 * u, cy - 26 * u); c.quadraticCurveTo(cx + s * 20 * u, cy - 44 * u, cx + s * 26 * u, cy - 38 * u); c.stroke(); } break;
    case 'sprite': blob(0, 2, 17, 26); wing(-1, 16); wing(1, 16); eyes(0, -10, 7); break;
    case 'turtle': blob(0, 12, 38, 24); blob(36, 2, 11, 10); eyes(38, -1, 5, 2.6);
      c.strokeStyle = rim; c.lineWidth = 2 * u;
      for (const dx of [-20, 0, 20]) { c.beginPath(); c.arc(cx + dx * u, cy + 12 * u, 11 * u, 0, 7); c.stroke(); } break;
    case 'fox': poly([[-26, 34], [-20, -8], [-26, -36], [-6, -22], [6, -22], [26, -36], [20, -8], [26, 34], [8, 22], [-8, 22]]);
      poly([[26, 34], [46, 18], [40, 38]], rim); eyes(0, -8); break;
    case 'herald': poly([[-16, 36], [-12, -16], [0, -34], [12, -16], [16, 36], [0, 26]]); eyes(0, -14, 6);
      c.strokeStyle = rim; c.lineWidth = 3 * u; c.beginPath(); c.moveTo(cx + 24 * u, cy + 36 * u); c.lineTo(cx + 24 * u, cy - 30 * u); c.stroke();
      poly([[24, -30], [44, -22], [24, -12]], rim); break;
    case 'dryad': poly([[-10, 38], [-6, -4], [-30, -26], [-24, -30], [-6, -14], [0, -40], [6, -14], [24, -30], [30, -26], [6, -4], [10, 38]]); eyes(0, -12, 6); break;
    case 'owl': blob(0, 4, 26, 32); poly([[-24, -18], [-30, -38], [-10, -28]]); poly([[24, -18], [30, -38], [10, -28]]);
      c.fillStyle = '#fff3c4';
      for (const s of [-1, 1]) { c.beginPath(); c.arc(cx + s * 11 * u, cy - 10 * u, 8 * u, 0, 7); c.fill(); }
      c.fillStyle = '#1d1533';
      for (const s of [-1, 1]) { c.beginPath(); c.arc(cx + s * 11 * u, cy - 10 * u, 3.6 * u, 0, 7); c.fill(); }
      poly([[-5, 2], [5, 2], [0, 10]], rim); break;
    case 'golem': poly([[-30, 38], [-34, -12], [-18, -30], [18, -30], [34, -12], [30, 38], [10, 26], [-10, 26]]);
      c.strokeStyle = el.glow; c.lineWidth = 2.4 * u;
      c.beginPath(); c.moveTo(cx - 20 * u, cy + 6 * u); c.lineTo(cx - 4 * u, cy + 16 * u); c.lineTo(cx + 12 * u, cy + 2 * u); c.stroke(); eyes(0, -14, 9, 3); break;
    case 'wolf': poly([[-30, 36], [-24, -4], [-28, -34], [-8, -20], [8, -20], [28, -34], [24, -4], [30, 36], [10, 24], [-10, 24]]);
      poly([[-8, 8], [8, 8], [0, 26]]); eyes(0, -8, 10); break;
    case 'knight': poly([[-22, 38], [-24, -10], [-12, -34], [12, -34], [24, -10], [22, 38]]);
      c.fillStyle = rim; c.fillRect(cx - 13 * u, cy - 20 * u, 26 * u, 5 * u);
      poly([[26, -6], [44, 2], [40, 30], [26, 36]], rim); eyes(0, -17, 7, 2.6); break;
    case 'drake': wing(-1, 14); wing(1, 14); blob(0, 8, 17, 28);
      poly([[-10, -16], [-4, -40], [4, -22], [12, -40], [14, -14]]); eyes(0, -12, 6); break;
    case 'treant': poly([[-14, 40], [-10, 0], [-38, -24], [-30, -30], [-10, -14], [-16, -42], [0, -26], [16, -42], [10, -14], [30, -30], [38, -24], [10, 0], [14, 40]]);
      eyes(0, -4, 7); break;
    case 'phoenix': wing(-1, 22); wing(1, 22); blob(0, 6, 15, 26);
      poly([[-6, -14], [0, -44], [6, -14], [14, -34], [16, -8]]); eyes(0, -10, 6);
      poly([[-10, 26], [0, 46], [10, 26], [4, 30], [-4, 30]], rim); break;
    case 'serpent': c.strokeStyle = body; c.lineWidth = 17 * u; c.lineCap = 'round';
      c.beginPath(); c.moveTo(cx - 34 * u, cy + 34 * u);
      c.bezierCurveTo(cx + 30 * u, cy + 30 * u, cx - 30 * u, cy - 2 * u, cx + 8 * u, cy - 26 * u); c.stroke();
      c.strokeStyle = rim; c.lineWidth = 2 * u;
      c.beginPath(); c.moveTo(cx - 34 * u, cy + 26 * u);
      c.bezierCurveTo(cx + 30 * u, cy + 22 * u, cx - 30 * u, cy - 10 * u, cx + 8 * u, cy - 34 * u); c.stroke();
      blob(14, -30, 13, 10); eyes(16, -32, 5, 2.6); break;
    default: { // spell sigils
      c.strokeStyle = el.glow; c.lineWidth = 3 * u;
      c.beginPath(); c.arc(cx, cy, 30 * u, 0, 7); c.stroke();
      c.globalAlpha = 0.55; c.beginPath(); c.arc(cx, cy, 38 * u, 0, 7); c.stroke(); c.globalAlpha = 1;
      elementIcon(c, el.icon, cx, cy, 20 * u, el.glow);
    }
  }
}

export function drawCard(c, inst, x, y, w, h, opts = {}) {
  const def = inst.def || inst;
  const el = ELEMENTS[def.el];
  c.save();
  if (opts.angle) { c.translate(x + w / 2, y + h / 2); c.rotate(opts.angle); c.translate(-w / 2, -h / 2); x = 0; y = 0; }
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = opts.lift ? 22 : 10; c.shadowOffsetY = opts.lift ? 10 : 4;
  const frame = c.createLinearGradient(0, y, 0, y + h);
  frame.addColorStop(0, '#3a2a5e'); frame.addColorStop(1, '#211740');
  c.fillStyle = frame; rr(c, x, y, w, h, w * 0.07); c.fill();
  c.shadowBlur = 0; c.shadowOffsetY = 0;
  c.strokeStyle = opts.selected ? '#ffd76b' : opts.playable ? el.glow : 'rgba(255,196,107,.45)';
  c.lineWidth = opts.selected ? 3.5 : 2;
  rr(c, x, y, w, h, w * 0.07); c.stroke();

  if (opts.faceDown) {
    const bg = c.createRadialGradient(x + w / 2, y + h / 2, 6, x + w / 2, y + h / 2, w);
    bg.addColorStop(0, '#4a2f7e'); bg.addColorStop(1, '#241743');
    c.fillStyle = bg; rr(c, x + 5, y + 5, w - 10, h - 10, w * 0.05); c.fill();
    c.strokeStyle = 'rgba(255,196,107,.6)'; c.lineWidth = 1.6;
    rr(c, x + 10, y + 10, w - 20, h - 20, w * 0.04); c.stroke();
    elementIcon(c, 'moon', x + w / 2, y + h / 2 - h * 0.08, w * 0.2, '#ffbe5a');
    c.fillStyle = '#ffbe5a'; c.font = `700 ${w * 0.11}px Georgia,serif`;
    c.textAlign = 'center'; c.fillText('LANTERNFALL', x + w / 2, y + h * 0.72);
    c.restore(); return;
  }

  const pad = w * 0.055;
  // name banner
  const banner = c.createLinearGradient(x, y, x + w, y);
  banner.addColorStop(0, el.deep); banner.addColorStop(1, el.main);
  c.fillStyle = banner; rr(c, x + pad, y + pad, w - pad * 2, h * 0.115, 5); c.fill();
  c.fillStyle = '#fff8ea'; c.textAlign = 'left'; c.textBaseline = 'middle';
  let nameSize = Math.max(9, w * 0.093);
  c.font = `700 ${nameSize}px Georgia,serif`;
  while (c.measureText(def.name).width > w * 0.66 && nameSize > 7) {
    nameSize -= 0.5;
    c.font = `700 ${nameSize}px Georgia,serif`;
  }
  c.fillText(def.name, x + pad + w * 0.16, y + pad + h * 0.06);
  // cost gem
  c.fillStyle = '#2b6cb0'; c.beginPath(); c.arc(x + pad + w * 0.075, y + pad + h * 0.058, w * 0.082, 0, 7); c.fill();
  c.strokeStyle = '#bfe3ff'; c.lineWidth = 1.6; c.stroke();
  c.fillStyle = '#fff'; c.font = `800 ${w * 0.11}px Georgia,serif`; c.textAlign = 'center';
  c.fillText(String(def.cost), x + pad + w * 0.075, y + pad + h * 0.062);
  // art window
  const ax = x + pad, ay = y + h * 0.155, aw = w - pad * 2, ah = h * 0.42;
  c.save(); rr(c, ax, ay, aw, ah, 5); c.clip();
  creatureArt(c, def.shape, ax, ay, aw, ah, el);
  c.restore();
  c.strokeStyle = 'rgba(255,196,107,.5)'; c.lineWidth = 1.4; rr(c, ax, ay, aw, ah, 5); c.stroke();
  // rarity gem + type line
  c.fillStyle = RARITY_COLORS[def.rarity];
  c.save(); c.translate(x + w / 2, ay + ah + h * 0.028); c.rotate(Math.PI / 4);
  c.fillRect(-w * 0.028, -w * 0.028, w * 0.056, w * 0.056); c.restore();
  c.fillStyle = '#d9c9ff'; c.font = `italic 600 ${Math.max(8, w * 0.072)}px Georgia,serif`; c.textAlign = 'center';
  const typeLine = def.type === 'creature'
    ? `${el.label} creature${def.ability === 'guard' ? ' · Guard' : def.ability === 'swift' ? ' · Swift' : def.ability === 'drain' ? ' · Drain' : ''}`
    : `${el.label} spell`;
  c.fillText(typeLine, x + w / 2, ay + ah + h * 0.085);
  // rules text
  c.fillStyle = '#f3ead2'; c.font = `${Math.max(8, w * 0.076)}px Georgia,serif`;
  wrapText(c, def.text, x + w / 2, ay + ah + h * 0.155, w - pad * 2.6, h * 0.082);
  // attack / health badges
  if (def.type === 'creature') {
    const atk = inst.atk ?? def.atk, hp = inst.curHp ?? def.hp;
    badge(c, x + w * 0.13, y + h * 0.925, w * 0.105, '#c0392b', String(atk));
    badge(c, x + w * 0.87, y + h * 0.925, w * 0.105, hp < def.hp ? '#b7791f' : '#27713c', String(hp));
    c.fillStyle = 'rgba(255,248,234,.75)'; c.font = `700 ${w * 0.055}px Georgia,serif`;
    c.fillText('ATK', x + w * 0.13, y + h * 0.845);
    c.fillText('HP', x + w * 0.87, y + h * 0.845);
  } else {
    elementIcon(c, el.icon, x + w / 2, y + h * 0.92, w * 0.075, el.glow);
  }
  if (opts.dim) { c.fillStyle = 'rgba(10,6,24,.45)'; rr(c, x, y, w, h, w * 0.07); c.fill(); }
  c.restore();
}

function badge(c, x, y, r, color, text) {
  c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = '#ffe9a8'; c.lineWidth = 1.8; c.stroke();
  c.fillStyle = '#fff'; c.font = `800 ${r * 1.15}px Georgia,serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y + 1);
}

export function wrapText(c, text, cx, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (c.measureText(test).width > maxW && line) {
      c.fillText(line, cx, yy); line = word; yy += lineH;
    } else line = test;
  }
  if (line) c.fillText(line, cx, yy);
  return yy;
}

export function drawPortrait(c, face, x, y, r, elKey) {
  const el = ELEMENTS[elKey] || ELEMENTS.moon;
  c.save();
  const g = c.createRadialGradient(x, y - r * 0.3, r * 0.2, x, y, r);
  g.addColorStop(0, el.deep); g.addColorStop(1, '#17102e');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.clip();
  // shoulders / robe
  c.fillStyle = '#241743';
  c.beginPath(); c.ellipse(x, y + r * 1.05, r * 0.85, r * 0.75, 0, 0, 7); c.fill();
  c.strokeStyle = el.main; c.lineWidth = r * 0.06;
  c.beginPath(); c.moveTo(x - r * 0.3, y + r * 0.45); c.lineTo(x, y + r * 0.95); c.lineTo(x + r * 0.3, y + r * 0.45); c.stroke();
  // head
  const skin = { pip:'#f2c79b', marisol:'#c68642', bram:'#e8b88a', vesper:'#d9c2e8', sovereign:'#8a8f9e', you:'#f2c79b' }[face] || '#f2c79b';
  c.fillStyle = skin; c.beginPath(); c.ellipse(x, y - r * 0.08, r * 0.42, r * 0.5, 0, 0, 7); c.fill();
  // hair / headgear per duelist
  c.fillStyle = { pip:'#5a3a20', marisol:'#123a4e', bram:'#cfcfcf', vesper:'#2c1a56', sovereign:'#1a1a22', you:'#2e1f56' }[face] || '#2e1f56';
  if (face === 'sovereign') { // horned crown
    c.beginPath();
    c.moveTo(x - r * 0.5, y - r * 0.42); c.lineTo(x - r * 0.72, y - r * 0.95); c.lineTo(x - r * 0.28, y - r * 0.6);
    c.lineTo(x, y - r * 0.88); c.lineTo(x + r * 0.28, y - r * 0.6); c.lineTo(x + r * 0.72, y - r * 0.95);
    c.lineTo(x + r * 0.5, y - r * 0.42); c.closePath(); c.fill();
    c.fillStyle = '#ff7a3c'; c.beginPath(); c.arc(x, y - r * 0.55, r * 0.1, 0, 7); c.fill();
  } else if (face === 'vesper') { // tall star hat
    c.beginPath(); c.moveTo(x - r * 0.52, y - r * 0.38); c.quadraticCurveTo(x + r * 0.1, y - r * 1.25, x + r * 0.55, y - r * 0.95);
    c.quadraticCurveTo(x + r * 0.3, y - r * 0.55, x + r * 0.52, y - r * 0.38); c.closePath(); c.fill();
    elementIcon(c, 'star', x + r * 0.12, y - r * 0.72, r * 0.13, '#ecd9ff');
  } else if (face === 'bram') { // leafy beard
    c.beginPath(); c.ellipse(x, y + r * 0.28, r * 0.4, r * 0.42, 0, 0, Math.PI); c.fill();
    elementIcon(c, 'leaf', x - r * 0.34, y - r * 0.42, r * 0.16, '#7ac74f');
    elementIcon(c, 'leaf', x + r * 0.3, y - r * 0.48, r * 0.13, '#a8e063');
  } else if (face === 'marisol') { // wave hair
    c.beginPath(); c.ellipse(x, y - r * 0.34, r * 0.48, r * 0.34, 0, Math.PI, 0); c.fill();
    c.beginPath(); c.ellipse(x - r * 0.46, y + r * 0.1, r * 0.16, r * 0.5, 0.15, 0, 7); c.fill();
    c.beginPath(); c.ellipse(x + r * 0.46, y + r * 0.1, r * 0.16, r * 0.5, -0.15, 0, 7); c.fill();
    elementIcon(c, 'wave', x, y - r * 0.52, r * 0.14, '#a8ecff');
  } else { // pip / you: lantern cap
    c.beginPath(); c.ellipse(x, y - r * 0.4, r * 0.5, r * 0.3, 0, Math.PI, 0); c.fill();
    c.fillRect(x - r * 0.52, y - r * 0.44, r * 1.04, r * 0.1);
    elementIcon(c, 'flame', x, y - r * 0.58, r * 0.13, '#ffc46b');
  }
  // eyes + smile
  c.fillStyle = '#241743';
  for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 0.16, y - r * 0.1, r * 0.045, 0, 7); c.fill(); }
  c.strokeStyle = '#7a4a2a'; c.lineWidth = r * 0.04; c.lineCap = 'round';
  c.beginPath(); c.arc(x, y + r * 0.08, r * 0.16, 0.25, Math.PI - 0.25); c.stroke();
  c.restore();
  c.strokeStyle = '#ffbe5a'; c.lineWidth = 3;
  c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
}
