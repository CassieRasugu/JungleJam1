import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Confetti from "../components/Confetti";
import MemoryCard from "../components/matching/MemoryCard";
import { createDeck } from "../data/matchingCards";
import { playChime } from "../utils/chimes";
import "./MatchingGame.css";

const FLIP_BACK_MS = 900;

/**
 * Jungle Jam Picture Matching Game
 * Classic memory match: flip two cards, find identical animal pairs.
 */
function MatchingGame() {
  const [deckInfo, setDeckInfo] = useState(() => createDeck("beginner"));
  const [flippedIds, setFlippedIds] = useState([]);
  const [matchedIds, setMatchedIds] = useState([]);
  const [pairsFound, setPairsFound] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [mismatchIds, setMismatchIds] = useState([]);

  // Refs keep "busy" state in sync even if the player taps very fast
  const lockRef = useRef(false);
  const flippedRef = useRef([]);
  const matchedRef = useRef([]);
  const pairsRef = useRef(0);
  const clearTimerRef = useRef(null);

  const { cards, totalPairs, level } = deckInfo;

  // Simple count-up timer (wooden clock in the design)
  useEffect(() => {
    if (!timerRunning || isComplete) return undefined;

    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);

    return () => window.clearInterval(id);
  }, [timerRunning, isComplete]);

  useEffect(() => {
    return () => {
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
    };
  }, []);

  function resetGame() {
    if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
    lockRef.current = false;
    flippedRef.current = [];
    matchedRef.current = [];
    pairsRef.current = 0;

    setDeckInfo(createDeck("beginner"));
    setFlippedIds([]);
    setMatchedIds([]);
    setPairsFound(0);
    setIsLocked(false);
    setIsComplete(false);
    setShowConfetti(false);
    setElapsedSeconds(0);
    setTimerRunning(false);
    setMismatchIds([]);
  }

  function handleSelect(card) {
    // Ignore taps while locked, finished, already matched, or already flipped
    if (lockRef.current || isComplete) return;
    if (matchedRef.current.includes(card.cardId)) return;
    if (flippedRef.current.includes(card.cardId)) return;
    if (flippedRef.current.length >= 2) return;

    if (!timerRunning) setTimerRunning(true);

    const nextFlipped = [...flippedRef.current, card.cardId];
    flippedRef.current = nextFlipped;
    setFlippedIds(nextFlipped);
    setMismatchIds([]);

    // Waiting for the second card
    if (nextFlipped.length < 2) return;

    // Two cards chosen — lock the board while we check
    lockRef.current = true;
    setIsLocked(true);

    const first = cards.find((c) => c.cardId === nextFlipped[0]);
    const second = cards.find((c) => c.cardId === nextFlipped[1]);
    const isMatch = first && second && first.animalId === second.animalId;

    if (isMatch) {
      const newMatched = [...matchedRef.current, first.cardId, second.cardId];
      const newPairs = pairsRef.current + 1;

      matchedRef.current = newMatched;
      pairsRef.current = newPairs;
      flippedRef.current = [];

      setMatchedIds(newMatched);
      setPairsFound(newPairs);
      setFlippedIds([]);
      lockRef.current = false;
      setIsLocked(false);
      playChime(newPairs);

      if (newPairs >= totalPairs) {
        setIsComplete(true);
        setTimerRunning(false);
        setShowConfetti(true);
        window.setTimeout(() => setShowConfetti(false), 2000);
      }
    } else {
      // Gentle "not a match" — flip back after a short pause
      setMismatchIds([first.cardId, second.cardId]);
      clearTimerRef.current = window.setTimeout(() => {
        flippedRef.current = [];
        setFlippedIds([]);
        setMismatchIds([]);
        lockRef.current = false;
        setIsLocked(false);
      }, FLIP_BACK_MS);
    }
  }

  return (
    <div className="matching-game page-enter">
      {/* Cartoon landscape (CSS shapes — not a screenshot image) */}
      <div className="matching-game__sky" aria-hidden="true" />
      <div className="matching-game__clouds" aria-hidden="true">
        <span className="cloud cloud--1" />
        <span className="cloud cloud--2" />
        <span className="cloud cloud--3" />
      </div>
      <div className="matching-game__mountains" aria-hidden="true">
        <span className="mountain mountain--1" />
        <span className="mountain mountain--2" />
        <span className="mountain mountain--3" />
      </div>
      <div className="matching-game__hills" aria-hidden="true">
        <span className="hill hill--back" />
        <span className="hill hill--mid" />
        <span className="hill hill--front" />
      </div>
      <div className="matching-game__path" aria-hidden="true" />
      <div className="matching-game__trees" aria-hidden="true">
        <span className="tree tree--1" />
        <span className="tree tree--2" />
        <span className="tree tree--3" />
        <span className="tree tree--4" />
      </div>

      {showConfetti && <Confetti />}

      {/* Top bar */}
      <div className="matching-game__top">
        <Link
          to="/menu"
          className="matching-game__home"
          aria-label="Back to menu"
          title="Home"
        >
          <HomeIcon />
        </Link>

        <div className="matching-game__logo-pill" aria-label="Jungle Jam Matching Game">
          <span className="matching-game__logo-jj">JJ</span>
          <span>Matching Game</span>
        </div>

        <div
          className="matching-game__timer"
          aria-label={`Time ${formatTime(elapsedSeconds)}`}
        >
          <span className="matching-game__timer-icon" aria-hidden="true">
            <ClockIcon />
          </span>
          <span className="matching-game__timer-text">
            {formatTime(elapsedSeconds)}
          </span>
        </div>
      </div>

      <div className="matching-game__status">
        <span className="matching-game__badge">
          PAIRS {pairsFound} / {totalPairs}
        </span>
      </div>

      <div
        className="matching-game__grid"
        style={{ "--columns": level.columns }}
        role="group"
        aria-label="Memory cards"
      >
        {cards.map((card) => {
          const isFlipped = flippedIds.includes(card.cardId);
          const isMatched = matchedIds.includes(card.cardId);
          const isSelected = isFlipped || mismatchIds.includes(card.cardId);

          return (
            <MemoryCard
              key={card.cardId}
              card={card}
              isFlipped={isFlipped}
              isMatched={isMatched}
              isSelected={isSelected}
              disabled={isLocked}
              onSelect={handleSelect}
            />
          );
        })}
      </div>

      <div className="matching-game__footer" aria-live="polite">
        {isComplete ? (
          <div className="matching-game__complete">
            <p className="matching-game__cheer">🎉 YOU FOUND ALL THE PAIRS! 🎉</p>
            <p className="matching-game__complete-time">
              Time: {formatTime(elapsedSeconds)}
            </p>
            <div className="matching-game__complete-actions">
              <button
                type="button"
                className="matching-game__btn matching-game__btn--primary"
                onClick={resetGame}
              >
                PLAY AGAIN
              </button>
              <Link
                to="/menu"
                className="matching-game__btn matching-game__btn--secondary"
              >
                BACK TO MENU
              </Link>
            </div>
          </div>
        ) : (
          <p className="matching-game__hint">
            {mismatchIds.length > 0
              ? "Not a match — try again!"
              : flippedIds.length === 1
                ? "Pick one more card!"
                : "Find the matching animal pairs!"}
          </p>
        )}
      </div>
    </div>
  );
}

function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function HomeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5z"
        fill="currentColor"
      />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 7v5l3 2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default MatchingGame;
