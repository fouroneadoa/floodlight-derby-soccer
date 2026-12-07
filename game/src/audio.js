// audio.js — one job: sound from nothing but the Web Audio oscillator. No files.
export function createAudio() {
  let ctx = null;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain, when) {
    const ac = ensure(); if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.08, ac.currentTime + (when || 0));
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + (when || 0) + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(ac.currentTime + (when || 0)); o.stop(ac.currentTime + (when || 0) + dur + 0.02);
  }
  return {
    unlock() { ensure(); },
    kick() { tone(190, 0.09, 'triangle', 0.12); },
    pass() { tone(520, 0.07, 'sine', 0.06); },
    whistle(long) {
      tone(2350, long ? 0.9 : 0.28, 'square', 0.05);
      tone(2350, long ? 0.9 : 0.28, 'square', 0.05, long ? 1.0 : 0.35);
    },
    goalCheer() {
      tone(392, 0.5, 'sawtooth', 0.05); tone(523, 0.5, 'sawtooth', 0.05, 0.08);
      tone(659, 0.7, 'sawtooth', 0.05, 0.16); tone(784, 0.9, 'sine', 0.07, 0.24);
    },
  };
}
