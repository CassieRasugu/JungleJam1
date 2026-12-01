import { useCallback, useEffect, useRef, useState } from 'react';
import GameShell from '../components/GameShell';
import { addStars, getBest, playOops, playPop, playSuccess, saveBest } from '../utils/jj';
import { addRandomTile, canMove, hasWon, highestTile, move, newGame } from '../utils/game2048Logic';
import './Game2048.css';

const BEST_KEY = 'jj_2048_best';

// Every tile has a picture AND a number, so it never depends on colour alone.
const FACES = {
  2: '🌱', 4: '🍃', 8: '🌿', 16: '🍌', 32: '🐒', 64: '🦜',
  128: '🐯', 256: '🐘', 512: '🦁', 1024: '🐊', 2048: '👑',
};

function starsFor(tile) {
  if (tile >= 2048) return 5;
  if (tile >= 1024) return 4;
  if (tile >= 512) return 3;
  if (tile >= 256) return 2;
  if (tile >= 128) return 1;
  return 0;
}

export default function Game2048() {
  const [board, setBoard] = useState(() => newGame());
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => getBest(BEST_KEY));
  const [prev, setPrev] = useState(null); // one step of undo
  const [status, setStatus] = useState('playing'); // playing | won | over
  const [keepGoing, setKeepGoing] = useState(false);
  const [earned, setEarned] = useState(0);
  const [spawn, setSpawn] = useState({ key: '', id: 0 });
  const awarded = useRef(false);
  const touchStart = useRef(null);

  // Stars are given once per game, based on the biggest tile reached.
  const settle = useCallback((finalBoard) => {
    if (awarded.current) return 0;
    awarded.current = true;
    const stars = starsFor(highestTile(finalBoard));
    addStars(stars);
    return stars;
  }, []);

  const slide = useCallback(
    (direction) => {
      if (status !== 'playing') return;
      const result = move(board, direction);
      if (!result.moved) return;

      const withTile = addRandomTile(result.board);
      let spawnKey = '';
      withTile.forEach((row, r) =>
        row.forEach((v, c) => {
          if (v !== 0 && result.board[r][c] === 0) spawnKey = `${r},${c}`;
        }),
      );

      const newScore = score + result.gained;
      setPrev({ board, score });
      setBoard(withTile);
      setScore(newScore);
      setSpawn((s) => ({ key: spawnKey, id: s.id + 1 }));
      if (saveBest(BEST_KEY, newScore)) setBest(newScore);
      if (result.gained > 0) playPop();

      if (!keepGoing && hasWon(withTile)) {
        setEarned(settle(withTile));
        setStatus('won');
        playSuccess();
      } else if (!canMove(withTile)) {
        setEarned(settle(withTile));
        setStatus('over');
        if (starsFor(highestTile(withTile)) > 0) playSuccess();
        else playOops();
      }
    },
    [board, score, status, keepGoing, settle],
  );

  const restart = useCallback(() => {
    settle(board); // a game you leave halfway still earns its stars
    awarded.current = false;
    const fresh = newGame();
    setBoard(fresh);
    setScore(0);
    setPrev(null);
    setStatus('playing');
    setKeepGoing(false);
    setEarned(0);
    setSpawn({ key: '', id: 0 });
  }, [board, settle]);

  const undo = () => {
    if (!prev) return;
    setBoard(prev.board);
    setScore(prev.score);
    setPrev(null);
    setStatus('playing');
  };

  // Keyboard: arrow keys or W A S D.
  useEffect(() => {
    const keys = {
      ArrowUp: 'up', w: 'up', W: 'up',
      ArrowDown: 'down', s: 'down', S: 'down',
      ArrowLeft: 'left', a: 'left', A: 'left',
      ArrowRight: 'right', d: 'right', D: 'right',
    };
    const onKey = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (keys[event.key]) {
        event.preventDefault();
        slide(keys[event.key]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slide]);

  // Swipe on the board (phones and tablets).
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
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 28) return;
    if (Math.abs(dx) > Math.abs(dy)) slide(dx > 0 ? 'right' : 'left');
    else slide(dy > 0 ? 'down' : 'up');
  };

  const top = highestTile(board);

  return (
    <GameShell title="Jungle 2048">
      <h1 className="jjg-heading">Merge the jungle!</h1>
      <p className="jjg-sub">Slide the tiles. When two matching ones touch, they join into a bigger one.</p>

      <div className="jjg-pills">
        <span className="jjg-pill">Score: {score}</span>
        <span className="jjg-pill jjg-pill--gold">🏆 Best: {best}</span>
        <span className="jjg-pill">Biggest: {top}</span>
      </div>

      <div className="jj48-wrap" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className="jj48-board" role="group" aria-label="2048 board">
          {board.map((row, r) =>
            row.map((v, c) => {
              const k = `${r},${c}`;
              const isNew = spawn.key === k;
              return (
                <div
                  key={isNew ? `${k}-n${spawn.id}` : k}
                  className={`jj48-cell${v ? ` jj48-t${v}` : ''}${isNew ? ' is-new' : ''}`}
                  aria-label={v ? `Tile ${v}` : 'Empty'}
                >
                  {v ? (
                    <>
                      <span className="jj48-face" aria-hidden="true">{FACES[v] || '👑'}</span>
                      <span className={`jj48-num${v >= 1024 ? ' small' : ''}`}>{v}</span>
                    </>
                  ) : null}
                </div>
              );
            }),
          )}
        </div>

        {status === 'won' && (
          <div className="jjg-overlay">
            <div className="jjg-card">
              <h2>👑 Jungle King!</h2>
              <p>You made the 2048 tile!</p>
              {earned > 0 && <p className="jjg-earned">+{earned} ⭐</p>}
              <div className="jjg-btn-row">
                <button
                  type="button"
                  className="jjg-btn"
                  onClick={() => {
                    setKeepGoing(true);
                    setStatus('playing');
                  }}
                >
                  Keep going
                </button>
                <button type="button" className="jjg-btn jjg-btn--light" onClick={restart}>
                  New game
                </button>
              </div>
            </div>
          </div>
        )}

        {status === 'over' && (
          <div className="jjg-overlay">
            <div className="jjg-card">
              <h2>No more moves!</h2>
              <p>Your biggest tile was {top}.</p>
              {earned > 0 ? <p className="jjg-earned">+{earned} ⭐</p> : <p>Reach 128 to earn a star.</p>}
              <div className="jjg-btn-row">
                <button type="button" className="jjg-btn" onClick={restart}>Play again</button>
                {prev && (
                  <button type="button" className="jjg-btn jjg-btn--light" onClick={undo}>
                    Undo
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="jjg-btn-row">
        <button type="button" className="jjg-btn jjg-btn--light" onClick={undo} disabled={!prev}>
          ↩ Undo
        </button>
        <button type="button" className="jjg-btn jjg-btn--light" onClick={restart}>
          New game
        </button>
      </div>

      <div className="jjg-dpad" aria-label="Move buttons">
        <button type="button" className="up" aria-label="Slide up" onClick={() => slide('up')}>▲</button>
        <button type="button" className="left" aria-label="Slide left" onClick={() => slide('left')}>◀</button>
        <button type="button" className="down" aria-label="Slide down" onClick={() => slide('down')}>▼</button>
        <button type="button" className="right" aria-label="Slide right" onClick={() => slide('right')}>▶</button>
      </div>
    </GameShell>
  );
}
