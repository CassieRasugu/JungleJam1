import "./Confetti.css";

/**
 * Simple falling confetti made with CSS (no extra library).
 * Shows briefly when the player gets a correct answer.
 */
function Confetti() {
  const pieces = Array.from({ length: 18 }, (_, i) => i);

  return (
    <div className="emoji-confetti" aria-hidden="true">
      {pieces.map((i) => (
        <span
          key={i}
          className={`emoji-confetti__piece emoji-confetti__piece--${i % 6}`}
        />
      ))}
    </div>
  );
}

export default Confetti;
