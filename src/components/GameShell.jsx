import { useNavigate } from 'react-router-dom';
import { MENU_PATH, setMuted, useMuted, useStars } from '../utils/jj';
import './GameShell.css';

// The shared frame for every game: Home button, game name, star total and a sound switch.
export default function GameShell({ title, children }) {
  const navigate = useNavigate();
  const stars = useStars();
  const muted = useMuted();

  return (
    <main className="jjg-page">
      <header className="jjg-header">
        <button
          type="button"
          className="jjg-round"
          onClick={() => navigate(MENU_PATH)}
          aria-label="Back to menu"
        >
          🏠
        </button>

        <div className="jjg-title">
          <span className="jjg-logo" aria-hidden="true">JJ</span>
          {title}
        </div>

        <div className="jjg-right">
          <span className="jjg-stars" aria-label={`${stars} stars collected`}>
            ⭐ {stars}
          </span>
          <button
            type="button"
            className="jjg-round"
            onClick={() => setMuted(!muted)}
            aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </div>
      </header>

      {children}
    </main>
  );
}
