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
 * Play a short, soft chime.
 * @param {number} vineIndex – which vine was touched (picks a note)
 */
export function playChime(vineIndex = 0) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const freq = NOTES[vineIndex % NOTES.length];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // Soft sine wave = gentle "bell" feel
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    // Quick fade in, gentle fade out
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.75);
  } catch {
    // Ignore if audio is blocked (some browsers)
  }
}
