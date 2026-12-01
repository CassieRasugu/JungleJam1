// Pure game logic for Jungle Merge (2048). Boards are arrays of rows; 0 = empty.

export const SIZE = 4;
export const WIN_TILE = 2048;

export function createEmptyBoard(size = SIZE) {
  return Array.from({ length: size }, () => Array(size).fill(0));
}

export function addRandomTile(board, rng = Math.random) {
  const empties = [];
  board.forEach((row, r) => row.forEach((v, c) => v === 0 && empties.push([r, c])));
  if (!empties.length) return board;
  const [r, c] = empties[Math.floor(rng() * empties.length)];
  const next = board.map((row) => [...row]);
  next[r][c] = rng() < 0.9 ? 2 : 4;
  return next;
}

export function newGame(rng = Math.random) {
  return addRandomTile(addRandomTile(createEmptyBoard(), rng), rng);
}

function slideRowLeft(row) {
  const tiles = row.filter((v) => v !== 0);
  const out = [];
  let gained = 0;
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i] === tiles[i + 1]) {
      const merged = tiles[i] * 2;
      out.push(merged);
      gained += merged;
      i++; // each tile may only merge once per move
    } else {
      out.push(tiles[i]);
    }
  }
  while (out.length < row.length) out.push(0);
  return { row: out, gained };
}

const transpose = (b) => b[0].map((_, c) => b.map((row) => row[c]));

// direction: "left" | "right" | "up" | "down"
// Returns { board, moved, gained }. Does NOT add the new random tile:
// call addRandomTile yourself when moved is true.
export function move(board, direction) {
  const vertical = direction === "up" || direction === "down";
  const reversed = direction === "right" || direction === "down";

  let work = board.map((row) => [...row]);
  if (vertical) work = transpose(work);
  if (reversed) work = work.map((row) => [...row].reverse());

  let gained = 0;
  work = work.map((row) => {
    const s = slideRowLeft(row);
    gained += s.gained;
    return s.row;
  });

  if (reversed) work = work.map((row) => row.reverse());
  if (vertical) work = transpose(work);

  const moved = work.some((row, r) => row.some((v, c) => v !== board[r][c]));
  return { board: work, moved, gained };
}

export function canMove(board) {
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      if (board[r][c] === 0) return true;
      if (c + 1 < board[r].length && board[r][c] === board[r][c + 1]) return true;
      if (r + 1 < board.length && board[r][c] === board[r + 1][c]) return true;
    }
  }
  return false;
}

export function highestTile(board) {
  return Math.max(...board.flat());
}

export function hasWon(board, target = WIN_TILE) {
  return highestTile(board) >= target;
}
