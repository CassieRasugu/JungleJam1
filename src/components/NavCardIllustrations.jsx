/**
 * Navigation card illustrations — matched to the Figma card designs.
 * Flat kawaii style with thick forest-green outlines.
 */

export function MatchingGameArt() {
  return (
    <svg viewBox="0 0 140 120" width="100%" height="100%" aria-hidden="true">
      {/* Soft ground shadow */}
      <ellipse cx="70" cy="112" rx="42" ry="5" fill="#c5d9c8" opacity="0.55" />

      {/* Yellow star between the cards */}
      <polygon
        points="70,10 73.2,18.5 82,18.5 74.8,24 77.5,32.5 70,27.5 62.5,32.5 65.2,24 58,18.5 66.8,18.5"
        fill="#f5d020"
        stroke="#e8b800"
        strokeWidth="0.8"
      />

      {/* Left memory card */}
      <g transform="rotate(-14 48 68)">
        <rect x="22" y="28" width="48" height="68" rx="8" fill="#fff" stroke="#1e5631" strokeWidth="4" />
        {/* Apple */}
        <circle cx="46" cy="66" r="14" fill="#e74c3c" />
        <ellipse cx="41" cy="60" rx="4" ry="2.5" fill="#fff" opacity="0.45" />
        <path d="M46 52 Q49 44 54 46" fill="none" stroke="#6b4f1d" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="54" cy="45" rx="5" ry="3" fill="#5a9e6f" transform="rotate(25 54 45)" />
      </g>

      {/* Right memory card */}
      <g transform="rotate(14 92 68)">
        <rect x="70" y="28" width="48" height="68" rx="8" fill="#fff" stroke="#1e5631" strokeWidth="4" />
        {/* Apple */}
        <circle cx="94" cy="66" r="14" fill="#e74c3c" />
        <ellipse cx="89" cy="60" rx="4" ry="2.5" fill="#fff" opacity="0.45" />
        <path d="M94 52 Q97 44 102 46" fill="none" stroke="#6b4f1d" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="102" cy="45" rx="5" ry="3" fill="#5a9e6f" transform="rotate(25 102 45)" />
      </g>
    </svg>
  );
}

export function EmojiGameArt() {
  return (
    <svg viewBox="0 0 140 120" width="100%" height="100%" aria-hidden="true">
      {/* Soft ground shadow */}
      <ellipse cx="70" cy="112" rx="40" ry="5" fill="#c5d9c8" opacity="0.55" />

      {/* Cake base (tan) with face */}
      <rect x="32" y="62" width="76" height="42" rx="10" fill="#e8c89a" stroke="#1e5631" strokeWidth="3" />

      {/* White dripping frosting middle */}
      <path
        d="M32 70
           C40 58 48 70 56 62
           C64 54 70 68 78 60
           C86 52 94 68 108 66
           L108 78
           C100 78 92 78 84 78
           C76 78 68 78 60 78
           C52 78 44 78 32 78 Z"
        fill="#fffef8"
        stroke="#1e5631"
        strokeWidth="2.5"
      />
      {/* Clean white band */}
      <rect x="34" y="70" width="72" height="12" fill="#fffef8" />

      {/* Pink top dome */}
      <ellipse cx="70" cy="58" rx="34" ry="22" fill="#f7a8c0" stroke="#1e5631" strokeWidth="3" />
      <path
        d="M38 58 Q40 42 70 40 Q100 42 102 58"
        fill="#f7a8c0"
      />
      {/* Re-stroke top dome edge */}
      <path
        d="M38 60 Q40 40 70 38 Q100 40 102 60"
        fill="none"
        stroke="#1e5631"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Red sprinkles on pink top */}
      <circle cx="54" cy="52" r="3" fill="#e74c3c" />
      <circle cx="70" cy="48" r="3" fill="#e74c3c" />
      <circle cx="86" cy="52" r="3" fill="#e74c3c" />

      {/* Face on tan base */}
      <circle cx="56" cy="88" r="3" fill="#2c1810" />
      <circle cx="84" cy="88" r="3" fill="#2c1810" />
      <circle cx="48" cy="94" r="4" fill="#f5b5c8" opacity="0.85" />
      <circle cx="92" cy="94" r="4" fill="#f5b5c8" opacity="0.85" />
      <path
        d="M60 96 Q70 102 80 96"
        fill="none"
        stroke="#2c1810"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Blue candle */}
      <rect x="65" y="18" width="10" height="24" rx="3" fill="#5dade2" stroke="#1e5631" strokeWidth="2" />
      {/* Flame */}
      <ellipse cx="70" cy="14" rx="5" ry="8" fill="#f5a623" stroke="#1e5631" strokeWidth="1.5" />
      <ellipse cx="70" cy="13" rx="2.2" ry="4" fill="#ffe9a0" />
    </svg>
  );
}

export function ToyShopArt() {
  return (
    <svg viewBox="0 0 140 120" width="100%" height="100%" aria-hidden="true">
      {/* Soft ground shadow */}
      <ellipse cx="70" cy="108" rx="48" ry="5" fill="#c5d9c8" opacity="0.55" />

      {/* Pink star above truck */}
      <polygon
        points="108,18 110.5,24.5 117.5,24.5 112,28.5 114,35 108,31.5 102,35 104,28.5 98.5,24.5 105.5,24.5"
        fill="#f5b5c8"
        stroke="#e891a8"
        strokeWidth="0.8"
      />

      {/* Truck cargo body (yellow) */}
      <rect
        x="14"
        y="42"
        width="72"
        height="40"
        rx="8"
        fill="#f5d020"
        stroke="#1e5631"
        strokeWidth="3.5"
      />
      {/* Highlight stripe */}
      <rect x="24" y="50" width="28" height="10" rx="3" fill="#fff3a0" opacity="0.85" />

      {/* Red cabin */}
      <path
        d="M86 52 L86 82 L118 82 L118 62 L104 52 Z"
        fill="#e74c3c"
        stroke="#1e5631"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Blue window */}
      <rect x="94" y="58" width="18" height="14" rx="3" fill="#a8dff0" stroke="#1e5631" strokeWidth="2.5" />

      {/* Wheels */}
      <circle cx="40" cy="86" r="12" fill="#3d3d3d" stroke="#1e5631" strokeWidth="3" />
      <circle cx="40" cy="86" r="5" fill="#fff" />
      <circle cx="100" cy="86" r="12" fill="#3d3d3d" stroke="#1e5631" strokeWidth="3" />
      <circle cx="100" cy="86" r="5" fill="#fff" />
    </svg>
  );
}

export function ParentZoneArt() {
  return (
    <svg viewBox="0 0 140 120" width="100%" height="100%" aria-hidden="true">
      {/* Soft ground shadow */}
      <ellipse cx="70" cy="108" rx="44" ry="5" fill="#c5d9c8" opacity="0.55" />

      {/* Red heart above child */}
      <path
        d="M92 22
           C92 22 86 14 80 18
           C74 22 78 32 92 40
           C106 32 110 22 104 18
           C98 14 92 22 92 22 Z"
        fill="#e74c3c"
        stroke="#c0392b"
        strokeWidth="1"
      />

      {/* Adult (left, green) */}
      {/* Hair */}
      <ellipse cx="48" cy="38" rx="18" ry="14" fill="#6b4f1d" />
      {/* Head */}
      <circle cx="48" cy="44" r="14" fill="#f0c8a0" stroke="#1e5631" strokeWidth="2.5" />
      {/* Hair fringe */}
      <path d="M34 40 Q48 28 62 40" fill="#6b4f1d" />
      {/* Body */}
      <path
        d="M28 68 Q28 58 48 58 Q68 58 68 68 L68 100 Q48 108 28 100 Z"
        fill="#5a9e6f"
        stroke="#1e5631"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Face */}
      <circle cx="43" cy="44" r="1.8" fill="#2c1810" />
      <circle cx="53" cy="44" r="1.8" fill="#2c1810" />
      <path d="M44 50 Q48 53 52 50" fill="none" stroke="#2c1810" strokeWidth="1.8" strokeLinecap="round" />

      {/* Adult arm / hand on child's shoulder */}
      <path
        d="M66 72 Q78 70 84 76"
        fill="none"
        stroke="#5a9e6f"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M66 72 Q78 70 84 76"
        fill="none"
        stroke="#1e5631"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.35"
      />
      <circle cx="86" cy="78" r="5" fill="#f0c8a0" stroke="#1e5631" strokeWidth="2" />

      {/* Child (right, yellow) */}
      {/* Hair */}
      <ellipse cx="98" cy="52" rx="13" ry="10" fill="#6b4f1d" />
      {/* Head */}
      <circle cx="98" cy="56" r="11" fill="#f0c8a0" stroke="#1e5631" strokeWidth="2.5" />
      <path d="M87 53 Q98 44 109 53" fill="#6b4f1d" />
      {/* Body */}
      <path
        d="M84 78 Q84 70 98 70 Q112 70 112 78 L112 102 Q98 108 84 102 Z"
        fill="#f5d020"
        stroke="#1e5631"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Face */}
      <circle cx="94" cy="55" r="1.5" fill="#2c1810" />
      <circle cx="102" cy="55" r="1.5" fill="#2c1810" />
      <path d="M95 60 Q98 62.5 101 60" fill="none" stroke="#2c1810" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
