import { useEffect, useState } from 'react';
import {
  suggestUsernames,
  updateChildUsername,
  useChildProfile,
} from '../utils/childProfile';
import './UsernameEditor.css';

/**
 * Reusable username editor for Avatar Select + Settings.
 */
export default function UsernameEditor({ onSaved, compact = false }) {
  const profile = useChildProfile();
  const [custom, setCustom] = useState(profile?.username || '');
  const [suggestions, setSuggestions] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setCustom(profile?.username || '');
  }, [profile?.username]);

  useEffect(() => {
    let alive = true;
    if (!profile?.avatarId) return undefined;
    suggestUsernames(profile.avatarId, 5).then((list) => {
      if (alive) setSuggestions(list);
    });
    return () => {
      alive = false;
    };
  }, [profile?.avatarId, profile?.username]);

  if (!profile) {
    return <p className="ue-empty">Pick an animal friend first to get a jungle name.</p>;
  }

  const save = async (username) => {
    setBusy(true);
    setMessage('');
    const result = await updateChildUsername(username);
    setBusy(false);
    if (!result.ok) {
      setMessage(result.reason || 'Could not save that name.');
      return;
    }
    setMessage('Saved!');
    setCustom(result.profile.username);
    onSaved?.(result.profile);
  };

  return (
    <div className={`ue ${compact ? 'ue--compact' : ''}`}>
      <p className="ue-current">
        Your jungle name: <strong>{profile.username}</strong>
      </p>

      <div className="ue-suggestions" role="group" aria-label="Suggested jungle names">
        {suggestions.map((name) => (
          <button
            key={name}
            type="button"
            className="ue-chip"
            disabled={busy}
            onClick={() => save(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <label className="ue-label">
        Or type your own
        <input
          type="text"
          value={custom}
          maxLength={18}
          onChange={(e) => setCustom(e.target.value)}
          disabled={busy}
        />
      </label>

      <button
        type="button"
        className="ue-save"
        disabled={busy || !custom.trim()}
        onClick={() => save(custom)}
      >
        Save username
      </button>

      {message && (
        <p className="ue-message" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
