import { useEffect, useState } from 'react';
import {
  AVATARS,
  createFamily,
  lockSecondsLeft,
  parentLogin,
} from '../../utils/family';
import {
  getChildProfile,
  linkProfileToFamily,
} from '../../utils/childProfile';

/**
 * First-time Parent Zone set-up: email, PIN, and first child profile.
 * Can become guardian for the explorer who is currently playing.
 */
export function ParentSetup() {
  const activeChild = getChildProfile();
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [nickname, setNickname] = useState(
    activeChild?.displayName || activeChild?.username || '',
  );
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [linkCurrent, setLinkCurrent] = useState(Boolean(activeChild));
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || pin.length < 4 || !nickname.trim()) {
      setError('Please fill in email, a 4+ digit PIN, and a nickname.');
      return;
    }

    const result = createFamily({
      email,
      pin,
      nickname,
      avatar,
      childId: linkCurrent && activeChild ? activeChild.id : null,
    });

    if (!result?.ok) {
      if (result?.reason === 'exists') {
        setError('That email already has a family on this device. Sign in instead.');
      } else {
        setError('Could not create the family. Please try again.');
      }
      return;
    }

    if (linkCurrent && activeChild) {
      linkProfileToFamily(activeChild.id, {
        familyId: result.family.id,
        parentEmail: result.family.email,
        displayName: nickname.trim(),
      });
    }
  };

  return (
    <section className="pz-card">
      <h1>Welcome, grown-up!</h1>
      <p>
        Become a guardian for a Jungle Jam explorer. This stays on this device for the
        prototype.
      </p>

      <form className="pz-form" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
            placeholder="you@example.com"
          />
        </label>

        <label>
          PIN (at least 4 digits)
          <input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            autoComplete="new-password"
            required
            minLength={4}
          />
        </label>

        {activeChild && (
          <label className="pz-check">
            <input
              type="checkbox"
              checked={linkCurrent}
              onChange={(e) => setLinkCurrent(e.target.checked)}
            />
            Become guardian for <strong>{activeChild.displayName || activeChild.username}</strong>
            {' '}(keeps their Wish Box)
          </label>
        )}

        <label>
          Child’s nickname
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            required
          />
        </label>

        <fieldset className="pz-avatars">
          <legend>Pick an avatar</legend>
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

        {error && <p className="pz-error" role="alert">{error}</p>}

        <button type="submit" className="pz-btn">
          Create family
        </button>
      </form>
    </section>
  );
}

/**
 * Sign-in for a grown-up who already set up a family.
 */
export function ParentLogin() {
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [seconds, setSeconds] = useState(lockSecondsLeft());

  useEffect(() => {
    if (seconds <= 0) return undefined;
    const id = window.setInterval(() => setSeconds(lockSecondsLeft()), 500);
    return () => window.clearInterval(id);
  }, [seconds]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = parentLogin(email, pin);
    if (result.ok) {
      setError('');
      return;
    }
    if (result.reason === 'locked') {
      setSeconds(result.seconds || lockSecondsLeft());
      setError(`Too many tries. Wait ${result.seconds}s and try again.`);
      return;
    }
    if (result.reason === 'none') {
      setError('No family with that email is set up on this device yet.');
      return;
    }
    setError(`Wrong email or PIN. ${result.triesLeft} tries left.`);
  };

  return (
    <section className="pz-card">
      <h1>Parent sign-in</h1>
      <p>
        Demo: <strong>cassierasugu@gmail.com</strong> / PIN <strong>1234</strong> (Johnny &amp; Linda).
        Another family: <strong>jungle.demo@example.com</strong> / PIN <strong>2468</strong>.
      </p>

      <form className="pz-form" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
            disabled={seconds > 0}
          />
        </label>

        <label>
          PIN
          <input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            autoComplete="current-password"
            required
            disabled={seconds > 0}
          />
        </label>

        {error && <p className="pz-error" role="alert">{error}</p>}

        <button type="submit" className="pz-btn" disabled={seconds > 0}>
          {seconds > 0 ? `Locked (${seconds}s)` : 'Sign in'}
        </button>
      </form>
    </section>
  );
}
