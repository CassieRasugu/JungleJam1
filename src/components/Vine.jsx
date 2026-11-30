import { useRef, useState } from "react";
import { playChime } from "../utils/chimes";
import "./Vine.css";

/**
 * One hanging jungle vine.
 * - Gently sways when idle
 * - Swings more when the cursor/finger touches it
 * - Plays a soft chime on hover/touch (with cooldown)
 */
function Vine({
  label,
  length = 180,
  delay = 0,
  index = 0,
  decoration = null, // "butterfly" | "star" | null
  curve = 1, // -1 left lean, 1 right lean
  soundEnabled = true,
  isActive = false,
}) {
  const [isHovered, setIsHovered] = useState(false);
  const lastChime = useRef(0);

  function handleEnter() {
    setIsHovered(true);
    // Avoid playing the chime too many times in a row
    const now = Date.now();
    if (soundEnabled && now - lastChime.current > 450) {
      playChime(index);
      lastChime.current = now;
    }
  }

  function handleLeave() {
    setIsHovered(false);
  }

  const vineHeight = length;
  const lean = curve >= 0 ? 1 : -1;
  // Organic curved stem paths (different per vine)
  const midX = 20 + lean * 6;
  const tipX = 20 - lean * 4;
  const midY = vineHeight * 0.42;
  const stemPath = `M20 0 Q${14 - lean * 4} ${midY * 0.45} ${midX} ${midY} Q${20 + lean * 8} ${midY + vineHeight * 0.28} ${tipX} ${vineHeight}`;
  const stemPathSoft = `M20 0 Q${16 - lean * 2} ${midY * 0.45} ${midX - lean} ${midY} Q${20 + lean * 5} ${midY + vineHeight * 0.28} ${tipX + lean} ${vineHeight - 10}`;

  // Leaf positions vary by index so vines don't look identical
  const leafA = vineHeight * (0.16 + (index % 3) * 0.03);
  const leafB = vineHeight * (0.32 + (index % 2) * 0.04);
  const leafC = vineHeight * (0.5 + (index % 3) * 0.02);
  const leafD = vineHeight * (0.68 + (index % 2) * 0.03);

  return (
    <div
      className={[
        "vine",
        isHovered ? "vine--active" : "",
        isActive ? "vine--alive" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        "--sway-delay": `${delay}s`,
        "--vine-height": `${vineHeight}px`,
        "--sway-amount": isActive ? "4deg" : "2.5deg",
      }}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onTouchStart={handleEnter}
      onTouchEnd={handleLeave}
      role="button"
      tabIndex={0}
      aria-label={label ? `Vine: ${label}` : "Decorative vine"}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") handleEnter();
      }}
    >
      <svg
        className="vine__svg"
        viewBox={`0 0 40 ${vineHeight}`}
        width="44"
        height={vineHeight}
        aria-hidden="true"
      >
        {/* Main stem */}
        <path
          d={stemPath}
          fill="none"
          stroke="#4a8f5c"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        {/* Soft highlight stem */}
        <path
          d={stemPathSoft}
          fill="none"
          stroke="#6bb57a"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.75"
        />

        {/* Leaves along the vine */}
        <ellipse
          cx={12 - lean * 2}
          cy={leafA}
          rx="9"
          ry="4.5"
          fill="#7bc48a"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="0.8"
          transform={`rotate(${-40 * lean} ${12 - lean * 2} ${leafA})`}
        />
        <ellipse
          cx={28 + lean * 2}
          cy={leafB}
          rx="8"
          ry="4"
          fill="#5aab6c"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="0.8"
          transform={`rotate(${35 * lean} ${28 + lean * 2} ${leafB})`}
        />
        <ellipse
          cx={11 - lean}
          cy={leafC}
          rx="8"
          ry="4"
          fill="#7bc48a"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="0.8"
          transform={`rotate(${-28 * lean} ${11 - lean} ${leafC})`}
        />
        <ellipse
          cx={29 + lean}
          cy={leafD}
          rx="7"
          ry="3.5"
          fill="#5aab6c"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="0.8"
          transform={`rotate(${30 * lean} ${29 + lean} ${leafD})`}
        />

        {/* Tiny flowers */}
        <circle cx={25 + lean * 2} cy={vineHeight * 0.24} r="3.2" fill="#fff" />
        <circle cx={25 + lean * 2} cy={vineHeight * 0.24} r="1.3" fill="#f5d76e" />
        <circle cx={13 - lean * 2} cy={vineHeight * 0.46} r="2.7" fill="#f5b5c8" />
        <circle cx={13 - lean * 2} cy={vineHeight * 0.46} r="1.1" fill="#e891a8" />

        {/* Optional berry */}
        {index % 3 === 0 && (
          <circle cx={24 + lean} cy={vineHeight * 0.6} r="2.6" fill="#e05a5a" />
        )}
      </svg>

      {label && <span className="vine__label">{label}</span>}

      {decoration === "butterfly" && (
        <span className="vine__deco vine__deco--butterfly" aria-hidden="true">
          <svg viewBox="0 0 24 20" width="16" height="12">
            <ellipse cx="7" cy="10" rx="6" ry="8" fill="#f5b5c8" />
            <ellipse cx="17" cy="10" rx="6" ry="8" fill="#f5b5c8" />
            <ellipse cx="12" cy="10" rx="2" ry="5" fill="#3d7a4a" />
          </svg>
        </span>
      )}

      {decoration === "star" && (
        <span className="vine__deco vine__deco--star" aria-hidden="true">
          ✦
        </span>
      )}
    </div>
  );
}

export default Vine;
