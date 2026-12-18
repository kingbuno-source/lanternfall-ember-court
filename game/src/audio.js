// Tiny WebAudio synth: card slaps, chimes, hits and a soft court ambience.
// No audio files — every sound is oscillators and filtered noise.

let ctx = null;
let muted = false;

export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.08, freq = 1200, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

export const sfx = {
  draw()    { noise(0.12, 0.05, 2400); },
  play()    { noise(0.08, 0.09, 900); tone(220, 0.12, 'triangle', 0.08, 140); },
  select()  { tone(660, 0.07, 'sine', 0.05); },
  attack()  { noise(0.16, 0.12, 500); tone(140, 0.18, 'sawtooth', 0.05, -70); },
  hurt()    { tone(180, 0.16, 'square', 0.05, -90); },
  death()   { tone(320, 0.4, 'triangle', 0.09, -240); noise(0.3, 0.05, 700); },
  heal()    { tone(523, 0.18, 'sine', 0.06); tone(784, 0.24, 'sine', 0.06, 0, 0.09); },
  shield()  { tone(392, 0.2, 'triangle', 0.07, 120); },
  zap()     { tone(1200, 0.16, 'sawtooth', 0.05, -900); noise(0.12, 0.07, 3200); },
  turn()    { tone(440, 0.14, 'triangle', 0.06); tone(587, 0.18, 'triangle', 0.06, 0, 0.1); },
  error()   { tone(160, 0.14, 'square', 0.05); },
  win()     { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.09, 0, i * 0.13)); },
  lose()    { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.08, 0, i * 0.16)); },
  coin()    { tone(988, 0.1, 'square', 0.04); tone(1319, 0.22, 'square', 0.04, 0, 0.07); },
};
