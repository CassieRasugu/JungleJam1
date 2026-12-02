import { Link, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import UsernameEditor from '../components/UsernameEditor';
import { getAvatar } from '../data/avatars';
import {
  getGuardianEmailForActiveChild,
  signOutChild,
  useChildProfile,
} from '../utils/childProfile';
import './ChildSettings.css';

/**
 * Child settings: avatar, username, parent email (if set up), change username.
 */
function ChildSettings() {
  const navigate = useNavigate();
  const profile = useChildProfile();
  const avatar = profile ? getAvatar(profile.avatarId) : null;
  const parentEmail = getGuardianEmailForActiveChild();

  const handleSignOut = () => {
    signOutChild();
    navigate('/');
  };

  return (
    <div className="settings-page page-enter">
      <header className="settings-page__top">
        <Logo shape="rounded" />
        <div className="settings-page__nav-links">
          <Link to="/profile" className="settings-page__back">
            ← My Profile
          </Link>
          <Link to="/menu" className="settings-page__back">
            Menu
          </Link>
        </div>
      </header>

      <main className="settings-page__main">
        <h1>My Jungle Settings</h1>

        {!profile ? (
          <section className="settings-card">
            <p>You have not picked an animal friend yet.</p>
            <Link to="/avatar" className="settings-cta">
              Choose my avatar
            </Link>
          </section>
        ) : (
          <>
            <section className="settings-card settings-card--profile">
              {avatar && (
                <img
                  src={avatar.image}
                  alt={avatar.name}
                  className="settings-avatar"
                />
              )}
              <div>
                <p className="settings-label">Jungle name</p>
                <p className="settings-value">{profile.username}</p>
                <p className="settings-label">Animal friend</p>
                <p className="settings-value">{avatar?.name || profile.avatarId}</p>
                <p className="settings-label">Parent email</p>
                <p className="settings-value">
                  {parentEmail || 'Not set up yet — ask a grown-up in Parent Zone'}
                </p>
              </div>
            </section>

            <section className="settings-card">
              <h2>Change username</h2>
              <p>Pick a suggestion or type a new jungle name. Your animal friend stays the same.</p>
              <UsernameEditor />
            </section>

            <section className="settings-card">
              <h2>Sign out</h2>
              <p>Sign out and go back to the homepage. You can pick an avatar again to play.</p>
              <button type="button" className="settings-cta" onClick={handleSignOut}>
                Sign out
              </button>
            </section>

            <section className="settings-card">
              <h2>Want a different animal?</h2>
              <Link to="/avatar" className="settings-link">
                Change my animal friend
              </Link>
            </section>

            {!parentEmail && (
              <section className="settings-card">
                <h2>Need a grown-up?</h2>
                <p>Ask a parent to become your guardian so they can approve Wish Box treats.</p>
                <Link to="/parent-zone?setup=1" className="settings-link">
                  Call a grown-up (Parent Zone)
                </Link>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default ChildSettings;
