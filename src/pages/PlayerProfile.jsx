import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import { getAvatar } from '../data/avatars';
import {
  MEDAL_LABELS,
  MEDAL_ORDER,
  MEDAL_THRESHOLDS,
  getBadgeMeta,
  getMedalProgress,
  pointsToNextBadge,
  useAchievements,
} from '../utils/achievements';
import { useChildProfile } from '../utils/childProfile';
import './PlayerProfile.css';

/**
 * Player Profile — avatar, stars, badges, medals, and progress.
 */
function PlayerProfile() {
  const profile = useChildProfile();
  const achievements = useAchievements();
  const avatar = profile ? getAvatar(profile.avatarId) : null;

  const badges = achievements.badgesUnlocked;
  const points = achievements.totalPoints;
  const medalProgress = getMedalProgress(badges);
  const nextBadgeIn = pointsToNextBadge(points);
  const badgeList = Array.from({ length: Math.max(badges, 0) }, (_, i) =>
    getBadgeMeta(i + 1),
  );
  // Show a few locked previews so kids see what's next.
  const previewLocked = badges < 1
    ? [1, 2, 3]
    : [badges + 1, badges + 2].filter((n) => n > 0);

  return (
    <div className="profile-page page-enter">
      <header className="profile-page__top">
        <Logo shape="rounded" />
        <Link to="/menu" className="profile-page__back">
          ← Back to Menu
        </Link>
      </header>

      <main className="profile-page__main">
        <h1>My Jungle Profile</h1>

        {!profile ? (
          <section className="profile-card">
            <p>Pick an animal friend first so we can save your achievements.</p>
            <Link to="/avatar" className="profile-cta">
              Choose my avatar
            </Link>
          </section>
        ) : (
          <>
            <section className="profile-card profile-card--hero">
              {avatar && (
                <img
                  src={avatar.image}
                  alt={avatar.name}
                  className="profile-avatar"
                />
              )}
              <div className="profile-hero-text">
                <p className="profile-label">Explorer</p>
                <p className="profile-username">{profile.username}</p>
                <p className="profile-animal">{avatar?.name || 'Animal friend'}</p>
              </div>
            </section>

            <section className="profile-stats" aria-label="Achievement totals">
              <div className="profile-stat">
                <span className="profile-stat__icon" aria-hidden="true">⭐</span>
                <span className="profile-stat__value">{points}</span>
                <span className="profile-stat__label">Stars</span>
              </div>
              <div className="profile-stat">
                <span className="profile-stat__icon" aria-hidden="true">🏅</span>
                <span className="profile-stat__value">{badges}</span>
                <span className="profile-stat__label">Badges</span>
              </div>
              <div className="profile-stat">
                <span className="profile-stat__icon" aria-hidden="true">🎖️</span>
                <span className="profile-stat__value">
                  {MEDAL_ORDER.filter((key) => achievements.medals[key]).length}
                </span>
                <span className="profile-stat__label">Medals</span>
              </div>
            </section>

            <section className="profile-card">
              <h2>Medal collection</h2>
              <div className="profile-medals">
                {MEDAL_ORDER.map((key) => {
                  const unlocked = achievements.medals[key];
                  return (
                    <div
                      key={key}
                      className={`profile-medal profile-medal--${key}${unlocked ? ' is-unlocked' : ''}`}
                    >
                      <span className="profile-medal__icon" aria-hidden="true">
                        {key === 'gold' ? '🥇' : key === 'bronze' ? '🥉' : '🥈'}
                      </span>
                      <span className="profile-medal__name">{MEDAL_LABELS[key]}</span>
                      <span className="profile-medal__meta">
                        {unlocked
                          ? 'Unlocked!'
                          : `${MEDAL_THRESHOLDS[key]} badges`}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="profile-progress-msg" role="status">
                {medalProgress.message}
              </p>
              {!medalProgress.complete && (
                <div
                  className="profile-bar"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={medalProgress.target}
                  aria-valuenow={medalProgress.current}
                  aria-label={medalProgress.message}
                >
                  <span
                    className="profile-bar__fill"
                    style={{
                      width: `${Math.min(
                        100,
                        (medalProgress.current / medalProgress.target) * 100,
                      )}%`,
                    }}
                  />
                </div>
              )}
            </section>

            <section className="profile-card">
              <h2>Badge progress</h2>
              <p className="profile-hint">
                Earn 1 jungle badge for every 10 stars.
                {badges > 0
                  ? ` You are ${nextBadgeIn} star${nextBadgeIn === 1 ? '' : 's'} away from your next badge.`
                  : ` Collect ${nextBadgeIn} star${nextBadgeIn === 1 ? '' : 's'} for your first badge!`}
              </p>

              <div className="profile-badges" aria-label="Badge collection">
                {badgeList.length === 0 && (
                  <p className="profile-empty">No badges yet — keep playing!</p>
                )}
                {badgeList.map((badge) => (
                  <div key={badge.index} className="profile-badge is-unlocked">
                    <span className="profile-badge__icon" aria-hidden="true">🏅</span>
                    <span className="profile-badge__name">{badge.name}</span>
                    <span className="profile-badge__meta">{badge.pointsRequired} ⭐</span>
                  </div>
                ))}
                {previewLocked.map((index) => {
                  const badge = getBadgeMeta(index);
                  return (
                    <div key={`locked-${index}`} className="profile-badge">
                      <span className="profile-badge__icon" aria-hidden="true">🔒</span>
                      <span className="profile-badge__name">{badge.name}</span>
                      <span className="profile-badge__meta">{badge.pointsRequired} ⭐</span>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="profile-card profile-card--links">
              <Link to="/settings" className="profile-link">
                Jungle settings
              </Link>
              <Link to="/menu" className="profile-cta">
                Back to exploring
              </Link>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default PlayerProfile;
