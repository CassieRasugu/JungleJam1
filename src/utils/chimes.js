/**
 * Soft jungle chime sounds using the Web Audio API.
 * No audio files needed — the browser creates the tones itself.
 */

let audioContext = null;

function getAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  // Browsers pause audio until the user interacts — resume if needed
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
  return audioContext;
}

// A few pleasant note frequencies (soft pentatonic feel)
const NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77];

/**
 * Play a jungle chime.
 * @param {number} vineIndex – which vine was touched (picks a note)
 * @param {{ volume?: number }} [options] – volume 0–1 (default soft; brush uses louder)
 */
export function playChime(vineIndex = 0, options = {}) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const freq = NOTES[vineIndex % NOTES.length];
    const volume = Math.min(1, Math.max(0.05, options.volume ?? 0.18));

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();

    // Soft sine + quiet harmonic = fuller "bell" when loud
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    gain2.gain.setValueAtTime(0, now);
    gain2.gain.linearRampToValueAtTime(volume * 0.22, now + 0.02);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.9);
    osc2.start(now);
    osc2.stop(now + 0.6);
  } catch {
    // Ignore if audio is blocked (some browsers)
  }
}
