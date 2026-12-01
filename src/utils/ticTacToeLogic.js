// Pure rules and the computer player for Tic-Tac-Toe.

export const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function calcWinner(board) {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { player: board[a], line };
    }
  }
  return null;
}

// Finds the empty square that would complete a line for `player` (or null).
function findCompletingMove(board, player) {
  for (const line of LINES) {
    const marks = line.filter((i) => board[i] === player).length;
    const empties = line.filter((i) => board[i] === null);
    if (marks === 2 && empties.length === 1) return empties[0];
  }
  return null;
}

function randomFrom(list, random) {
  return list[Math.floor(random() * list.length)];
}

// The computer plays 'O'. "easy" is random. "tricky" wins, blocks and
// likes the middle and corners, but still slips up now and then so kids can beat it.
export function pickMove(board, level, random = Math.random) {
  const empty = board.map((cell, i) => (cell === null ? i : null)).filter((i) => i !== null);
  if (empty.length === 0) return null;
  if (level === 'easy') return randomFrom(empty, random);

  if (random() < 0.15) return randomFrom(empty, random);

  const win = findCompletingMove(board, 'O');
  if (win !== null) return win;
  const block = findCompletingMove(board, 'X');
  if (block !== null) return block;
  if (board[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
  if (corners.length > 0) return randomFrom(corners, random);
  return randomFrom(empty, random);
}
