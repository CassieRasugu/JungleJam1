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

const blank = () => ({ family: null, wishes: [], orders: [], bookings: [], activeChildId: null });

let cache = null;
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...blank(), ...JSON.parse(raw) } : blank();
  } catch {
    return blank();
  }
}

function getState() {
  if (!cache) cache = load();
  return cache;
}

function emit() {
  listeners.forEach((listener) => listener());
}

function commit(next) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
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

export function useFamily() {
  return useSyncExternalStore(subscribe, getState, getState);
}

// Mostly for tests: forget what is in memory and read storage again.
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
  const { family } = getState();
  if (!family) return { ok: false, reason: 'none' };

  const left = lockSecondsLeft();
  if (left > 0) return { ok: false, reason: 'locked', seconds: left };

  if (family.email === email.trim().toLowerCase() && family.pin === pin) {
    writeFails({ count: 0, lockUntil: 0 });
    writeSession(true);
    return { ok: true };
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

export function createFamily({ email, pin, nickname, avatar }) {
  const state = getState();
  if (state.family) return null;
  const child = { id: uid(), nickname: nickname.trim(), avatar };
  const family = { email: email.trim().toLowerCase(), pin, code: makeCode(), children: [child] };
  // Wishes made before set-up now belong to the first child.
  const wishes = state.wishes.map((wish) => (wish.childId === GUEST ? { ...wish, childId: child.id } : wish));
  commit({ ...state, family, wishes, activeChildId: child.id });
  writeSession(true);
  return family;
}

export function addChild({ nickname, avatar }) {
  const state = getState();
  if (!state.family) return null;
  const child = { id: uid(), nickname: nickname.trim(), avatar };
  commit({ ...state, family: { ...state.family, children: [...state.family.children, child] } });
  return child;
}

export function setActiveChild(childId) {
  commit({ ...getState(), activeChildId: childId });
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

// Only one wish in the box can be the child's number one.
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
  if (!state.family) return { ok: false, reason: 'no-family' };
  const childId = currentChildId(state);
  const inBox = state.wishes.filter((wish) => wish.childId === childId && wish.status === 'box');
  if (inBox.length === 0) return { ok: false, reason: 'empty' };
  const now = Date.now();
  commit({
    ...state,
    wishes: state.wishes.map((wish) =>
      wish.childId === childId && wish.status === 'box' ? { ...wish, status: 'sent', sentAt: now } : wish,
    ),
  });
  return { ok: true, count: inBox.length };
}

// The child has looked at the news about their wishes.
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
