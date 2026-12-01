// Pure game logic for Jungle Word Search (no React in here).

export const DIRECTIONS = {
  right: [0, 1],
  down: [1, 0],
  downRight: [1, 1],
  upRight: [-1, 1],
  left: [0, -1],
  up: [-1, 0],
  upLeft: [-1, -1],
  downLeft: [1, -1],
};

const ALL = Object.keys(DIRECTIONS);

export const DIFFICULTIES = {
  easy: { label: "Easy", size: 8, wordCount: 5, maxLen: 6, dirs: ["right", "down"], stars: 2 },
  medium: { label: "Medium", size: 10, wordCount: 7, maxLen: 8, dirs: ["right", "down", "downRight", "upRight"], stars: 3 },
  hard: { label: "Hard", size: 12, wordCount: 9, maxLen: 8, dirs: ALL, stars: 4 },
};

function shuffle(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Finds every place the word fits, then picks one at random.
function tryPlace(grid, word, dirKeys, size, rng) {
  const options = [];
  const n = word.length;
  for (const dir of dirKeys) {
    const [dr, dc] = DIRECTIONS[dir];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const er = r + dr * (n - 1);
        const ec = c + dc * (n - 1);
        if (er < 0 || er >= size || ec < 0 || ec >= size) continue;
        let fits = true;
        for (let i = 0; i < n; i++) {
          const cell = grid[r + dr * i][c + dc * i];
          if (cell !== "" && cell !== word[i]) {
            fits = false;
            break;
          }
        }
        if (fits) options.push([r, c, dr, dc]);
      }
    }
  }
  if (!options.length) return null;
  const [r, c, dr, dc] = options[Math.floor(rng() * options.length)];
  const cells = [];
  for (let i = 0; i < n; i++) {
    grid[r + dr * i][c + dc * i] = word[i];
    cells.push([r + dr * i, c + dc * i]);
  }
  return cells;
}

// Returns { grid, placements: [{word, cells}], words, size }
export function generatePuzzle(themeWords, levelKey, rng = Math.random) {
  const level = DIFFICULTIES[levelKey];
  const pool = themeWords.filter((w) => w.length >= 3 && w.length <= level.maxLen);

  for (let attempt = 0; attempt < 60; attempt++) {
    const chosen = shuffle(pool, rng)
      .slice(0, level.wordCount)
      .sort((a, b) => b.length - a.length); // long words first fit more easily
    const grid = Array.from({ length: level.size }, () => Array(level.size).fill(""));
    const placements = [];
    let ok = true;
    for (const word of chosen) {
      const cells = tryPlace(grid, word, level.dirs, level.size, rng);
      if (!cells) {
        ok = false;
        break;
      }
      placements.push({ word, cells });
    }
    if (!ok) continue;

    for (let r = 0; r < level.size; r++) {
      for (let c = 0; c < level.size; c++) {
        if (grid[r][c] === "") grid[r][c] = String.fromCharCode(65 + Math.floor(rng() * 26));
      }
    }
    return { grid, placements, words: chosen.slice().sort(), size: level.size };
  }
  throw new Error("Could not build a word search");
}

// Turns a drag from start to end into a straight line of cells.
// If the drag is a bit wobbly it snaps to the closest straight direction.
export function lineCells(start, end, size) {
  const dr = end.r - start.r;
  const dc = end.c - start.c;
  const ar = Math.abs(dr);
  const ac = Math.abs(dc);
  if (ar === 0 && ac === 0) return [[start.r, start.c]];

  let sr;
  let sc;
  let len;
  if (ar > 2 * ac) {
    sr = Math.sign(dr); sc = 0; len = ar;
  } else if (ac > 2 * ar) {
    sr = 0; sc = Math.sign(dc); len = ac;
  } else {
    sr = Math.sign(dr); sc = Math.sign(dc); len = Math.max(ar, ac);
  }
  while (len > 0) {
    const er = start.r + sr * len;
    const ec = start.c + sc * len;
    if (er >= 0 && er < size && ec >= 0 && ec < size) break;
    len--;
  }
  const cells = [];
  for (let i = 0; i <= len; i++) cells.push([start.r + sr * i, start.c + sc * i]);
  return cells;
}

export const wordFromCells = (grid, cells) => cells.map(([r, c]) => grid[r][c]).join("");

// Returns the matching word (forwards or backwards) that is not found yet, or null.
export function matchSelection(grid, cells, words, foundWords) {
  if (cells.length < 2) return null;
  const forward = wordFromCells(grid, cells);
  const backward = forward.split("").reverse().join("");
  return words.find((w) => !foundWords.includes(w) && (w === forward || w === backward)) || null;
}

// First letter of a word that has not been found yet (used by the Hint button).
export function hintCellFor(placements, foundWords) {
  const left = placements.filter((p) => !foundWords.includes(p.word));
  return left.length ? left[Math.floor(Math.random() * left.length)].cells[0] : null;
}

export const starsForPuzzle = (levelKey, hintsUsed) =>
  Math.max(1, DIFFICULTIES[levelKey].stars - hintsUsed);
