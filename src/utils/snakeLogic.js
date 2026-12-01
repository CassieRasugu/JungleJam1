// Pure game rules for Jungle Snake (no React in here, so they are easy to test).

export const COLS = 15;
export const ROWS = 15;

export const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export function isOpposite(a, b) {
  return a.x === -b.x && a.y === -b.y;
}

export function newSnake() {
  return [
    { x: 4, y: 7 },
    { x: 3, y: 7 },
    { x: 2, y: 7 },
  ];
}

// Picks a random empty square for the next fruit (null if the board is full).
export function pickFruitSpot(snake, random = Math.random) {
  const taken = new Set(snake.map((part) => `${part.x},${part.y}`));
  const free = [];
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      if (!taken.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  if (free.length === 0) return null;
  return free[Math.floor(random() * free.length)];
}

// Moves the snake one square. Returns the new snake, whether it ate, and whether it crashed.
export function stepSnake(snake, dir, fruit) {
  const head = snake[0];
  const next = { x: head.x + dir.x, y: head.y + dir.y };
  const ate = Boolean(fruit) && next.x === fruit.x && next.y === fruit.y;
  const body = ate ? snake : snake.slice(0, -1);

  const hitWall = next.x < 0 || next.y < 0 || next.x >= COLS || next.y >= ROWS;
  const hitSelf = body.some((part) => part.x === next.x && part.y === next.y);
  if (hitWall || hitSelf) return { dead: true, snake, ate: false };

  return { dead: false, snake: [next, ...body], ate };
}

// 1 star for every 2 fruits (at least 1 if you ate something), capped at 8.
export function starsForSnake(score) {
  if (score <= 0) return 0;
  return Math.min(8, Math.max(1, Math.floor(score / 2)));
}
