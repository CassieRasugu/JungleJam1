// The "family" store for Jungle Finds and the Parent Zone.
// Everything is saved in this browser (localStorage), so the prototype needs no server.
// Prototype only: a real site would keep this on a server and never store a PIN as plain text.
import { useSyncExternalStore } from 'react';
import { getProduct } from '../data/products';
import { getService } from '../data/services';

const KEY = 'jj_family_v1';
const SESSION_KEY = 'jj_parent_session';
const FAIL_KEY = 'jj_pin_fail';

export const GUEST = 'guest'; // wishes made before a grown-up has set up the family
export const MAX_TRIES = 3;
export const LOCK_SECONDS = 30;
export const AVATARS = ['🐵', '🦁', '🐼', '🦊', '🐯', '🦜', '🐘', '🦒'];

const blank = () => ({
  families: [],
  activeFamilyId: null,
  wishes: [],
  orders: [],
  bookings: [],
  activeChildId: null,
});

let cache = null;
const listeners = new Set();

function migrate(raw) {
  if (!raw || typeof raw !== 'object') return blank();

  // Already multi-family
  if (Array.isArray(raw.families)) {
    return {
      ...blank(),
      ...raw,
      families: raw.families,
    };
  }

  // Legacy single-family shape → families[]
  if (raw.family) {
    const id = raw.family.id || 'fam_legacy';
    const family = { id, ...raw.family };
    return {
      ...blank(),
      wishes: raw.wishes || [],
      orders: raw.orders || [],
      bookings: raw.bookings || [],
      activeChildId: raw.activeChildId || family.children?.[0]?.id || null,
      families: [family],
      activeFamilyId: id,
    };
  }

  return { ...blank(), ...raw, families: [] };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return migrate(raw ? JSON.parse(raw) : null);
  } catch {
    return blank();
  }
}

function decorate(state) {
  // Keep one stable object per commit so useSyncExternalStore does not loop.
  return {
    ...state,
    family: getActiveFamily(state),
  };
}

function getState() {
  if (!cache) cache = decorate(load());
  return cache;
}

function emit() {
  listeners.forEach((listener) => listener());
}

function commit(next) {
  // Persist without the derived `family` field.
  const { family: _ignored, ...persistable } = next;
  cache = decorate(persistable);
  try {
    localStorage.setItem(KEY, JSON.stringify(persistable));
  } catch {
    // Storage can be blocked; the page still works until it is closed.
  }
  emit();
}

function subscribe(listener) {
  listeners.add(listener);
  const onStorage = () => {
    cache = null;
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function getActiveFamily(state = getState()) {
  if (!state.families?.length) return null;
  return (
    state.families.find((family) => family.id === state.activeFamilyId) ||
    state.families[0] ||
    null
  );
}

export function findFamilyForChild(childId, state = getState()) {
  if (!childId) return null;
  return (
    state.families.find((family) =>
      family.children?.some((child) => child.id === childId),
    ) || null
  );
}

export function useFamily() {
  return useSyncExternalStore(subscribe, getState, () => decorate(blank()));
}

export function reloadFromStorage() {
  cache = null;
  emit();
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function currentChildId(state) {
  return state.activeChildId ?? GUEST;
}

/* ---------- Session (is a grown-up signed in?) ---------- */

function readSession() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function writeSession(on) {
  try {
    if (on) sessionStorage.setItem(SESSION_KEY, '1');
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
  emit();
}

export function useParentSession() {
  return useSyncExternalStore(subscribe, readSession, () => false);
}

function readFails() {
  try {
    return JSON.parse(sessionStorage.getItem(FAIL_KEY)) || { count: 0, lockUntil: 0 };
  } catch {
    return { count: 0, lockUntil: 0 };
  }
}

function writeFails(value) {
  try {
    sessionStorage.setItem(FAIL_KEY, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export function lockSecondsLeft() {
  return Math.max(0, Math.ceil((readFails().lockUntil - Date.now()) / 1000));
}

export function parentLogin(email, pin) {
  const state = getState();
  const normalized = email.trim().toLowerCase();
  const family = state.families.find((item) => item.email === normalized);
  if (!family) return { ok: false, reason: 'none' };

  const left = lockSecondsLeft();
  if (left > 0) return { ok: false, reason: 'locked', seconds: left };

  if (family.pin === pin) {
    writeFails({ count: 0, lockUntil: 0 });
    commit({
      ...state,
      activeFamilyId: family.id,
      activeChildId: state.activeChildId || family.children?.[0]?.id || null,
    });
    writeSession(true);
    return { ok: true, family };
  }

  const count = readFails().count + 1;
  if (count >= MAX_TRIES) {
    writeFails({ count: 0, lockUntil: Date.now() + LOCK_SECONDS * 1000 });
    return { ok: false, reason: 'locked', seconds: LOCK_SECONDS };
  }
  writeFails({ count, lockUntil: 0 });
  return { ok: false, reason: 'wrong', triesLeft: MAX_TRIES - count };
}

export function parentLogout() {
  writeSession(false);
}

/* ---------- Family setup ---------- */

const CODE_WORDS = ['MONKEY', 'PARROT', 'TIGER', 'TOUCAN', 'ELEPHANT', 'GIRAFFE'];

function makeCode() {
  const word = CODE_WORDS[Math.floor(Math.random() * CODE_WORDS.length)];
  const digits = String(Math.floor(1000 + Math.random() * 9000));
  return `${word}-${digits}`;
}

/**
 * Create a parent/guardian family.
 * Supports multiple families on one device.
 * Optional childId keeps an explorer's wish box when a grown-up signs up.
 */
export function createFamily({ email, pin, nickname, avatar, childId = null, familyId = null }) {
  const state = getState();
  const normalized = email.trim().toLowerCase();

  if (state.families.some((family) => family.email === normalized)) {
    return { ok: false, reason: 'exists' };
  }

  const id = familyId || `fam_${uid()}`;
  const firstChildId = childId || `child_${uid()}`;
  const child = {
    id: firstChildId,
    nickname: nickname.trim(),
    avatar,
  };
  const family = {
    id,
    email: normalized,
    pin,
    code: makeCode(),
    children: [child],
  };

  // Keep wishes already made by this explorer under the same child id.
  commit({
    ...state,
    families: [...state.families, family],
    activeFamilyId: id,
    activeChildId: firstChildId,
  });
  writeSession(true);
  return { ok: true, family, child };
}

export function addChild({ nickname, avatar, childId = null }) {
  const state = getState();
  const family = getActiveFamily(state);
  if (!family) return null;
  const child = {
    id: childId || `child_${uid()}`,
    nickname: nickname.trim(),
    avatar,
  };
  const families = state.families.map((item) =>
    item.id === family.id
      ? { ...item, children: [...item.children, child] }
      : item,
  );
  commit({ ...state, families });
  return child;
}

export function setActiveChild(childId) {
  const state = getState();
  const family = findFamilyForChild(childId, state);
  commit({
    ...state,
    activeChildId: childId,
    activeFamilyId: family?.id || state.activeFamilyId,
  });
}

export function setActiveFamily(familyId) {
  const state = getState();
  const family = state.families.find((item) => item.id === familyId);
  if (!family) return;
  commit({
    ...state,
    activeFamilyId: familyId,
    activeChildId: family.children?.[0]?.id || null,
  });
}

/**
 * Demo parents: Cassie (Johnny + Linda) and a second demo family (Maya + Leo).
 */
export function ensureDemoFamilies() {
  const state = getState();
  let families = [...(state.families || [])];
  let changed = false;

  const cassieId = 'fam_cassie';
  const demoId = 'fam_demo';
  const johnnyId = 'child_johnny';
  const lindaId = 'child_linda';
  const mayaId = 'child_maya';
  const leoId = 'child_leo';

  let cassie = families.find((family) => family.id === cassieId || family.email === 'cassierasugu@gmail.com');
  if (!cassie) {
    cassie = {
      id: cassieId,
      email: 'cassierasugu@gmail.com',
      pin: '1234',
      code: 'TIGER-2026',
      children: [
        { id: johnnyId, nickname: 'Johnny', avatar: '🦁' },
        { id: lindaId, nickname: 'Linda', avatar: '🦒' },
      ],
    };
    families.push(cassie);
    changed = true;
  } else {
    const kids = [...(cassie.children || [])];
    if (!kids.some((child) => child.id === johnnyId || child.nickname === 'Johnny')) {
      kids.push({ id: johnnyId, nickname: 'Johnny', avatar: '🦁' });
      changed = true;
    }
    if (!kids.some((child) => child.id === lindaId || child.nickname === 'Linda')) {
      kids.push({ id: lindaId, nickname: 'Linda', avatar: '🦒' });
      changed = true;
    }
    const nextCassie = {
      ...cassie,
      id: cassie.id || cassieId,
      email: 'cassierasugu@gmail.com',
      pin: cassie.pin || '1234',
      children: kids.map((child) => {
        if (child.nickname === 'Johnny') return { ...child, id: johnnyId, avatar: child.avatar || '🦁' };
        if (child.nickname === 'Linda') return { ...child, id: lindaId, avatar: child.avatar || '🦒' };
        return child;
      }),
    };
    families = families.map((family) =>
      family.id === cassie.id || family.email === 'cassierasugu@gmail.com' ? nextCassie : family,
    );
  }

  let demo = families.find((family) => family.id === demoId || family.email === 'jungle.demo@example.com');
  if (!demo) {
    demo = {
      id: demoId,
      email: 'jungle.demo@example.com',
      pin: '2468',
      code: 'MONKEY-2468',
      children: [
        { id: mayaId, nickname: 'Maya', avatar: '🐵' },
        { id: leoId, nickname: 'Leo', avatar: '🐯' },
      ],
    };
    families.push(demo);
    changed = true;
  }

  const activeFamilyId = state.activeFamilyId || cassieId;
  const activeFamily = families.find((family) => family.id === activeFamilyId) || families[0];
  const activeChildId =
    state.activeChildId &&
    families.some((family) => family.children.some((child) => child.id === state.activeChildId))
      ? state.activeChildId
      : activeFamily?.children?.[0]?.id || johnnyId;

  // Always write so demo kids/IDs stay normalized across refreshes.
  commit({
    ...state,
    families,
    activeFamilyId: activeFamily?.id || cassieId,
    activeChildId,
  });
}

/* ---------- The child's Wish Box ---------- */

const clampQty = (qty) => Math.max(0, Math.min(9, qty));

export function addToBox(productId, qty = 1) {
  const state = getState();
  const childId = currentChildId(state);
  const existing = state.wishes.find(
    (wish) => wish.childId === childId && wish.productId === productId && wish.status === 'box',
  );
  if (existing) {
    setBoxQty(existing.id, existing.qty + qty);
    return;
  }
  const wish = {
    id: uid(),
    childId,
    productId,
    qty: clampQty(qty),
    status: 'box',
    priority: false,
    seen: true,
    createdAt: Date.now(),
  };
  commit({ ...state, wishes: [...state.wishes, wish] });
}

export function setBoxQty(wishId, qty) {
  const state = getState();
  const next = clampQty(qty);
  const wishes =
    next === 0
      ? state.wishes.filter((wish) => wish.id !== wishId)
      : state.wishes.map((wish) => (wish.id === wishId ? { ...wish, qty: next } : wish));
  commit({ ...state, wishes });
}

export function removeFromBox(wishId) {
  const state = getState();
  commit({ ...state, wishes: state.wishes.filter((wish) => wish.id !== wishId) });
}

export function togglePriority(wishId) {
  const state = getState();
  const target = state.wishes.find((wish) => wish.id === wishId);
  if (!target) return;
  const turnOn = !target.priority;
  const wishes = state.wishes.map((wish) => {
    if (wish.childId !== target.childId || wish.status !== 'box') return wish;
    if (wish.id === wishId) return { ...wish, priority: turnOn };
    return { ...wish, priority: false };
  });
  commit({ ...state, wishes });
}

export function sendBox() {
  const state = getState();
  const childId = currentChildId(state);
  const family = findFamilyForChild(childId, state);
  if (!family) return { ok: false, reason: 'no-family' };
  const inBox = state.wishes.filter((wish) => wish.childId === childId && wish.status === 'box');
  if (inBox.length === 0) return { ok: false, reason: 'empty' };
  const now = Date.now();
  commit({
    ...state,
    activeFamilyId: family.id,
    wishes: state.wishes.map((wish) =>
      wish.childId === childId && wish.status === 'box' ? { ...wish, status: 'sent', sentAt: now } : wish,
    ),
  });
  return { ok: true, count: inBox.length, family };
}

export function markSeen(childId) {
  const state = getState();
  if (!state.wishes.some((wish) => wish.childId === childId && wish.seen === false)) return;
  commit({
    ...state,
    wishes: state.wishes.map((wish) => (wish.childId === childId ? { ...wish, seen: true } : wish)),
  });
}

export function unseenCount(state, childId) {
  return state.wishes.filter((wish) => wish.childId === childId && wish.seen === false).length;
}

/* ---------- The grown-up's decisions ---------- */

const DECISIONS = ['sent', 'approved', 'later', 'removed'];

export function setWishStatus(wishId, status) {
  if (!DECISIONS.includes(status)) return;
  const state = getState();
  commit({
    ...state,
    wishes: state.wishes.map((wish) =>
      wish.id === wishId && DECISIONS.includes(wish.status)
        ? { ...wish, status, seen: status === 'sent' }
        : wish,
    ),
  });
}

export function wishTotal(wishes) {
  return wishes.reduce((sum, wish) => sum + (getProduct(wish.productId)?.price ?? 0) * wish.qty, 0);
}

export function checkout({ name, phone, area, payment }) {
  const state = getState();
  const approved = state.wishes.filter((wish) => wish.status === 'approved');
  if (approved.length === 0) return null;

  const items = approved.map((wish) => {
    const product = getProduct(wish.productId);
    return { productId: wish.productId, name: product.name, qty: wish.qty, price: product.price };
  });
  const order = {
    id: uid(),
    number: `JJ-${1001 + state.orders.length}`,
    items,
    total: wishTotal(approved),
    delivery: { name: name.trim(), phone: phone.trim(), area: area.trim() },
    payment,
    status: 'placed',
    createdAt: Date.now(),
  };
  commit({
    ...state,
    orders: [order, ...state.orders],
    wishes: state.wishes.map((wish) =>
      wish.status === 'approved' ? { ...wish, status: 'ordered', seen: false } : wish,
    ),
  });
  return order;
}

/* ---------- Booking a service ---------- */

export function bookService({ serviceId, date, kids, phone, notes }) {
  const state = getState();
  const service = getService(serviceId);
  if (!service) return null;
  const count = Math.max(1, Number(kids) || 1);
  const booking = {
    id: uid(),
    number: `JB-${201 + state.bookings.length}`,
    serviceId,
    serviceName: service.name,
    date,
    kids: count,
    phone: phone.trim(),
    notes: notes.trim(),
    total: service.perChild ? service.price * count : service.price,
    createdAt: Date.now(),
  };
  commit({ ...state, bookings: [booking, ...state.bookings] });
  return booking;
}

/* ---------- Start again (handy before a class demo) ---------- */

export function resetAll() {
  try {
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(FAIL_KEY);
  } catch {
    // ignore
  }
  cache = blank();
  emit();
}
