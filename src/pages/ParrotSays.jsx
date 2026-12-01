import { useCallback, useEffect, useRef, useState } from 'react';
import GameShell from '../components/GameShell';
import { addStars, getBest, playOops, playSuccess, playTone, saveBest } from '../utils/jj';

// Each tile has a picture AND a colour AND its own sound, so nobody has to rely on colour alone.
const TILES = [
  { id: 0, label: 'Leaf', icon: '🍃', note: 262, tone: 'leaf' },
  { id: 1, label: 'Sun', icon: '☀️', note: 330, tone: 'sun' },
  { id: 2, label: 'Berry', icon: '🍓', note: 392, tone: 'berry' },
  { id: 3, label: 'Drop', icon: '💧', note: 523, tone: 'drop' },
];

const BEST_KEY = 'jj_parrot_best';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const randomTile = () => Math.floor(Math.random() * TILES.length);

export default function ParrotSays() {
  const [phase, setPhase] = useState('idle'); // idle | showing | listening | over
  const [active, setActive] = useState(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => getBest(BEST_KEY));
  const [earned, setEarned] = useState(0);
  const [message, setMessage] = useState('Press Start, then copy the parrot!');

  const sequence = useRef([]);
  const position = useRef(0);
  const run = useRef(0); // changes whenever a new round starts, so old timers stop themselves

  // Replay the whole pattern so far, then hand over to the player.
  const showSequence = useCallback(async () => {
    const id = (run.current += 1);
    setPhase('showing');
    setMessage('Watch the parrot…');
    await wait(700);
    if (id !== run.current) return;

    const gap = Math.max(260, 560 - sequence.current.length * 25);
    for (const tile of sequence.current) {
      setActive(tile);
      playTone(TILES[tile].note, (gap / 1000) * 0.9, 'triangle', 0.2);
      await wait(gap);
      if (id !== run.current) return;
      setActive(null);
      await wait(160);
      if (id !== run.current) return;
    }

    position.current = 0;
    setPhase('listening');
    setMessage('Your turn!');
  }, []);

  const startGame = () => {
    sequence.current = [randomTile()];
    setScore(0);
    setEarned(0);
    showSequence();
  };

  // Stop any running timers if the player leaves the page.
  useEffect(() => {
    const current = run;
    return () => {
      current.current += 1;
    };
  }, []);

  const handleTile = useCallback(
    async (id) => {
      if (phase !== 'listening') return;

      setActive(id);
      playTone(TILES[id].note, 0.25, 'triangle', 0.2);
      setTimeout(() => setActive(null), 240);

      if (id !== sequence.current[position.current]) {
        // Wrong tile: the round is over.
        run.current += 1;
        const rounds = sequence.current.length - 1;
        const stars = Math.min(8, rounds);
        addStars(stars);
        if (saveBest(BEST_KEY, rounds)) setBest(rounds);
        setEarned(stars);
        setScore(rounds);
        setPhase('over');
        setMessage('Oops! Not that one.');
        playOops();
        return;
      }

      position.current += 1;
      if (position.current === sequence.current.length) {
        // Whole pattern copied: add one more and go again.
        const myRun = (run.current += 1);
        setScore(sequence.current.length);
        setPhase('showing');
        setMessage('Great job! 🎉');
        setTimeout(playSuccess, 300);
        await wait(1100);
        if (myRun !== run.current) return;
        sequence.current = [...sequence.current, randomTile()];
        showSequence();
      }
    },
    [phase, showSequence],
  );

  // Keys 1 to 4 also work on a computer keyboard.
  useEffect(() => {
    const onKey = (event) => {
      const index = Number(event.key) - 1;
      if (index >= 0 && index < TILES.length) handleTile(index);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleTile]);

  return (
    <GameShell title="Parrot Says">
      <div className="jjg-pills">
        <span className="jjg-pill">🎯 Rounds: {score}</span>
        <span className="jjg-pill jjg-pill--gold">🏆 Best: {best}</span>
      </div>

      <div className="jjg-parrot">
        <span className="jjg-parrot-face" aria-hidden="true">🦜</span>
        <p className="jjg-bubble" aria-live="polite">{message}</p>
      </div>

      <div className="jjg-tiles">
        {TILES.map((tile) => (
          <button
            key={tile.id}
            type="button"
            className={`jjg-tile jjg-tile--${tile.tone}${active === tile.id ? ' is-active' : ''}`}
            onClick={() => handleTile(tile.id)}
            aria-label={`${tile.label} tile, key ${tile.id + 1}`}
          >
            <span aria-hidden="true">{tile.icon}</span>
            <span>{tile.label}</span>
          </button>
        ))}
      </div>

      {(phase === 'idle' || phase === 'over') && (
        <div className="jjg-card">
          {phase === 'over' && (
            <>
              <h2>{score > 0 ? 'Great memory!' : 'Good try!'}</h2>
              <p>You copied {score} {score === 1 ? 'round' : 'rounds'}.</p>
              {earned > 0 && <p className="jjg-earned">+{earned} ⭐</p>}
            </>
          )}
          {phase === 'idle' && <p>Watch the pattern, then tap the same tiles in the same order.</p>}
          <button type="button" className="jjg-btn" onClick={startGame}>
            {phase === 'over' ? 'Play again' : 'Start'}
          </button>
        </div>
      )}
    </GameShell>
  );
}
