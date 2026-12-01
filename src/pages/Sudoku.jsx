import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import GameShell from '../components/GameShell';
import { addStars, playOops, playPop, playSuccess } from '../utils/jj';
import { LEVELS, findConflicts, generatePuzzle, isFull, isSolved, sameBox } from '../utils/sudokuLogic';
import './Sudoku.css';

const ANIMALS = ['🐒', '🦜', '🐯', '🐍', '🐘', '🦓', '🦒', '🐊', '🦥'];
const LEVEL_INFO = [
  { id: 'easy', icon: '🌱', text: '4×4 board · numbers 1 to 4' },
  { id: 'medium', icon: '🌿', text: '6×6 board · numbers 1 to 6' },
  { id: 'hard', icon: '🌳', text: '9×9 board · classic Sudoku' },
];
const key = (r, c) => `${r},${c}`;

export default function Sudoku() {
  const [levelKey, setLevelKey] = useState(null);
  const [game, setGame] = useState(null); // { puzzle, solution }
  const [values, setValues] = useState([]);
  const [notes, setNotes] = useState({});
  const [selected, setSelected] = useState(null);
  const [notesMode, setNotesMode] = useState(false);
  const [useAnimals, setUseAnimals] = useState(false);
  const [hints, setHints] = useState(0);
  const [wrongCells, setWrongCells] = useState([]);
  const [solved, setSolved] = useState(false);
  const [earned, setEarned] = useState(0);
  const [message, setMessage] = useState('');
  const wrongTimer = useRef(null);

  const level = levelKey ? LEVELS[levelKey] : null;
  const face = (v) => (useAnimals ? ANIMALS[v - 1] : String(v));

  const start = useCallback((k) => {
    const g = generatePuzzle(k);
    setLevelKey(k);
    setGame(g);
    setValues(g.puzzle.map((row) => [...row]));
    setNotes({});
    setSelected(null);
    setNotesMode(false);
    setHints(0);
    setWrongCells([]);
    setSolved(false);
    setEarned(0);
    setMessage('');
  }, []);

  const conflicts = useMemo(
    () => (level && values.length ? findConflicts(values, level) : new Set()),
    [values, level],
  );

  useEffect(() => () => clearTimeout(wrongTimer.current), []);

  /* ---------- Actions ---------- */

  const checkFinish = (nextValues, hintsNow) => {
    if (!isFull(nextValues)) return;
    if (isSolved(nextValues, game.solution)) {
      const stars = Math.max(1, level.stars - hintsNow);
      addStars(stars);
      setEarned(stars);
      setSolved(true);
      setMessage('');
      playSuccess();
    } else {
      setMessage('Every square is filled, but some clash. Fix the red dashed squares!');
      playOops();
    }
  };

  const clearPeerNotes = (prevNotes, r, c, v) => {
    const next = { ...prevNotes };
    delete next[key(r, c)];
    if (v) {
      for (let rr = 0; rr < level.size; rr += 1) {
        for (let cc = 0; cc < level.size; cc += 1) {
          const peer = rr === r || cc === c || sameBox(r, c, rr, cc, level);
          const list = next[key(rr, cc)];
          if (peer && list && list.includes(v)) next[key(rr, cc)] = list.filter((n) => n !== v);
        }
      }
    }
    return next;
  };

  const enter = (v) => {
    if (!selected || solved) return;
    const { r, c } = selected;
    if (game.puzzle[r][c] !== 0) return;

    if (notesMode) {
      if (values[r][c] !== 0) {
        setMessage('Erase the number first to add notes.');
        return;
      }
      const current = notes[key(r, c)] || [];
      const next = current.includes(v) ? current.filter((n) => n !== v) : [...current, v].sort();
      setNotes({ ...notes, [key(r, c)]: next });
      return;
    }

    const next = values.map((row) => [...row]);
    next[r][c] = values[r][c] === v ? 0 : v; // pressing the same number again clears it
    setValues(next);
    setNotes((prevNotes) => clearPeerNotes(prevNotes, r, c, next[r][c]));
    setWrongCells([]);
    setMessage('');
    playPop();
    checkFinish(next, hints);
  };

  const erase = () => {
    if (!selected || solved) return;
    const { r, c } = selected;
    if (game.puzzle[r][c] !== 0) return;
    const next = values.map((row) => [...row]);
    next[r][c] = 0;
    setValues(next);
    setNotes((prevNotes) => clearPeerNotes(prevNotes, r, c, 0));
    setWrongCells([]);
  };

  const giveHint = () => {
    if (solved) return;
    let target = null;
    if (
      selected &&
      game.puzzle[selected.r][selected.c] === 0 &&
      values[selected.r][selected.c] !== game.solution[selected.r][selected.c]
    ) {
      target = selected;
    } else {
      const open = [];
      values.forEach((row, r) =>
        row.forEach((v, c) => {
          if (game.puzzle[r][c] === 0 && v !== game.solution[r][c]) open.push({ r, c });
        }),
      );
      if (open.length) target = open[Math.floor(Math.random() * open.length)];
    }
    if (!target) return;

    const { r, c } = target;
    const next = values.map((row) => [...row]);
    next[r][c] = game.solution[r][c];
    setValues(next);
    setNotes((prevNotes) => clearPeerNotes(prevNotes, r, c, next[r][c]));
    setSelected(target);
    setHints(hints + 1);
    setWrongCells([]);
    setMessage('Hint used! Hints lower your star reward a little.');
    playPop();
    checkFinish(next, hints + 1);
  };

  const checkMistakes = () => {
    if (solved) return;
    const wrong = [];
    values.forEach((row, r) =>
      row.forEach((v, c) => {
        if (game.puzzle[r][c] === 0 && v !== 0 && v !== game.solution[r][c]) wrong.push(key(r, c));
      }),
    );
    clearTimeout(wrongTimer.current);
    if (!wrong.length) {
      setMessage('Looking good so far! 🌟');
      return;
    }
    setWrongCells(wrong);
    setMessage(`${wrong.length} ${wrong.length === 1 ? 'square is' : 'squares are'} not right yet.`);
    wrongTimer.current = setTimeout(() => setWrongCells([]), 3000);
  };

  /* ---------- Keyboard ---------- */
  useEffect(() => {
    if (!level || solved) return undefined;
    const onKey = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const n = Number(event.key);
      if (n >= 1 && n <= level.size) {
        event.preventDefault();
        enter(n);
        return;
      }
      const arrows = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
      if (arrows[event.key]) {
        event.preventDefault();
        const base = selected || { r: 0, c: 0 };
        const [dr, dc] = selected ? arrows[event.key] : [0, 0];
        setSelected({
          r: Math.min(level.size - 1, Math.max(0, base.r + dr)),
          c: Math.min(level.size - 1, Math.max(0, base.c + dc)),
        });
      } else if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
        event.preventDefault();
        erase();
      } else if (event.key === 'n' || event.key === 'N') {
        setNotesMode((m) => !m);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  /* ---------- Level picker ---------- */
  if (!levelKey) {
    return (
      <GameShell title="Sudoku">
        <h1 className="jjg-heading">Pick your puzzle</h1>
        <p className="jjg-sub">
          Fill the board so every row, column and box has each number once. No guessing needed!
        </p>
        <div className="jjg-modes">
          {LEVEL_INFO.map((l) => (
            <button key={l.id} type="button" className="jjg-mode" onClick={() => start(l.id)}>
              <span className="jjg-mode-icon" aria-hidden="true">{l.icon}</span>
              <div>
                <strong>{LEVELS[l.id].label}</strong>
                <span>{l.text}</span>
              </div>
            </button>
          ))}
        </div>
      </GameShell>
    );
  }

  /* ---------- Board ---------- */
  const { size, boxR, boxC } = level;
  const selVal = selected ? values[selected.r][selected.c] : 0;
  const numbers = Array.from({ length: size }, (_, i) => i + 1);

  return (
    <GameShell title="Sudoku">
      <div className="jjg-pills">
        <span className="jjg-pill">{level.label}</span>
        <span className="jjg-pill jjg-pill--gold">💡 Hints: {hints}</span>
        <button
          type="button"
          className="jjs-toggle"
          onClick={() => setUseAnimals(!useAnimals)}
          aria-pressed={useAnimals}
        >
          {useAnimals ? '🔢 Show numbers' : '🐒 Show animals'}
        </button>
      </div>

      <div className="jjs-board" style={{ '--n': size }} role="group" aria-label="Sudoku board">
        {values.map((row, r) =>
          row.map((v, c) => {
            const k = key(r, c);
            const given = game.puzzle[r][c] !== 0;
            const isSel = selected && selected.r === r && selected.c === c;
            const isPeer =
              selected && !isSel && (selected.r === r || selected.c === c || sameBox(selected.r, selected.c, r, c, level));
            const isSame = selVal !== 0 && v === selVal && !isSel;
            const cls = [
              'jjs-cell',
              given && 'is-given',
              isSel && 'is-selected',
              isPeer && 'is-peer',
              isSame && 'is-same',
              conflicts.has(k) && 'is-conflict',
              wrongCells.includes(k) && 'is-wrong',
              (c + 1) % boxC === 0 && c < size - 1 && 'box-r',
              (r + 1) % boxR === 0 && r < size - 1 && 'box-b',
            ]
              .filter(Boolean)
              .join(' ');
            const noteList = notes[k] || [];
            return (
              <button
                key={k}
                type="button"
                className={cls}
                onClick={() => setSelected({ r, c })}
                aria-label={`Row ${r + 1}, column ${c + 1}, ${v ? v : 'empty'}${given ? ', given' : ''}`}
              >
                {v ? (
                  face(v)
                ) : noteList.length ? (
                  <span className="jjs-notes" style={{ '--nc': boxC }}>
                    {numbers.map((n) => (
                      <span key={n}>{noteList.includes(n) ? face(n) : ''}</span>
                    ))}
                  </span>
                ) : null}
              </button>
            );
          }),
        )}
      </div>

      <p className="jjg-status" aria-live="polite">{message}</p>

      {solved ? (
        <div className="jjg-card">
          <h2>🎉 Solved!</h2>
          {hints > 0 && <p>You used {hints} {hints === 1 ? 'hint' : 'hints'}.</p>}
          <p className="jjg-earned">+{earned} ⭐</p>
          <div className="jjg-btn-row">
            <button type="button" className="jjg-btn" onClick={() => start(levelKey)}>New puzzle</button>
            <button type="button" className="jjg-btn jjg-btn--light" onClick={() => setLevelKey(null)}>
              Change level
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="jjs-pad" style={{ '--k': size === 9 ? 5 : size }} role="group" aria-label="Number pad">
            {numbers.map((n) => (
              <button key={n} type="button" onClick={() => enter(n)} aria-label={`Put ${n}`}>
                {face(n)}
              </button>
            ))}
          </div>

          <div className="jjg-btn-row jjs-tools">
            <button type="button" className="jjg-btn jjg-btn--light" onClick={erase}>⌫ Erase</button>
            <button
              type="button"
              className={`jjg-btn jjg-btn--light${notesMode ? ' is-on' : ''}`}
              onClick={() => setNotesMode(!notesMode)}
              aria-pressed={notesMode}
            >
              ✏️ Notes {notesMode ? 'on' : 'off'}
            </button>
            <button type="button" className="jjg-btn jjg-btn--light" onClick={checkMistakes}>✔ Check</button>
            <button type="button" className="jjg-btn jjg-btn--light" onClick={giveHint}>💡 Hint</button>
          </div>

          <button type="button" className="jjs-link" onClick={() => setLevelKey(null)}>
            Change level
          </button>
        </>
      )}
    </GameShell>
  );
}
