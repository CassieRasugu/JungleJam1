import { useEffect } from 'react';
import Confetti from './Confetti';
import {
  dismissAchievementUnlock,
  useAchievementUnlock,
} from '../utils/achievements';
import { playSuccess } from '../utils/jj';
import './AchievementCelebration.css';

/**
 * Global celebration popup for new badges and medals.
 * Shows one unlock at a time; dismiss to reveal the next in the queue.
 * playSuccess() already respects the muted setting.
 */
export default function AchievementCelebration() {
  const unlock = useAchievementUnlock();

  useEffect(() => {
    if (!unlock) return undefined;
    playSuccess();
    return undefined;
  }, [unlock]);

  if (!unlock) return null;

  const isMedal = unlock.type === 'medal';
  const icon = isMedal ? medalEmoji(unlock.key) : '🏅';

  return (
    <div className="ach-celeb" role="dialog" aria-modal="true" aria-labelledby="ach-celeb-title">
      <div className="ach-celeb__card">
        <div className="ach-celeb__confetti-wrap" aria-hidden="true">
          <Confetti />
        </div>

        <p className="ach-celeb__eyebrow">{isMedal ? 'Medal unlocked' : 'New badge'}</p>
        <div className={`ach-celeb__icon ach-celeb__icon--${unlock.type}${isMedal ? ` ach-celeb__icon--${unlock.key}` : ''}`}>
          <span aria-hidden="true">{icon}</span>
        </div>
        <h2 id="ach-celeb-title" className="ach-celeb__title">
          {unlock.title}
        </h2>
        <p className="ach-celeb__message">{unlock.message}</p>
        <p className="ach-celeb__name">{unlock.name}</p>
        <button
          type="button"
          className="ach-celeb__btn"
          onClick={() => dismissAchievementUnlock()}
        >
          {isMedal ? 'Awesome!' : 'Continue Playing'}
        </button>
      </div>
    </div>
  );
}

function medalEmoji(key) {
  if (key === 'gold') return '🥇';
  if (key === 'bronze') return '🥉';
  return '🥈';
}
