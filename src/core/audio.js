/* Sound effects, made in the browser with the Web Audio API: no audio files to download.
   Quiet by default, and off with one switch in the settings (many players are in a classroom). */
import { game } from './state.js';

let ctx = null, master = null;
function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  master.gain.value = 0.22 * (game.settings.volume ?? 0.5);
  return ctx;
}

function tone(freq, dur, { type = 'sine', at = 0, vol = 1, slide = 0, attack = 0.008 } = {}) {
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + at;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

function noise(dur, { at = 0, vol = 0.3, freq = 1800 } = {}) {
  const c = ac(); if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
  const g = c.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master);
  src.start(c.currentTime + at);
}

const SOUNDS = {
  click() { tone(660, 0.06, { type: 'triangle', vol: 0.5 }); },
  open() { tone(520, 0.09, { type: 'triangle', vol: 0.45 }); tone(780, 0.12, { type: 'triangle', at: 0.05, vol: 0.4 }); },
  close() { tone(600, 0.08, { type: 'triangle', vol: 0.35, slide: 0.7 }); },
  talk() { tone(380 + Math.random() * 80, 0.035, { type: 'square', vol: 0.08 }); },
  step() { noise(0.035, { vol: 0.05, freq: 900 }); },
  right() { tone(660, 0.12, { type: 'triangle', vol: 0.6 }); tone(990, 0.22, { type: 'triangle', at: 0.09, vol: 0.55 }); },
  wrong() { tone(220, 0.18, { type: 'sine', vol: 0.5, slide: 0.8 }); },
  bp() { [0, 0.07, 0.14].forEach((at, i) => tone([784, 988, 1175][i], 0.16, { type: 'triangle', at, vol: 0.45 })); },
  level() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.28, { type: 'triangle', at: i * 0.09, vol: 0.5 })); },
  door() { noise(0.12, { vol: 0.12, freq: 500 }); tone(140, 0.12, { vol: 0.25, slide: 0.7 }); },
  bike() { tone(1568, 0.09, { type: 'sine', vol: 0.35 }); tone(1568, 0.12, { type: 'sine', at: 0.13, vol: 0.3 }); },
  career() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.35, { type: 'sine', at: i * 0.11, vol: 0.4 })); }
};

export function sfx(name) {
  if (!game.settings.sound) return;
  try { const f = SOUNDS[name]; if (f) f(); } catch (e) { /* audio is optional */ }
}
