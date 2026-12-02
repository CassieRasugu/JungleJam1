/**
 * Per-child achievement points, jungle badges, and medals.
 * Points come from game stars (addStars). Badges: 1 per 10 points.
 * Medals (as specified): 5 badges = Silver, 10 = Bronze, 20 = Gold.
 */
import { useSyncExternalStore } from 'react';
import { getChildProfile } from './childProfile';

const STORE_KEY = 'jj_achievements_v1';
const MIGRATION_KEY = 'jj_stars_migrated_v1';
const LEGACY_STARS_KEY = 'jj_stars';

const POINTS_PER_BADGE = 10;

/** Medal thresholds by badge count — order is intentional per product spec. */
export const MEDAL_THRESHOLDS = {
  silver: 5,
  bronze: 10,
  gold: 20,
};

export const MEDAL_ORDER = ['silver', 'bronze', 'gold'];

export const MEDAL_LABELS = {
  silver: 'Silver Medal',
  bronze: 'Bronze Medal',
  gold: 'Gold Medal',
};

const BADGE_NAMES = [
  'Leaf Scout',
  'Vine Climber',
  'Canopy Hopper',
  'Trail Tracker',
  'River Runner',
  'Jungle Explorer',
  'Banana Buddy',
  'Roar Ranger',
  'Parrot Pal',
  'Safari Star',
  'Moss Mapper',
  'Tree Topper',
  'Wild Whisperer',
  'Grove Guardian',
  'Night Navigator',
  'Sunbeam Scout',
  'Puddle Pouncer',
  'Fern Finder',
  'Bamboo Brave',
  'Crown of the Canopy',
];

const listeners = new Set();
let storeCache = undefined;

/** Stable empty snapshot for useSyncExternalStore. */
const EMPTY_RECORD = Object.freeze({
  totalPoints: 0,
  badgesUnlocked: 0,
  medals: Object.freeze({ silver: false, bronze: false, gold: false }),
});

/** Cached active-child snapshot (must be referentially stable between emits). */
let activeSnapshot = EMPTY_RECORD;
let activeSnapshotChildId = null;

/** Celebration queue (one unlock at a time). */
let unlockQueue = [];
let currentUnlock = null;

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

/** So star totals can refresh when achievements change. */
export function subscribeAchievements(listener) {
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

function readLegacyStars() {
  try {
    return Number(localStorage.getItem(LEGACY_STARS_KEY)) || 0;
  } catch {
    return 0;
  }
}

function emptyRecord() {
  return EMPTY_RECORD;
}

function recordsEqual(a, b) {
  return (
    a.totalPoints === b.totalPoints &&
    a.badgesUnlocked === b.badgesUnlocked &&
    a.medals.silver === b.medals.silver &&
    a.medals.bronze === b.medals.bronze &&
    a.medals.gold === b.medals.gold
  );
}

function freezeRecord(record) {
  return Object.freeze({
    totalPoints: record.totalPoints,
    badgesUnlocked: record.badgesUnlocked,
    medals: Object.freeze({ ...record.medals }),
  });
}

function medalsFromBadges(badgeCount) {
  return {
    silver: badgeCount >= MEDAL_THRESHOLDS.silver,
    bronze: badgeCount >= MEDAL_THRESHOLDS.bronze,
    gold: badgeCount >= MEDAL_THRESHOLDS.gold,
  };
}

function normalizeRecord(raw) {
  if (!raw || typeof raw !== 'object') return emptyRecord();

  const totalPoints = Math.max(0, Math.floor(Number(raw.totalPoints) || 0));
  const badgesUnlocked = Math.floor(totalPoints / POINTS_PER_BADGE);
  // Medals are derived from badge count so refresh never re-grants them.
  return {
    totalPoints,
    badgesUnlocked,
    medals: medalsFromBadges(badgesUnlocked),
  };
}

function getStore() {
  if (storeCache === undefined) {
    const raw = readJson(STORE_KEY, {});
    storeCache = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  }
  return storeCache;
}

function saveStore(next) {
  storeCache = next;
  activeSnapshotChildId = null; // force active snapshot refresh
  writeJson(STORE_KEY, next);
  emit();
}

function maybeMigrateLegacyStars(childId) {
  const migrated = readJson(MIGRATION_KEY, null);
  if (migrated) return;
  const legacy = readLegacyStars();
  if (legacy <= 0) {
    writeJson(MIGRATION_KEY, { done: true, childId: null });
    return;
  }
  const badges = Math.floor(legacy / POINTS_PER_BADGE);
  const store = getStore();
  saveStore({
    ...store,
    [childId]: normalizeRecord({
      totalPoints: legacy,
      badgesUnlocked: badges,
      medals: medalsFromBadges(badges),
    }),
  });
  writeJson(MIGRATION_KEY, { done: true, childId });
}

export function getBadgeName(index) {
  const i = Math.max(1, Math.floor(index));
  return BADGE_NAMES[i - 1] || `Jungle Badge #${i}`;
}

export function getBadgeMeta(index) {
  const i = Math.max(1, Math.floor(index));
  return {
    index: i,
    name: getBadgeName(i),
    pointsRequired: i * POINTS_PER_BADGE,
  };
}

export function badgesFromPoints(points) {
  return Math.floor(Math.max(0, points) / POINTS_PER_BADGE);
}

export function pointsToNextBadge(points) {
  const p = Math.max(0, Math.floor(points));
  const nextAt = (badgesFromPoints(p) + 1) * POINTS_PER_BADGE;
  return nextAt - p;
}

/**
 * Progress toward the next medal. Follows Silver → Bronze → Gold thresholds.
 */
export function getMedalProgress(badgeCount) {
  const badges = Math.max(0, Math.floor(badgeCount));
  const unlocked = MEDAL_ORDER.filter(
    (key) => badges >= MEDAL_THRESHOLDS[key],
  );

  for (const key of MEDAL_ORDER) {
    const target = MEDAL_THRESHOLDS[key];
    if (badges < target) {
      return {
        nextKey: key,
        nextLabel: MEDAL_LABELS[key],
        current: badges,
        target,
        message: `${badges} / ${target} badges until your ${MEDAL_LABELS[key]}!`,
        unlocked,
        complete: false,
      };
    }
  }

  return {
    nextKey: null,
    nextLabel: null,
    current: badges,
    target: MEDAL_THRESHOLDS.gold,
    message: 'You collected every jungle medal — amazing!',
    unlocked,
    complete: true,
  };
}

export function getAchievementsForChild(childId) {
  if (!childId) return emptyRecord();
  const store = getStore();
  if (!store[childId]) {
    return emptyRecord();
  }
  return normalizeRecord(store[childId]);
}

/** One-time copy of legacy global stars into the active child's record. */
export function migrateLegacyStarsIfNeeded() {
  const profile = getChildProfile();
  if (profile?.id) maybeMigrateLegacyStars(profile.id);
}

export function getActiveAchievements() {
  const profile = getChildProfile();
  const childId = profile?.id || null;
  if (!childId) {
    activeSnapshot = EMPTY_RECORD;
    activeSnapshotChildId = null;
    return EMPTY_RECORD;
  }

  const next = freezeRecord(getAchievementsForChild(childId));
  if (
    activeSnapshotChildId === childId &&
    recordsEqual(activeSnapshot, next)
  ) {
    return activeSnapshot;
  }

  activeSnapshotChildId = childId;
  activeSnapshot = next;
  return activeSnapshot;
}

/**
 * Add points for a child. Returns newly unlocked badges/medals (for celebrations).
 * Idempotent for milestones already recorded on the child's record.
 */
export function awardAchievementPoints(amount, childId = getChildProfile()?.id) {
  const n = Math.floor(Number(amount) || 0);
  if (n <= 0) return { record: EMPTY_RECORD, unlocks: [] };
  if (!childId) {
    return { record: EMPTY_RECORD, unlocks: [] };
  }

  maybeMigrateLegacyStars(childId);
  const store = getStore();
  const before = normalizeRecord(store[childId] || { totalPoints: 0 });
  const totalPoints = before.totalPoints + n;
  const afterBadges = badgesFromPoints(totalPoints);
  const unlocks = [];

  for (let b = before.badgesUnlocked + 1; b <= afterBadges; b += 1) {
    unlocks.push({
      type: 'badge',
      index: b,
      name: getBadgeName(b),
      title: 'Congratulations!',
      message: `You earned a new Jungle Badge: ${getBadgeName(b)}!`,
    });
  }

  for (const key of MEDAL_ORDER) {
    const needed = MEDAL_THRESHOLDS[key];
    if (!before.medals[key] && afterBadges >= needed) {
      unlocks.push({
        type: 'medal',
        key,
        name: MEDAL_LABELS[key],
        title: 'AMAZING!',
        message: `You earned your ${MEDAL_LABELS[key]}!`,
      });
    }
  }

  const record = {
    totalPoints,
    badgesUnlocked: afterBadges,
    medals: medalsFromBadges(afterBadges),
  };

  saveStore({ ...store, [childId]: record });
  if (unlocks.length > 0) {
    enqueueUnlocks(unlocks);
  }

  return { record: freezeRecord(record), unlocks };
}

function enqueueUnlocks(unlocks) {
  unlockQueue = [...unlockQueue, ...unlocks];
  if (!currentUnlock) {
    currentUnlock = unlockQueue.shift() || null;
  }
  emit();
}

export function getCurrentAchievementUnlock() {
  return currentUnlock;
}

export function dismissAchievementUnlock() {
  currentUnlock = unlockQueue.shift() || null;
  emit();
  return currentUnlock;
}

export function useAchievements() {
  return useSyncExternalStore(subscribe, getActiveAchievements, emptyRecord);
}

export function useAchievementUnlock() {
  return useSyncExternalStore(
    subscribe,
    getCurrentAchievementUnlock,
    () => null,
  );
}

/** Snapshot helpers for the profile UI */
export function getProfileAchievementView(childId) {
  const record = getAchievementsForChild(childId);
  const points = record.totalPoints;
  const badges = record.badgesUnlocked;
  const medalProgress = getMedalProgress(badges);
  const badgeList = Array.from({ length: badges }, (_, i) => getBadgeMeta(i + 1));
  const nextBadgeIn = pointsToNextBadge(points);

  return {
    ...record,
    badgeList,
    medalProgress,
    nextBadgeIn,
    nextBadgeAt: (badges + 1) * POINTS_PER_BADGE,
  };
}
