// audio.js — tiny WebAudio garden sounds: plucks, pours, pops and coins.
// Created lazily on the first user gesture; `muted` lives in the state.
let ctx = null;

export function ensureAudio(state) {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(state, freq, dur, type, gain, when = 0, slide = 0) {
  if (state.muted || !ensureAudio(state)) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  plant(state) { tone(state, 300, 0.12, "triangle", 0.16, 0, 160); },
  water(state) {
    tone(state, 900, 0.22, "sine", 0.05, 0, -500);
    tone(state, 1250, 0.18, "sine", 0.04, 0.05, -600);
  },
  harvest(state) { tone(state, 520, 0.1, "square", 0.1, 0, 240); tone(state, 780, 0.12, "square", 0.08, 0.06, 120); },
  coin(state) { tone(state, 990, 0.09, "square", 0.09); tone(state, 1320, 0.14, "square", 0.09, 0.07); },
  shoo(state) { tone(state, 700, 0.08, "sawtooth", 0.07, 0, 500); },
  feed(state) { tone(state, 240, 0.16, "sine", 0.2, 0, -60); tone(state, 360, 0.2, "sine", 0.14, 0.12, 40); },
  day(state) { tone(state, 440, 0.3, "sine", 0.08); tone(state, 554, 0.3, "sine", 0.08, 0.12); tone(state, 659, 0.42, "sine", 0.08, 0.24); },
  error(state) { tone(state, 160, 0.14, "square", 0.08, 0, -40); },
  click(state) { tone(state, 620, 0.05, "triangle", 0.08); },
};
