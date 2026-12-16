// Market sounds, synthesized: a wooden tick for a find that climbs with the
// streak, a soft thud for a wrong click, a lantern chime for a hint, and a
// little dawn arpeggio when a stall clears. No audio files, no network.

let ctx = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const start = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

// A find: two wooden notes, higher the longer the streak runs.
export function findSound(streak) {
  const base = 523 * Math.pow(2, Math.min(streak, 10) / 12);
  tone(base, 0, 0.16, 'triangle', 0.2);
  tone(base * 1.5, 0.07, 0.22, 'triangle', 0.18);
}

export function wrongSound() {
  tone(147, 0, 0.2, 'sine', 0.2);
  tone(110, 0.05, 0.26, 'sine', 0.16);
}

export function hintSound() {
  tone(880, 0, 0.3, 'sine', 0.12);
  tone(1318, 0.12, 0.4, 'sine', 0.1);
}

export function clearSound() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.17));
}

export function clickSound() {
  tone(740, 0, 0.08, 'triangle', 0.1);
}
