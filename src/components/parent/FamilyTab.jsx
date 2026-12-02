import { useState } from 'react';
import { ensureDemoUsers } from '../../utils/demoUsers';
import {
  AVATARS,
  addChild,
  resetAll,
  setActiveChild,
  useFamily,
} from '../../utils/family';

/**
 * Family code, children, and a demo reset.
 */
export default function FamilyTab() {
  const state = useFamily();
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [message, setMessage] = useState('');

  const handleAddChild = (event) => {
    event.preventDefault();
    if (!nickname.trim()) return;
    const child = addChild({ nickname, avatar });
    if (child) {
      setMessage(`Added ${child.nickname}.`);
      setNickname('');
    }
  };

  const handleReset = () => {
    if (window.confirm('Clear all family data on this device? This cannot be undone.')) {
      resetAll();
      ensureDemoUsers();
    }
  };

  if (!state.family) {
    return (
      <section className="pz-card">
        <h2>Family</h2>
        <p>Set up a family first.</p>
      </section>
    );
  }

  return (
    <section className="pz-stack">
      <div className="pz-card">
        <h2>Family code</h2>
        <p className="pz-code" aria-label="Family code">
          {state.family.code}
        </p>
        <p className="pz-muted">Signed in as {state.family.email}</p>
      </div>

      <div className="pz-card">
        <h2>Children</h2>
        <ul className="pz-plain-list">
          {state.family.children.map((child) => (
            <li key={child.id}>
              <button
                type="button"
                className="pz-btn pz-btn--ghost pz-btn--small"
                aria-pressed={state.activeChildId === child.id}
                onClick={() => setActiveChild(child.id)}
              >
                {child.avatar} {child.nickname}
                {state.activeChildId === child.id ? ' (active)' : ''}
              </button>
            </li>
          ))}
        </ul>

        <form className="pz-form" onSubmit={handleAddChild}>
          <label>
            Add another child
            <input value={nickname} onChange={(e) => setNickname(e.target.value)} required />
          </label>
          <fieldset className="pz-avatars">
            <legend>Avatar</legend>
            {AVATARS.map((item) => (
              <button
                key={item}
                type="button"
                className="pz-avatar"
                aria-pressed={avatar === item}
                onClick={() => setAvatar(item)}
              >
                {item}
              </button>
            ))}
          </fieldset>
          {message && <p className="pz-note">{message}</p>}
          <button type="submit" className="pz-btn">
            Add child
          </button>
        </form>
      </div>

      <div className="pz-card">
        <h2>Demo tools</h2>
        <p className="pz-muted">Handy before a class presentation.</p>
        <button type="button" className="pz-btn pz-btn--danger" onClick={handleReset}>
          Reset all family data
        </button>
      </div>
    </section>
  );
}
