/**
 * Child explorer profiles (avatar + jungle username).
 * Supports multiple explorers on one device; one is "active" at a time.
 */
import { useSyncExternalStore } from 'react';
import { AVATARS, USERNAME_PREFIXES, USERNAME_SUFFIXES, getAvatar } from '../data/avatars';
import { findFamilyForChild, setActiveChild } from './family';

const STORE_KEY = 'jj_child_profiles_v2';
const LEGACY_KEY = 'jj_child_profile_v1';
const USED_NAMES_KEY = 'jj_used_usernames_v1';

const listeners = new Set();
let storeCache = undefined;

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  const onStorage = () => {
    storeCache = undefined;
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** Lets other stores (e.g. stars) refresh when the active child changes. */
export function subscribeChildStore(listener) {
  return subscribe(listener);
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // private mode / blocked storage
  }
}

function uid() {
  return `child_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function emptyStore() {
  return { activeId: null, profiles: [] };
}

function migrateStore() {
  const modern = readJson(STORE_KEY, null);
  if (modern && Array.isArray(modern.profiles)) {
    return {
      activeId: modern.activeId || modern.profiles[0]?.id || null,
      profiles: modern.profiles,
    };
  }

  const legacy = readJson(LEGACY_KEY, null);
  if (legacy?.id) {
    return { activeId: legacy.id, profiles: [legacy] };
  }

  return emptyStore();
}

function getStore() {
  if (storeCache === undefined) {
    storeCache = migrateStore();
  }
  return storeCache;
}

function saveStore(next) {
  storeCache = next;
  writeJson(STORE_KEY, next);
  emit();
}

export function rememberUsername(username) {
  const used = new Set(getUsedUsernames());
  used.add(String(username).toLowerCase());
  writeJson(USED_NAMES_KEY, [...used]);
}

function getUsedUsernames() {
  const list = readJson(USED_NAMES_KEY, []);
  return Array.isArray(list) ? list.map((name) => String(name).toLowerCase()) : [];
}

export async function isUsernameAvailable(username, currentProfileId = null) {
  const clean = String(username || '').trim();
  if (!clean) return false;
  const profile = getChildProfile();
  if (
    profile &&
    profile.id === currentProfileId &&
    profile.username.toLowerCase() === clean.toLowerCase()
  ) {
    return true;
  }
  const takenByProfile = getStore().profiles.some(
    (item) =>
      item.id !== currentProfileId &&
      item.username?.toLowerCase() === clean.toLowerCase(),
  );
  if (takenByProfile) return false;
  return !getUsedUsernames().includes(clean.toLowerCase());
}

export function validateUsername(username) {
  const clean = String(username || '').trim();
  if (clean.length < 3) return { ok: false, reason: 'Use at least 3 characters.' };
  if (clean.length > 18) return { ok: false, reason: 'Keep it under 18 characters.' };
  if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(clean)) {
    return {
      ok: false,
      reason: 'Start with a letter. Use letters, numbers, or _ only.',
    };
  }
  return { ok: true, username: clean };
}

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export async function generateUsername(avatarId) {
  const avatar = getAvatar(avatarId) || AVATARS[0];
  const animal = avatar.usernameToken;

  for (let attempt = 0; attempt < 40; attempt += 1) {
    const style = attempt % 3;
    let candidate;
    if (style === 0) {
      candidate = `${randomFrom(USERNAME_PREFIXES)}${animal}${Math.floor(Math.random() * 90) + 1}`;
    } else if (style === 1) {
      candidate = `${animal}${randomFrom(USERNAME_SUFFIXES)}${Math.floor(Math.random() * 90) + 1}`;
    } else {
      candidate = `${randomFrom(USERNAME_PREFIXES)}${animal}${randomFrom(USERNAME_SUFFIXES).slice(0, 4)}${Math.floor(Math.random() * 20) + 1}`;
    }

    if (await isUsernameAvailable(candidate)) return candidate;
  }

  return `${animal}Explorer${Date.now().toString().slice(-4)}`;
}

export async function suggestUsernames(avatarId, count = 5) {
  const suggestions = [];
  const seen = new Set();
  for (let i = 0; i < count * 4 && suggestions.length < count; i += 1) {
    const name = await generateUsername(avatarId);
    const key = name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      suggestions.push(name);
    }
  }
  return suggestions;
}

export function listChildProfiles() {
  return getStore().profiles;
}

export function getChildProfile() {
  const store = getStore();
  if (!store.activeId) return null;
  return store.profiles.find((profile) => profile.id === store.activeId) || null;
}

export function useChildProfile() {
  return useSyncExternalStore(subscribe, getChildProfile, () => null);
}

export function useChildProfiles() {
  return useSyncExternalStore(subscribe, listChildProfiles, () => []);
}

/**
 * Merge demo/missing profiles without wiping existing explorers.
 */
export function ensureChildProfiles(seedProfiles = []) {
  const store = getStore();
  const byId = new Map(store.profiles.map((profile) => [profile.id, profile]));
  let changed = false;

  seedProfiles.forEach((seed) => {
    if (!byId.has(seed.id)) {
      byId.set(seed.id, seed);
      changed = true;
    } else {
      const current = byId.get(seed.id);
      byId.set(seed.id, {
        ...seed,
        ...current,
        displayName: current.displayName || seed.displayName,
        familyId: current.familyId || seed.familyId,
        parentEmail: current.parentEmail || seed.parentEmail,
      });
    }
  });

  const profiles = [...byId.values()];
  const hadNoProfiles = store.profiles.length === 0;
  // Keep a signed-out state (activeId: null). Only auto-pick on first install.
  let activeId = store.activeId;
  if (activeId && !profiles.some((profile) => profile.id === activeId)) {
    activeId = null;
  }
  if (hadNoProfiles && profiles.length > 0 && activeId == null) {
    activeId = profiles[0].id;
  }

  if (changed || activeId !== store.activeId || profiles.length !== store.profiles.length) {
    saveStore({ activeId, profiles });
  }

  if (activeId) {
    try {
      setActiveChild(activeId);
    } catch {
      // family store may not be ready yet
    }
  }
}

export function switchChildProfile(profileId) {
  const store = getStore();
  const profile = store.profiles.find((item) => item.id === profileId);
  if (!profile) return null;
  saveStore({ ...store, activeId: profileId });
  setActiveChild(profileId);
  return profile;
}

/** Child sign-out — clears who is playing, keeps saved explorers. */
export function signOutChild() {
  const store = getStore();
  saveStore({ ...store, activeId: null });
  try {
    setActiveChild(null);
  } catch {
    // ignore
  }
}

export async function selectAvatarAndCreateProfile(avatarId, { forceNew = false } = {}) {
  const avatar = getAvatar(avatarId);
  if (!avatar) return null;

  const store = getStore();
  const existing = forceNew ? null : getChildProfile();

  if (existing?.avatarId === avatarId && existing.username && !forceNew) {
    setActiveChild(existing.id);
    return existing;
  }

  const username = existing && !forceNew
    ? existing.username
    : await generateUsername(avatarId);

  if (!existing || forceNew) {
    const profile = {
      id: uid(),
      avatarId,
      username,
      displayName: null,
      familyId: null,
      parentEmail: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    rememberUsername(username);
    saveStore({
      activeId: profile.id,
      profiles: [...store.profiles, profile],
    });
    setActiveChild(profile.id);
    return profile;
  }

  const updated = {
    ...existing,
    avatarId,
    username: existing.username || username,
    updatedAt: new Date().toISOString(),
  };
  rememberUsername(updated.username);
  saveStore({
    activeId: updated.id,
    profiles: store.profiles.map((profile) =>
      profile.id === updated.id ? updated : profile,
    ),
  });
  setActiveChild(updated.id);
  return updated;
}

export async function updateChildUsername(nextUsername) {
  const profile = getChildProfile();
  if (!profile) return { ok: false, reason: 'No profile yet.' };

  const checked = validateUsername(nextUsername);
  if (!checked.ok) return checked;

  const available = await isUsernameAvailable(checked.username, profile.id);
  if (!available) return { ok: false, reason: 'That jungle name is already taken.' };

  const updated = {
    ...profile,
    username: checked.username,
    updatedAt: new Date().toISOString(),
  };
  rememberUsername(checked.username);
  const store = getStore();
  saveStore({
    ...store,
    profiles: store.profiles.map((item) => (item.id === updated.id ? updated : item)),
  });
  return { ok: true, profile: updated };
}

export function linkProfileToFamily(profileId, { familyId, parentEmail, displayName }) {
  const store = getStore();
  const profiles = store.profiles.map((profile) =>
    profile.id === profileId
      ? {
          ...profile,
          familyId: familyId || profile.familyId,
          parentEmail: parentEmail || profile.parentEmail,
          displayName: displayName || profile.displayName,
          updatedAt: new Date().toISOString(),
        }
      : profile,
  );
  saveStore({ ...store, profiles });
}

export function getGuardianEmailForActiveChild() {
  const profile = getChildProfile();
  if (!profile) return null;
  if (profile.parentEmail) return profile.parentEmail;
  const family = findFamilyForChild(profile.id);
  return family?.email || null;
}

export function clearChildProfile() {
  const store = getStore();
  if (!store.activeId) return;
  const profiles = store.profiles.filter((profile) => profile.id !== store.activeId);
  saveStore({
    activeId: profiles[0]?.id || null,
    profiles,
  });
}
