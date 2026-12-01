import { useEffect, useMemo, useRef, useState } from 'react';
import GameShell from '../components/GameShell';
import { addStars, playPop, playSuccess } from '../utils/jj';
import { THEMES, THEME_KEYS } from '../data/wordSearchThemes';
import {
  DIFFICULTIES,
  generatePuzzle,
  hintCellFor,
  lineCells,
  matchSelection,
  starsForPuzzle,
} from '../utils/wordSearchLogic';
import './WordSearch.css';

const COLORS = ['#ffd166', '#9be7c4', '#ffadad', '#a0c4ff', '#d9bfff', '#ffc6ff', '#fdf29a', '#b7f0a5', '#ffb86b'];
const LEVEL_INFO = [
  { id: 'easy', icon: '🌱', text: '8×8 · 5 words · across and down' },
  { id: 'medium', icon: '🌿', text: '10×10 · 7 words · plus diagonals' },
  { id: 'hard', icon: '🌳', text: '12×12 · 9 words · every direction' },
];
const DEFAULT_MESSAGE = 'Drag across the letters, or tap the first and last letter.';

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function WordSearch() {
  const [theme, setTheme] = useState('surprise');
  const [levelKey, setLevelKey] = useState('easy');
  const [puzzle, setPuzzle] = useState(null);
  const [found, setFound] = useState([]);
  const [preview, setPreview] = useState([]);
  const [anchor, setAnchor] = useState(null);
  const [cursor, setCursor] = useState(null);
  const [hints, setHints] = useState(0);
  const [hintCell, setHintCell] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(false);
  const [earned, setEarned] = useState(0);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);

  const gridRef = useRef(null);
  const dragging = useRef(false);
  const startCell = useRef(null);
  const hintTimer = useRef(null);

  const begin = () => {
    const themeKey = theme === 'surprise' ? THEME_KEYS[Math.floor(Math.random() * THEME_KEYS.length)] : theme;
    const p = generatePuzzle(THEMES[themeKey].words, levelKey);
    setPuzzle({ ...p, themeKey });
    setFound([]);
    setPreview([]);
    setAnchor(null);
    setCursor(null);
    setHints(0);
    setHintCell(null);
    setSeconds(0);
    setDone(false);
    setEarned(0);
    setMessage(DEFAULT_MESSAGE);
  };

  // Count-up timer (no countdown, so there is no pressure).
  useEffect(() => {
    if (!puzzle || done) return undefined;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [puzzle, done]);

  useEffect(() => () => clearTimeout(hintTimer.current), []);

  const foundMap = useMemo(() => {
    const m = new Map();
    found.forEach((f) => f.cells.forEach(([r, c]) => m.set(`${r},${c}`, f.color)));
    return m;
  }, [found]);

  const previewSet = useMemo(() => new Set(preview.map(([r, c]) => `${r},${c}`)), [preview]);

  /* ---------- Picking letters ---------- */

  const finishSelection = (a, b) => {
    const cells = lineCells(a, b, puzzle.size);
    const word = matchSelection(puzzle.grid, cells, puzzle.words, found.map((f) => f.word));
    if (!word) {
      setMessage('Not on the list. Try another line!');
      return;
    }
    const entry = { word, cells, color: COLORS[found.length % COLORS.length] };
    const nextFound = [...found, entry];
    setFound(nextFound);

    if (nextFound.length === puzzle.words.length) {
      const stars = starsForPuzzle(levelKey, hints);
      addStars(stars);
      setEarned(stars);
      setDone(true);
      setMessage('You found them all! 🎉');
      playSuccess();
    } else {
      const left = puzzle.words.length - nextFound.length;
      setMessage(`Found ${word}! ${left} to go.`);
      playPop();
    }
  };

  const cellFromEvent = (event) => {
    const rect = gridRef.current.getBoundingClientRect();
    const n = puzzle.size;
    const clamp = (v) => Math.min(n - 1, Math.max(0, v));
    return {
      r: clamp(Math.floor(((event.clientY - rect.top) / rect.height) * n)),
      c: clamp(Math.floor(((event.clientX - rect.left) / rect.width) * n)),
    };
  };

  const onPointerDown = (event) => {
    if (done) return;
    setCursor(null);
    const cell = cellFromEvent(event);

    if (anchor) {
      // Second tap of the tap-tap method
      if (anchor.r === cell.r && anchor.c === cell.c) {
        setAnchor(null);
        setPreview([]);
      } else {
        finishSelection(anchor, cell);
        setAnchor(null);
        setPreview([]);
      }
      return;
    }
    dragging.current = true;
    startCell.current = cell;
    setPreview([[cell.r, cell.c]]);
    gridRef.current.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event) => {
    if (done) return;
    if (dragging.current) {
      setPreview(lineCells(startCell.current, cellFromEvent(event), puzzle.size));
    } else if (anchor) {
      setPreview(lineCells(anchor, cellFromEvent(event), puzzle.size)); // mouse hover preview
    }
  };

  const onPointerUp = (event) => {
    if (!dragging.current) return;
    dragging.current = false;
    const start = startCell.current;
    const end = cellFromEvent(event);
    if (start.r === end.r && start.c === end.c) {
      setAnchor(start); // it was a tap: wait for the second tap
      setPreview([[start.r, start.c]]);
      setMessage('Now tap the last letter of the word.');
    } else {
      finishSelection(start, end);
      setPreview([]);
    }
  };

  // Keyboard: arrows move, Space or Enter starts and ends a word, Escape cancels.
  const onKeyDown = (event) => {
    if (done) return;
    const n = puzzle.size;
    const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (moves[event.key]) {
      event.preventDefault();
      if (!cursor) {
        setCursor({ r: 0, c: 0 });
        return;
      }
      const [dr, dc] = moves[event.key];
      const next = {
        r: Math.min(n - 1, Math.max(0, cursor.r + dr)),
        c: Math.min(n - 1, Math.max(0, cursor.c + dc)),
      };
      setCursor(next);
      setPreview(anchor ? lineCells(anchor, next, n) : []);
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      const cur = cursor || { r: 0, c: 0 };
      setCursor(cur);
      if (!anchor) {
        setAnchor(cur);
        setPreview([[cur.r, cur.c]]);
        setMessage('Move to the last letter, then press Space.');
      } else {
        if (anchor.r !== cur.r || anchor.c !== cur.c) finishSelection(anchor, cur);
        setAnchor(null);
        setPreview([]);
      }
    } else if (event.key === 'Escape') {
      setAnchor(null);
      setPreview([]);
    }
  };

  const giveHint = () => {
    if (done) return;
    const target = hintCellFor(puzzle.placements, found.map((f) => f.word));
    if (!target) return;
    setHints(hints + 1);
    setHintCell(target);
    setMessage('The glowing letter is the first letter of a hidden word.');
    clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setHintCell(null), 2500);
  };

  /* ---------- Setup screen ---------- */
  if (!puzzle) {
    return (
      <GameShell title="Word Search">
        <h1 className="jjg-heading">Find the words!</h1>
        <p className="jjg-sub">Pick a theme and a level, then hunt for the hidden words.</p>

        <div className="jjw-chips" role="group" aria-label="Theme">
          {[...THEME_KEYS, 'surprise'].map((k) => (
            <button
              key={k}
              type="button"
              className={`jjw-chip${theme === k ? ' is-on' : ''}`}
              onClick={() => setTheme(k)}
              aria-pressed={theme === k}
            >
              <span aria-hidden="true">{k === 'surprise' ? '🎲' : THEMES[k].icon}</span>{' '}
              {k === 'surprise' ? 'Surprise me' : THEMES[k].label}
            </button>
          ))}
        </div>

        <div className="jjg-modes">
          {LEVEL_INFO.map((l) => (
            <button
              key={l.id}
              type="button"
              className={`jjg-mode${levelKey === l.id ? ' jjw-picked' : ''}`}
              onClick={() => setLevelKey(l.id)}
              aria-pressed={levelKey === l.id}
            >
              <span className="jjg-mode-icon" aria-hidden="true">{l.icon}</span>
              <div>
                <strong>{DIFFICULTIES[l.id].label}</strong>
                <span>{l.text}</span>
              </div>
            </button>
          ))}
        </div>

        <button type="button" className="jjg-btn" onClick={begin}>Start</button>
      </GameShell>
    );
  }

  /* ---------- Play screen ---------- */
  const foundWords = found.map((f) => f.word);
  const theme_ = THEMES[puzzle.themeKey];

  return (
    <GameShell title="Word Search">
      <div className="jjg-pills">
        <span className="jjg-pill">{theme_.icon} {theme_.label}</span>
        <span className="jjg-pill">⏱ {fmtTime(seconds)}</span>
        <span className="jjg-pill jjg-pill--gold">
          Found {found.length} / {puzzle.words.length}
        </span>
      </div>

      <div
        ref={gridRef}
        className="jjw-grid"
        style={{ '--n': puzzle.size }}
        role="group"
        aria-label="Word search letters. Use the arrow keys to move and Space to start and end a word."
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onKeyDown={onKeyDown}
      >
        {puzzle.grid.map((row, r) =>
          row.map((letter, c) => {
            const k = `${r},${c}`;
            const color = foundMap.get(k);
            const cls = [
              'jjw-cell',
              color && 'is-found',
              previewSet.has(k) && 'is-preview',
              hintCell && hintCell[0] === r && hintCell[1] === c && 'is-hint',
              cursor && cursor.r === r && cursor.c === c && 'is-cursor',
              anchor && anchor.r === r && anchor.c === c && 'is-anchor',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <div key={k} className={cls} style={color ? { '--found': color } : undefined}>
                {letter}
              </div>
            );
          }),
        )}
      </div>

      <p className="jjg-status" aria-live="polite">{message}</p>

      <ul className="jjw-words" aria-label="Words to find">
        {puzzle.words.map((w) => (
          <li key={w} className={foundWords.includes(w) ? 'is-found' : ''}>
            {foundWords.includes(w) ? '✓ ' : ''}{w}
          </li>
        ))}
      </ul>

      {done ? (
        <div className="jjg-card">
          <h2>🎉 All found!</h2>
          <p>Time: {fmtTime(seconds)}{hints > 0 ? ` · ${hints} ${hints === 1 ? 'hint' : 'hints'}` : ''}</p>
          <p className="jjg-earned">+{earned} ⭐</p>
          <div className="jjg-btn-row">
            <button type="button" className="jjg-btn" onClick={begin}>Play again</button>
            <button type="button" className="jjg-btn jjg-btn--light" onClick={() => setPuzzle(null)}>
              Change theme
            </button>
          </div>
        </div>
      ) : (
        <div className="jjg-btn-row">
          <button type="button" className="jjg-btn jjg-btn--light" onClick={giveHint}>
            💡 Hint (−1 ⭐)
          </button>
          <button type="button" className="jjg-btn jjg-btn--light" onClick={() => setPuzzle(null)}>
            Change theme
          </button>
        </div>
      )}
    </GameShell>
  );
}
