import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import UsernameEditor from '../components/UsernameEditor';
import { AVATARS, getAvatar } from '../data/avatars';
import {
  listChildProfiles,
  selectAvatarAndCreateProfile,
  switchChildProfile,
  useChildProfile,
} from '../utils/childProfile';
import './AvatarSelect.css';

const VIDEO_SRC = '/assets/videos/avatar-background.mp4';

/**
 * Child avatar selection — after homepage GO, before the menu.
 */
function AvatarSelect() {
  const navigate = useNavigate();
  const profile = useChildProfile();
  const savedProfiles = listChildProfiles();
  const [selectedId, setSelectedId] = useState(profile?.avatarId || null);
  const [busy, setBusy] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [preferReducedMotion, setPreferReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPreferReducedMotion(media.matches);
    update();
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    if (profile?.avatarId) setSelectedId(profile.avatarId);
  }, [profile?.avatarId]);

  const handleSelect = async (avatarId) => {
    setSelectedId(avatarId);
    setShowEditor(false);
    setBusy(true);
    // Signed out: start a fresh explorer. Signed in: update current explorer.
    await selectAvatarAndCreateProfile(avatarId, { forceNew: !profile });
    setBusy(false);
  };

  const handleContinueAs = (profileId) => {
    switchChildProfile(profileId);
    navigate('/menu');
  };

  const canContinue = Boolean(profile?.avatarId && profile?.username);

  return (
    <div className="avatar-page page-enter">
      <div className="avatar-page__bg" aria-hidden="true">
        {!preferReducedMotion && (
          <video
            className={`avatar-page__video ${videoReady ? 'is-ready' : ''}`}
            src={VIDEO_SRC}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onCanPlay={() => setVideoReady(true)}
            onError={() => setVideoReady(false)}
          />
        )}
        <div className="avatar-page__overlay" />
      </div>

      <div className="avatar-page__content">
        <header className="avatar-page__header">
          <Logo shape="rounded" />
          <h1 className="avatar-page__title">
            Who&apos;s joining the Jungle Adventure today?
          </h1>
          <p className="avatar-page__subtitle">Pick your animal friend!</p>
        </header>

        {!profile && savedProfiles.length > 0 && (
          <div className="avatar-page__saved" role="group" aria-label="Saved explorers">
            <p className="avatar-page__saved-label">Continue as</p>
            <div className="avatar-page__saved-row">
              {savedProfiles.map((saved) => {
                const avatar = getAvatar(saved.avatarId);
                return (
                  <button
                    key={saved.id}
                    type="button"
                    className="avatar-page__saved-chip"
                    onClick={() => handleContinueAs(saved.id)}
                  >
                    {avatar && <img src={avatar.image} alt="" />}
                    {saved.displayName || saved.username}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="avatar-page__grid" role="listbox" aria-label="Choose an animal avatar">
          {AVATARS.map((avatar) => {
            const selected = selectedId === avatar.id;
            return (
              <button
                key={avatar.id}
                type="button"
                role="option"
                aria-selected={selected}
                className={`avatar-card ${selected ? 'avatar-card--selected' : ''}`}
                style={{ '--avatar-tint': avatar.tint }}
                disabled={busy}
                onClick={() => handleSelect(avatar.id)}
              >
                <span className="avatar-card__ring">
                  <img src={avatar.image} alt="" className="avatar-card__img" />
                  {selected && <span className="avatar-card__check" aria-hidden="true">✓</span>}
                </span>
                <span className="avatar-card__name">{avatar.name}</span>
              </button>
            );
          })}
        </div>

        {profile?.username && (
          <div className="avatar-page__result">
            <p className="avatar-page__name-label">Your jungle name is</p>
            <div className="avatar-page__name-pill" aria-live="polite">
              {profile.username}
            </div>

            <button
              type="button"
              className="avatar-page__change"
              onClick={() => setShowEditor((open) => !open)}
            >
              {showEditor ? 'Hide username options' : 'Change Username'}
            </button>

            {showEditor && (
              <UsernameEditor onSaved={() => setShowEditor(false)} compact />
            )}
          </div>
        )}

        <div className="avatar-page__actions">
          <button
            type="button"
            className="avatar-page__cta"
            disabled={!canContinue || busy}
            onClick={() => navigate('/menu')}
          >
            LET&apos;S EXPLORE!
          </button>
          <Link to="/" className="avatar-page__back">
            ← Back to homepage
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AvatarSelect;
