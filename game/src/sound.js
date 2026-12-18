// sound.js — efek suara WebAudio sintetis, tanpa file audio dan tanpa network.
// Semua bunyi dibuat dari osilator; diam total bila AudioContext tidak tersedia.
let ctx = null;
let muted = false;

function audio() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type, gain, when = 0) {
  const ac = audio();
  if (!ac) return;
  try {
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch { /* suara tidak pernah boleh mematikan game */ }
}

/** Bunyi flip saat kartu dibagikan / dipilih. */
export function playFlip() { tone(520, 0.08, 'triangle', 0.12); }
/** Denting saat kartu dimainkan. */
export function playCard() { tone(660, 0.1, 'sine', 0.16); tone(880, 0.12, 'sine', 0.12, 0.05); }
/** Debuk saat serangan mendarat. */
export function playHit() { tone(140, 0.18, 'sawtooth', 0.2); tone(90, 0.22, 'square', 0.12, 0.03); }
/** Denting perisai. */
export function playShield() { tone(440, 0.12, 'sine', 0.1); tone(587, 0.14, 'sine', 0.1, 0.06); }
/** Fanfare menang: tiga nada naik. */
export function playWin() { tone(523, 0.16, 'triangle', 0.18); tone(659, 0.16, 'triangle', 0.18, 0.14); tone(784, 0.3, 'triangle', 0.2, 0.28); }
/** Nada turun saat kalah. */
export function playLose() { tone(392, 0.2, 'triangle', 0.16); tone(311, 0.22, 'triangle', 0.16, 0.18); tone(233, 0.4, 'triangle', 0.16, 0.36); }
/** Klik tombol. */
export function playClick() { tone(700, 0.05, 'square', 0.06); }

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }
