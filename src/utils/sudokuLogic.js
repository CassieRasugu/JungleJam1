// Pure game logic for Jungle Sudoku. 0 = empty cell.
// Works for 4x4 (2x2 boxes), 6x6 (2x3 boxes) and 9x9 (3x3 boxes).

export const LEVELS = {
  easy: { label: "Easy", size: 4, boxR: 2, boxC: 2, remove: 8, stars: 2 },
  medium: { label: "Medium", size: 6, boxR: 2, boxC: 3, remove: 18, stars: 3 },
  hard: { label: "Hard", size: 9, boxR: 3, boxC: 3, remove: 44, stars: 4 },
};

function shuffle(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sameBox(r1, c1, r2, c2, level) {
  return (
    Math.floor(r1 / level.boxR) === Math.floor(r2 / level.boxR) &&
    Math.floor(c1 / level.boxC) === Math.floor(c2 / level.boxC)
  );
}

// Numbers that can still legally go in this cell.
export function candidates(board, r, c, level) {
  const { size, boxR, boxC } = level;
  const used = new Set();
  for (let i = 0; i < size; i++) {
    used.add(board[r][i]);
    used.add(board[i][c]);
  }
  const br = r - (r % boxR);
  const bc = c - (c % boxC);
  for (let i = 0; i < boxR; i++) for (let j = 0; j < boxC; j++) used.add(board[br + i][bc + j]);
  const out = [];
  for (let v = 1; v <= size; v++) if (!used.has(v)) out.push(v);
  return out;
}

// Picks the empty cell with the fewest options (keeps the search fast).
function nextCell(board, level) {
  let best = null;
  for (let r = 0; r < level.size; r++) {
    for (let c = 0; c < level.size; c++) {
      if (board[r][c] !== 0) continue;
      const cands = candidates(board, r, c, level);
      if (!best || cands.length < best.cands.length) {
        best = { r, c, cands };
        if (cands.length === 0) return best;
      }
    }
  }
  return best; // null means the board is full
}

function fill(board, level, rng) {
  const cell = nextCell(board, level);
  if (!cell) return true;
  for (const v of shuffle(cell.cands, rng)) {
    board[cell.r][cell.c] = v;
    if (fill(board, level, rng)) return true;
  }
  board[cell.r][cell.c] = 0;
  return false;
}

export function countSolutions(board, level, limit = 2) {
  const cell = nextCell(board, level);
  if (!cell) return 1;
  let count = 0;
  for (const v of cell.cands) {
    board[cell.r][cell.c] = v;
    count += countSolutions(board, level, limit - count);
    if (count >= limit) break;
  }
  board[cell.r][cell.c] = 0;
  return count;
}

// Makes a puzzle that has exactly ONE solution.
export function generatePuzzle(levelKey, rng = Math.random) {
  const level = LEVELS[levelKey];
  const { size } = level;
  const solution = Array.from({ length: size }, () => Array(size).fill(0));
  fill(solution, level, rng);

  const puzzle = solution.map((row) => [...row]);
  const spots = [];
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) spots.push([r, c]);

  let removed = 0;
  for (const [r, c] of shuffle(spots, rng)) {
    if (removed >= level.remove) break;
    const value = puzzle[r][c];
    puzzle[r][c] = 0;
    if (countSolutions(puzzle.map((row) => [...row]), level, 2) === 1) removed++;
    else puzzle[r][c] = value;
  }
  return { puzzle, solution };
}

// Cells whose number appears twice in the same row, column or box ("r,c" keys).
export function findConflicts(board, level) {
  const bad = new Set();
  const { size } = level;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const v = board[r][c];
      if (!v) continue;
      for (let rr = 0; rr < size; rr++) {
        for (let cc = 0; cc < size; cc++) {
          if (rr === r && cc === c) continue;
          const peer = rr === r || cc === c || sameBox(r, c, rr, cc, level);
          if (peer && board[rr][cc] === v) bad.add(`${r},${c}`);
        }
      }
    }
  }
  return bad;
}

export const isFull = (board) => board.every((row) => row.every((v) => v !== 0));

export const isSolved = (board, solution) =>
  board.every((row, r) => row.every((v, c) => v === solution[r][c]));
