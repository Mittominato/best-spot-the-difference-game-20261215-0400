// Lantern Twins — synthesized sound, no audio files.
//
// Every effect is a few oscillators through one shared gain node: a
// bright two-note chime for a find (rising with the streak), a low
// buzz for a mistake, a soft harp sweep for a hint, and a little
// fanfare for finishing a picture. The context is created lazily on
// the first user gesture, as browsers require.

let ctx = null;
let master = null;
let enabled = true;

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function setSoundEnabled(on) {
  enabled = on;
  if (on) ensureContext();
}
export function soundEnabled() { return enabled; }

/** One shaped note: frequency, start offset, length, timbre, volume. */
function note(freq, at, dur, type = 'sine', vol = 0.32, slideTo = null) {
  if (!enabled || !ensureContext()) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

/** A find: two rising notes, higher the longer the streak. */
export function playFind(streak) {
  const step = Math.min(streak, PENTATONIC.length - 2);
  note(PENTATONIC[step], 0, 0.22, 'triangle', 0.34);
  note(PENTATONIC[step + 1], 0.09, 0.34, 'triangle', 0.34);
  note(PENTATONIC[step + 1] * 2, 0.09, 0.2, 'sine', 0.1);
}

/** A mistake: a short, apologetic low buzz. */
export function playMistake() {
  note(196, 0, 0.24, 'square', 0.13, 147);
  note(98, 0, 0.24, 'triangle', 0.2, 73.5);
}

/** A hint: a sparkly upward sweep. */
export function playHint() {
  for (let i = 0; i < 5; i++) {
    note(PENTATONIC[i + 2], i * 0.055, 0.3, 'sine', 0.18);
  }
}

/** Clicking an already-found difference: a dull tick. */
export function playAlready() {
  note(392, 0, 0.1, 'triangle', 0.16);
}

/** Level complete: a small fanfare with a held final chord. */
export function playWin() {
  const tune = [523.25, 659.25, 783.99, 1046.5];
  tune.forEach((f, i) => note(f, i * 0.13, 0.42, 'triangle', 0.32));
  note(1318.51, 0.55, 0.8, 'triangle', 0.3);
  note(1046.5, 0.55, 0.8, 'sine', 0.22);
  note(783.99, 0.55, 0.8, 'sine', 0.18);
}

/** Out of hearts: a descending sigh. */
export function playLose() {
  note(392, 0, 0.34, 'triangle', 0.26, 370);
  note(329.63, 0.22, 0.34, 'triangle', 0.26, 311);
  note(261.63, 0.44, 0.62, 'triangle', 0.28, 246.9);
}

/** UI buttons and level changes. */
export function playClick() {
  note(740, 0, 0.07, 'triangle', 0.14);
}

/**
 * A gentle background pluck loop is intentionally absent: spot-the-
 * difference is a staring game, and silence keeps the chimes legible.
 * This unlock helper is called from the first pointer/key event so
 * later effects are never swallowed by autoplay policy.
 */
export function unlockAudio() {
  if (enabled) ensureContext();
}
