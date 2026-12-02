// Shared helpers for the Jungle Jam games: stars, best scores and sound.
// Everything is saved in the browser (localStorage), so no backend is needed.
import { useSyncExternalStore } from 'react';
import {
  awardAchievementPoints,
  getActiveAchievements,
  subscribeAchievements,
} from './achievements';
import { getChildProfile, subscribeChildStore } from './childProfile';

// If your Menu page lives at a different address, change this one line.
export const MENU_PATH = '/menu';

const STARS_KEY = 'jj_stars';
const MUTE_KEY = 'jj_muted';
const listeners = new Set();

function readNumber(key) {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

function writeValue(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Storage can be blocked (private mode). The game still works without it.
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  const unsubAchievements = subscribeAchievements(listener);
  const unsubChild = subscribeChildStore(listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
    unsubAchievements();
    unsubChild();
  };
}

/* ---------- Stars (achievement points — per signed-in child) ---------- */

export function getStars() {
  const profile = getChildProfile();
  if (profile?.id) {
    return getActiveAchievements().totalPoints;
  }
  return readNumber(STARS_KEY);
}

export function addStars(amount) {
  if (!(amount > 0)) return;

  const profile = getChildProfile();
  if (profile?.id) {
    awardAchievementPoints(amount, profile.id);
  } else {
    // Guest play: keep the legacy counter until an explorer signs in.
    writeValue(STARS_KEY, readNumber(STARS_KEY) + amount);
  }
  emit();
}

export function useStars() {
  return useSyncExternalStore(subscribe, getStars, () => 0);
}

/* ---------- Best scores ---------- */

export function getBest(key) {
  return readNumber(key);
}

export function saveBest(key, score) {
  if (score > getBest(key)) {
    writeValue(key, score);
    return true;
  }
  return false;
}

/* ---------- Sound (simple beeps made in the browser, no audio files) ---------- */

export function isMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setMuted(value) {
  writeValue(MUTE_KEY, value ? '1' : '0');
  emit();
}

export function useMuted() {
  return useSyncExternalStore(subscribe, isMuted, () => false);
}

let audioContext = null;

function getAudio() {
  if (!audioContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    audioContext = new AudioCtx();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

export function playTone(frequency, seconds = 0.2, type = 'sine', volume = 0.15) {
  if (isMuted()) return;
  const audio = getAudio();
  if (!audio) return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const now = audio.currentTime;
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + seconds + 0.05);
}

export function playPop() {
  playTone(660, 0.08, 'square', 0.07);
}

export function playSuccess() {
  [523, 659, 784].forEach((note, i) => {
    setTimeout(() => playTone(note, 0.18, 'triangle', 0.16), i * 110);
  });
}

export function playOops() {
  playTone(220, 0.25, 'sawtooth', 0.09);
  setTimeout(() => playTone(165, 0.35, 'sawtooth', 0.09), 180);
}
