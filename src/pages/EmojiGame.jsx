import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Confetti from "../components/Confetti";
import emojiPuzzles, { isCorrectAnswer } from "../data/emojiPuzzles";
import { playChime } from "../utils/chimes";
import "./EmojiGame.css";

/**
 * Emoji Word Association Game
 * Guess the word that connects two emoji clues.
 */
function EmojiGame() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [guess, setGuess] = useState("");
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState("playing"); // playing | wrong | correct | finished
  const [soundOn, setSoundOn] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);
  const inputRef = useRef(null);

  const totalQuestions = emojiPuzzles.length;
  const puzzle = emojiPuzzles[questionIndex];
  const isFinished = status === "finished";
  const isCorrect = status === "correct";
  const isWrong = status === "wrong";

  // Focus the input when a new question starts
  useEffect(() => {
    if (status === "playing" || status === "wrong") {
      inputRef.current?.focus();
    }
  }, [questionIndex, status]);

  function handleGuessChange(event) {
    // Always show the answer in UPPERCASE (like the Figma design)
    setGuess(event.target.value.toUpperCase());
    if (status === "wrong") {
      setStatus("playing");
    }
  }

  function handleCheckAnswer(event) {
    event.preventDefault();
    if (!guess.trim() || isCorrect || isFinished) return;

    if (isCorrectAnswer(puzzle, guess)) {
      setStatus("correct");
      setScore((prev) => prev + 1);
      setShowConfetti(true);
      if (soundOn) playChime(questionIndex);

      // Hide confetti after it finishes falling
      window.setTimeout(() => setShowConfetti(false), 1800);
    } else {
      setStatus("wrong");
      if (soundOn) playChime(0);
    }
  }

  function handleNext() {
    if (!isCorrect) return;

    const nextIndex = questionIndex + 1;
    if (nextIndex >= totalQuestions) {
      setStatus("finished");
      setShowConfetti(true);
      window.setTimeout(() => setShowConfetti(false), 1800);
      return;
    }

    setQuestionIndex(nextIndex);
    setGuess("");
    setStatus("playing");
    setShowConfetti(false);
  }

  function handlePlayAgain() {
    setQuestionIndex(0);
    setGuess("");
    setScore(0);
    setStatus("playing");
    setShowConfetti(false);
  }

  return (
    <div
      className={`emoji-game page-enter ${isCorrect ? "emoji-game--win" : ""}`}
    >
      {/* Decorations */}
      <div className="emoji-game__leaf emoji-game__leaf--tl" aria-hidden="true" />
      <div className="emoji-game__leaf emoji-game__leaf--tr" aria-hidden="true" />
      <div className="emoji-game__leaf emoji-game__leaf--bl" aria-hidden="true" />
      <div className="emoji-game__leaf emoji-game__leaf--br" aria-hidden="true" />
      <span className="emoji-game__sparkle emoji-game__sparkle--1" aria-hidden="true">✦</span>
      <span className="emoji-game__sparkle emoji-game__sparkle--2" aria-hidden="true">✦</span>
      <span className="emoji-game__sparkle emoji-game__sparkle--3" aria-hidden="true">✦</span>
      <span className="emoji-game__sparkle emoji-game__sparkle--4" aria-hidden="true">✦</span>

      {showConfetti && <Confetti />}

      {/* Top bar: Home · Logo · Sound */}
      <div className="emoji-game__top">
        <Link
          to="/menu"
          className="emoji-game__icon-btn"
          aria-label="Back to menu"
          title="Home"
        >
          <HomeIcon />
        </Link>

        <div className="emoji-game__logo-pill" aria-label="Jungle Jam">
          <span className="emoji-game__logo-jj">JJ</span>
          <span>Jungle Jam</span>
        </div>

        <button
          type="button"
          className="emoji-game__icon-btn"
          onClick={() => setSoundOn((on) => !on)}
          aria-label={soundOn ? "Turn sound off" : "Turn sound on"}
          title={soundOn ? "Sound on" : "Sound off"}
        >
          {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}
        </button>
      </div>

      {/* Title */}
      <header className="emoji-game__heading">
        <h1 className="emoji-game__title">EMOJI GAME</h1>
        <p className="emoji-game__subtitle">
          Put the emojis together to guess the word!
        </p>
      </header>

      {isFinished ? (
        <FinishScreen score={score} total={totalQuestions} onPlayAgain={handlePlayAgain} />
      ) : (
        <>
          {/* Progress badges */}
          <div className="emoji-game__badges">
            <span className="emoji-badge emoji-badge--question">
              QUESTION {questionIndex + 1} OF {totalQuestions}
            </span>
            <span className="emoji-badge emoji-badge--score">
              <span className="emoji-game__star" aria-hidden="true">⭐</span>
              SCORE: {score}
            </span>
          </div>

          {/* Puzzle card */}
          <form className="emoji-card" onSubmit={handleCheckAnswer}>
            <div className="emoji-card__clues" aria-label="Emoji clues">
              <span className="emoji-card__emoji" aria-hidden="true">
                {puzzle.emojis[0]}
              </span>
              <span className="emoji-card__plus" aria-hidden="true">
                +
              </span>
              <span className="emoji-card__emoji" aria-hidden="true">
                {puzzle.emojis[1]}
              </span>
            </div>

            <label className="emoji-card__label" htmlFor="emoji-answer">
              Your answer
            </label>
            <input
              id="emoji-answer"
              ref={inputRef}
              className={`emoji-card__input ${
                isWrong ? "emoji-card__input--wrong" : ""
              } ${isCorrect ? "emoji-card__input--correct" : ""}`}
              type="text"
              value={guess}
              onChange={handleGuessChange}
              placeholder="TYPE YOUR ANSWER"
              autoComplete="off"
              spellCheck={false}
              disabled={isCorrect}
              enterKeyHint="done"
            />
          </form>

          {/* Buttons */}
          <div className="emoji-game__actions">
            <button
              type="button"
              className={`emoji-btn ${
                isCorrect ? "emoji-btn--disabled" : "emoji-btn--primary"
              }`}
              onClick={handleCheckAnswer}
              disabled={isCorrect || !guess.trim()}
            >
              CHECK ANSWER
            </button>
            <button
              type="button"
              className={`emoji-btn ${
                isCorrect ? "emoji-btn--primary" : "emoji-btn--disabled"
              }`}
              onClick={handleNext}
              disabled={!isCorrect}
            >
              NEXT
            </button>
          </div>

          {/* Feedback */}
          <div className="emoji-game__feedback" aria-live="polite">
            {isCorrect && (
              <div className="emoji-feedback emoji-feedback--correct">
                <p className="emoji-feedback__cheer">
                  🎉 AMAZING! YOU GOT IT! 🎉
                </p>
                <p className="emoji-feedback__equation">
                  {puzzle.emojis[0]} + {puzzle.emojis[1]} = {puzzle.answer}
                </p>
              </div>
            )}
            {isWrong && (
              <p className="emoji-feedback emoji-feedback--wrong">
                NOT QUITE! TRY AGAIN!
              </p>
            )}
            {status === "playing" && (
              <p className="emoji-feedback emoji-feedback--hint">
                Take your best guess!
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/** End-of-game celebration screen */
function FinishScreen({ score, total, onPlayAgain }) {
  return (
    <div className="emoji-game__finish">
      <h2 className="emoji-game__title">YOU FINISHED!</h2>
      <p className="emoji-game__subtitle">Great job, little explorer!</p>
      <div className="emoji-game__finish-score">
        <span aria-hidden="true">⭐</span>
        SCORE: {score} / {total}
      </div>
      <div className="emoji-game__finish-actions">
        <button type="button" className="emoji-btn emoji-btn--primary" onClick={onPlayAgain}>
          PLAY AGAIN
        </button>
        <Link to="/menu" className="emoji-btn emoji-btn--secondary">
          BACK TO MENU
        </Link>
      </div>
    </div>
  );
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

function SoundOnIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
      <path
        d="M16.5 8.5a5 5 0 0 1 0 7M18.5 6a8 8 0 0 1 0 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SoundOffIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
      <path d="M18 9l4 4m0-4l-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default EmojiGame;
