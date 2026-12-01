import { useCallback, useEffect, useState } from 'react';
import GameShell from '../components/GameShell';
import { addStars, playOops, playPop, playSuccess } from '../utils/jj';
import { calcWinner, pickMove } from '../utils/ticTacToeLogic';

const PLAYERS = {
  X: { emoji: '🐒', name: 'Monkey' },
  O: { emoji: '🦜', name: 'Parrot' },
};

const MODES = [
  { id: 'friend', icon: '👫', title: 'Two players', text: 'Take turns on one screen' },
  { id: 'easy', icon: '🌱', title: 'Easy computer', text: 'A friendly warm-up' },
  { id: 'tricky', icon: '🐍', title: 'Tricky computer', text: 'It blocks you, so think ahead!' },
];

const emptyBoard = () => Array(9).fill(null);

export default function TicTacToe() {
  const [mode, setMode] = useState(null);
  const [board, setBoard] = useState(emptyBoard);
  const [turn, setTurn] = useState('X');
  const [result, setResult] = useState(null); // { player, line } | { draw: true }
  const [score, setScore] = useState({ X: 0, O: 0, D: 0 });
  const [earned, setEarned] = useState(0);

  const vsComputer = mode === 'easy' || mode === 'tricky';

  const play = useCallback(
    (index) => {
      if (result || board[index]) return;
      const next = board.slice();
      next[index] = turn;
      setBoard(next);

      const winner = calcWinner(next);
      if (winner) {
        setResult(winner);
        setScore((s) => ({ ...s, [winner.player]: s[winner.player] + 1 }));
        let stars = 0;
        if (mode === 'friend') stars = 1;
        else if (winner.player === 'X') stars = mode === 'tricky' ? 3 : 2;
        setEarned(stars);
        addStars(stars);
        if (mode === 'friend' || winner.player === 'X') playSuccess();
        else playOops();
      } else if (next.every(Boolean)) {
        setResult({ draw: true });
        setScore((s) => ({ ...s, D: s.D + 1 }));
        setEarned(1);
        addStars(1);
        playPop();
      } else {
        setTurn(turn === 'X' ? 'O' : 'X');
        playPop();
      }
    },
    [board, turn, result, mode],
  );

  // The parrot (computer) thinks for a moment, then moves.
  useEffect(() => {
    if (!vsComputer || result || turn !== 'O') return undefined;
    const timer = setTimeout(() => {
      const index = pickMove(board, mode);
      if (index !== null) play(index);
    }, 650);
    return () => clearTimeout(timer);
  }, [vsComputer, result, turn, board, mode, play]);

  const startMode = (id) => {
    setMode(id);
    setBoard(emptyBoard());
    setTurn('X');
    setResult(null);
    setEarned(0);
    setScore({ X: 0, O: 0, D: 0 });
  };

  const nextRound = () => {
    setBoard(emptyBoard());
    setTurn('X');
    setResult(null);
    setEarned(0);
  };

  const onCell = (index) => {
    if (vsComputer && turn === 'O') return;
    play(index);
  };

  /* ---------- Pick a mode ---------- */
  if (!mode) {
    return (
      <GameShell title="Tic-Tac-Toe">
        <h1 className="jjg-heading">Who are you playing?</h1>
        <p className="jjg-sub">Get three animals in a row to win.</p>
        <div className="jjg-modes">
          {MODES.map((m) => (
            <button key={m.id} type="button" className="jjg-mode" onClick={() => startMode(m.id)}>
              <span className="jjg-mode-icon" aria-hidden="true">{m.icon}</span>
              <div>
                <strong>{m.title}</strong>
                <span>{m.text}</span>
              </div>
            </button>
          ))}
        </div>
      </GameShell>
    );
  }

  /* ---------- Status message ---------- */
  let status;
  if (result?.draw) {
    status = 'A draw! Well played 🤝';
  } else if (result) {
    if (mode === 'friend') status = `${PLAYERS[result.player].name} wins! 🎉`;
    else status = result.player === 'X' ? 'You win! 🎉' : 'The Parrot wins this time!';
  } else if (mode === 'friend') {
    status = `${PLAYERS[turn].name}'s turn ${PLAYERS[turn].emoji}`;
  } else {
    status = turn === 'X' ? 'Your turn 🐒' : 'Parrot is thinking… 🦜';
  }

  const names = vsComputer ? { X: 'You', O: 'Parrot' } : { X: 'Monkey', O: 'Parrot' };

  return (
    <GameShell title="Tic-Tac-Toe">
      <div className="jjg-pills">
        <span className="jjg-pill">🐒 {names.X}: {score.X}</span>
        <span className="jjg-pill">🦜 {names.O}: {score.O}</span>
        <span className="jjg-pill jjg-pill--gold">🤝 Draws: {score.D}</span>
      </div>

      <p className="jjg-status" aria-live="polite">{status}</p>

      <div className="jjg-ttt">
        {board.map((cell, i) => {
          const isWin = result?.line?.includes(i);
          const row = Math.floor(i / 3) + 1;
          const col = (i % 3) + 1;
          return (
            <button
              key={i}
              type="button"
              className={`jjg-cell${isWin ? ' is-win' : ''}`}
              onClick={() => onCell(i)}
              disabled={Boolean(cell) || Boolean(result)}
              aria-label={`Row ${row}, column ${col}, ${cell ? PLAYERS[cell].name : 'empty'}`}
            >
              {cell ? PLAYERS[cell].emoji : ''}
            </button>
          );
        })}
      </div>

      {result && (
        <div className="jjg-card">
          {earned > 0 ? <p className="jjg-earned">+{earned} ⭐</p> : <p>Good try! Have another go.</p>}
          <div className="jjg-btn-row">
            <button type="button" className="jjg-btn" onClick={nextRound}>
              Play again
            </button>
            <button type="button" className="jjg-btn jjg-btn--light" onClick={() => setMode(null)}>
              Change game
            </button>
          </div>
        </div>
      )}

      {!result && (
        <button type="button" className="jjg-btn jjg-btn--light" onClick={() => setMode(null)}>
          Change game
        </button>
      )}
    </GameShell>
  );
}
