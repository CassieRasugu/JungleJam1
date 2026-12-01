import { useCallback, useEffect, useRef, useState } from 'react';
import GameShell from '../components/GameShell';
import { addStars, getBest, playOops, playPop, playSuccess, saveBest } from '../utils/jj';
import {
  COLS,
  DIRS,
  ROWS,
  isOpposite,
  newSnake,
  pickFruitSpot,
  starsForSnake,
  stepSnake,
} from '../utils/snakeLogic';

const CELL = 28;
const FRUITS = ['🍎', '🍌', '🍇', '🍉', '🍊'];
const BEST_KEY = 'jj_snake_best';

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBoard(canvas, game) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !game) return;

  // Grass
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#c2e0bb' : '#b5d6ac';
      ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
    }
  }

  // Fruit
  if (game.fruit) {
    ctx.font = `${CELL * 0.8}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(game.fruit.emoji, game.fruit.x * CELL + CELL / 2, game.fruit.y * CELL + CELL / 2 + 2);
  }

  // Snake: draw the tail first so the head ends up on top
  const total = game.snake.length;
  for (let i = total - 1; i >= 0; i -= 1) {
    const part = game.snake[i];
    const shade = Math.round(60 + (i / Math.max(total - 1, 1)) * 40);
    ctx.fillStyle = i === 0 ? '#1e5631' : `hsl(140, 55%, ${shade - 20}%)`;
    roundedRect(ctx, part.x * CELL + 2, part.y * CELL + 2, CELL - 4, CELL - 4, 9);
    ctx.fill();
  }

  // Eyes on the head, looking the way the snake is going
  const head = game.snake[0];
  const cx = head.x * CELL + CELL / 2;
  const cy = head.y * CELL + CELL / 2;
  const sideX = game.dir.y !== 0 ? 6 : 0;
  const sideY = game.dir.x !== 0 ? 6 : 0;
  [-1, 1].forEach((side) => {
    const ex = cx + game.dir.x * 4 + side * sideX;
    const ey = cy + game.dir.y * 4 + side * sideY;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ex, ey, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(ex + game.dir.x * 1.5, ey + game.dir.y * 1.5, 2, 0, Math.PI * 2);
    ctx.fill();
  });
}

export default function JungleSnake() {
  const canvasRef = useRef(null);
  const game = useRef(null);
  const touchStart = useRef(null);

  const [status, setStatus] = useState('ready'); // ready | playing | paused | over
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => getBest(BEST_KEY));
  const [earned, setEarned] = useState(0);

  // Sets up a fresh board (does not change the screen state).
  const initGame = useCallback(() => {
    const snake = newSnake();
    const spot = pickFruitSpot(snake);
    game.current = {
      snake,
      dir: DIRS.right,
      queue: [],
      score: 0,
      fruit: spot && { ...spot, emoji: FRUITS[Math.floor(Math.random() * FRUITS.length)] },
    };
    if (canvasRef.current) drawBoard(canvasRef.current, game.current);
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const startGame = useCallback(() => {
    initGame();
    setScore(0);
    setEarned(0);
    setStatus('playing');
  }, [initGame]);

  const togglePause = useCallback(() => {
    setStatus((current) => {
      if (current === 'playing') return 'paused';
      if (current === 'paused') return 'playing';
      return current;
    });
  }, []);

  // Remember up to two turns so quick key presses are not lost.
  const turn = useCallback((name) => {
    const g = game.current;
    if (!g) return;
    const wanted = DIRS[name];
    const last = g.queue.length > 0 ? g.queue[g.queue.length - 1] : g.dir;
    if (isOpposite(wanted, last) || (wanted.x === last.x && wanted.y === last.y)) return;
    if (g.queue.length < 2) g.queue.push(wanted);
  }, []);

  const pressDirection = useCallback(
    (name) => {
      if (status === 'ready') startGame();
      turn(name);
    },
    [status, startGame, turn],
  );

  // Game loop: one step every few moments. It gets quicker as you eat.
  useEffect(() => {
    if (status !== 'playing') return undefined;
    const speed = Math.max(80, 160 - score * 4);

    const timer = setInterval(() => {
      const g = game.current;
      if (g.queue.length > 0) g.dir = g.queue.shift();

      const result = stepSnake(g.snake, g.dir, g.fruit);
      if (result.dead) {
        const stars = starsForSnake(g.score);
        addStars(stars);
        if (saveBest(BEST_KEY, g.score)) setBest(g.score);
        setEarned(stars);
        setStatus('over');
        if (g.score > 0) playSuccess();
        else playOops();
        return;
      }

      g.snake = result.snake;
      if (result.ate) {
        g.score += 1;
        setScore(g.score);
        playPop();
        const spot = pickFruitSpot(g.snake);
        g.fruit = spot && { ...spot, emoji: FRUITS[Math.floor(Math.random() * FRUITS.length)] };
      }
      if (canvasRef.current) drawBoard(canvasRef.current, g);
    }, speed);

    return () => clearInterval(timer);
  }, [status, score]);

  // Keyboard: arrows or W A S D to steer, space to pause.
  useEffect(() => {
    const keys = {
      ArrowUp: 'up', w: 'up', W: 'up',
      ArrowDown: 'down', s: 'down', S: 'down',
      ArrowLeft: 'left', a: 'left', A: 'left',
      ArrowRight: 'right', d: 'right', D: 'right',
    };
    const onKey = (event) => {
      if (keys[event.key]) {
        event.preventDefault();
        pressDirection(keys[event.key]);
      } else if (event.key === ' ') {
        event.preventDefault();
        if (status === 'ready' || status === 'over') startGame();
        else togglePause();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, pressDirection, startGame, togglePause]);

  // Swipe on the board to steer on a phone or tablet.
  const onTouchStart = (event) => {
    const t = event.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (event) => {
    if (!touchStart.current) return;
    const t = event.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) pressDirection(dx > 0 ? 'right' : 'left');
    else pressDirection(dy > 0 ? 'down' : 'up');
  };

  return (
    <GameShell title="Jungle Snake">
      <div className="jjg-pills">
        <span className="jjg-pill">🍎 Fruits: {score}</span>
        <span className="jjg-pill jjg-pill--gold">🏆 Best: {best}</span>
      </div>

      <div className="jjg-board-wrap" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <canvas
          ref={canvasRef}
          className="jjg-canvas"
          width={COLS * CELL}
          height={ROWS * CELL}
          role="img"
          aria-label="Jungle Snake game board"
        />

        {status === 'ready' && (
          <div className="jjg-overlay">
            <div className="jjg-card">
              <h2>Ready, explorer?</h2>
              <p>Gobble the fruit. Don&apos;t hit the walls or your own tail!</p>
              <button type="button" className="jjg-btn" onClick={startGame}>
                Start
              </button>
            </div>
          </div>
        )}

        {status === 'paused' && (
          <div className="jjg-overlay">
            <div className="jjg-card">
              <h2>Paused</h2>
              <button type="button" className="jjg-btn" onClick={togglePause}>
                Keep playing
              </button>
            </div>
          </div>
        )}

        {status === 'over' && (
          <div className="jjg-overlay">
            <div className="jjg-card">
              <h2>{score > 0 ? 'Nice slithering!' : 'Oops!'}</h2>
              <p>
                You ate {score} {score === 1 ? 'fruit' : 'fruits'}.
              </p>
              {earned > 0 && <p className="jjg-earned">+{earned} ⭐</p>}
              <button type="button" className="jjg-btn" onClick={startGame}>
                Play again
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="jjg-btn-row">
        <button
          type="button"
          className="jjg-btn jjg-btn--light"
          onClick={togglePause}
          disabled={status !== 'playing' && status !== 'paused'}
        >
          {status === 'paused' ? 'Keep playing' : 'Pause'}
        </button>
      </div>

      <div className="jjg-dpad" aria-label="Steering buttons">
        <button type="button" className="up" aria-label="Go up" onClick={() => pressDirection('up')}>▲</button>
        <button type="button" className="left" aria-label="Go left" onClick={() => pressDirection('left')}>◀</button>
        <button type="button" className="down" aria-label="Go down" onClick={() => pressDirection('down')}>▼</button>
        <button type="button" className="right" aria-label="Go right" onClick={() => pressDirection('right')}>▶</button>
      </div>
    </GameShell>
  );
}
