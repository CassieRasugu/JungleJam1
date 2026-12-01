/**
 * Menu card pictures for the three new games.
 * Same flat kawaii style as NavCardIllustrations.jsx: thick forest-green outlines (#1e5631).
 */

export function SnakeArt() {
  return (
    <svg viewBox="0 0 140 120" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="70" cy="112" rx="46" ry="5" fill="#c5d9c8" opacity="0.55" />

      {/* Yellow star */}
      <polygon
        points="30,10 33.2,18.5 42,18.5 34.8,24 37.5,32.5 30,27.5 22.5,32.5 25.2,24 18,18.5 26.8,18.5"
        fill="#f5d020"
        stroke="#e8b800"
        strokeWidth="0.8"
      />

      {/* Apple */}
      <circle cx="112" cy="88" r="14" fill="#e74c3c" stroke="#1e5631" strokeWidth="3" />
      <ellipse cx="107" cy="82" rx="4" ry="2.5" fill="#fff" opacity="0.45" />
      <path d="M112 74 Q114 66 120 68" fill="none" stroke="#6b4f1d" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="120" cy="67" rx="5" ry="3" fill="#5a9e6f" transform="rotate(25 120 67)" />

      {/* Snake body: dark outline first, then the green on top */}
      <path
        d="M22 96 C22 66 66 84 70 62 C74 42 104 52 100 32"
        fill="none"
        stroke="#1e5631"
        strokeWidth="24"
        strokeLinecap="round"
      />
      <path
        d="M22 96 C22 66 66 84 70 62 C74 42 104 52 100 32"
        fill="none"
        stroke="#5fb87a"
        strokeWidth="17"
        strokeLinecap="round"
      />
      {/* Belly stripes */}
      <path
        d="M30 84 L38 80 M52 80 L60 78 M72 52 L80 54 M88 44 L96 46"
        fill="none"
        stroke="#a8dfb8"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Head */}
      <circle cx="100" cy="28" r="14" fill="#5fb87a" stroke="#1e5631" strokeWidth="3.5" />
      <circle cx="95" cy="25" r="4.5" fill="#fff" />
      <circle cx="106" cy="25" r="4.5" fill="#fff" />
      <circle cx="96" cy="25.5" r="2" fill="#2c1810" />
      <circle cx="107" cy="25.5" r="2" fill="#2c1810" />
      <path d="M95 34 Q100 38 106 34" fill="none" stroke="#2c1810" strokeWidth="2" strokeLinecap="round" />
      <path d="M100 38 L100 44 M100 44 L97 47 M100 44 L103 47" fill="none" stroke="#e74c3c" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function TicTacToeArt() {
  return (
    <svg viewBox="0 0 140 120" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="70" cy="112" rx="44" ry="5" fill="#c5d9c8" opacity="0.55" />

      {/* Pink star */}
      <polygon
        transform="translate(12 -2)"
        points="116,8 118.5,14.5 125.5,14.5 120,18.5 122,25 116,21.5 110,25 112,18.5 106.5,14.5 113.5,14.5"
        fill="#f5b5c8"
        stroke="#e891a8"
        strokeWidth="0.8"
      />

      {/* Board */}
      <rect x="28" y="14" width="84" height="88" rx="12" fill="#fff" stroke="#1e5631" strokeWidth="4" />

      {/* Grid lines */}
      <path d="M56 24 L56 92 M84 24 L84 92 M38 44 L102 44 M38 72 L102 72" stroke="#1e5631" strokeWidth="4.5" strokeLinecap="round" />

      {/* X marks */}
      <path d="M36 24 L48 36 M48 24 L36 36" stroke="#e74c3c" strokeWidth="5" strokeLinecap="round" />
      <path d="M64 24 L76 36 M76 24 L64 36" stroke="#e74c3c" strokeWidth="5" strokeLinecap="round" />
      <path d="M92 80 L104 92 M104 80 L92 92" stroke="#e74c3c" strokeWidth="5" strokeLinecap="round" />

      {/* O marks */}
      <circle cx="70" cy="58" r="8" fill="none" stroke="#3498db" strokeWidth="5" />
      <circle cx="42" cy="86" r="8" fill="none" stroke="#3498db" strokeWidth="5" />
    </svg>
  );
}

export function ParrotSaysArt() {
  return (
    <svg viewBox="0 0 140 120" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="60" cy="112" rx="44" ry="5" fill="#c5d9c8" opacity="0.55" />

      {/* Branch */}
      <path d="M14 98 L88 98" stroke="#8a5a2b" strokeWidth="7" strokeLinecap="round" />

      {/* Tail feathers */}
      <ellipse cx="50" cy="104" rx="5.5" ry="13" fill="#2f9e57" stroke="#1e5631" strokeWidth="2.5" transform="rotate(16 50 104)" />
      <ellipse cx="64" cy="105" rx="5.5" ry="13" fill="#3498db" stroke="#1e5631" strokeWidth="2.5" transform="rotate(-10 64 105)" />

      {/* Body */}
      <ellipse cx="58" cy="70" rx="22" ry="28" fill="#e74c3c" stroke="#1e5631" strokeWidth="3.5" />
      <ellipse cx="62" cy="76" rx="11" ry="17" fill="#f7b05b" />
      {/* Wing */}
      <path d="M40 60 Q28 84 46 98 Q60 84 52 60 Z" fill="#3498db" stroke="#1e5631" strokeWidth="3" strokeLinejoin="round" />

      {/* Head */}
      <circle cx="58" cy="40" r="17" fill="#e74c3c" stroke="#1e5631" strokeWidth="3.5" />
      {/* Crest */}
      <path d="M48 28 Q50 12 58 24 Q62 12 68 28 Z" fill="#f5d020" stroke="#1e5631" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Eye */}
      <circle cx="63" cy="37" r="5.5" fill="#fff" stroke="#1e5631" strokeWidth="1.5" />
      <circle cx="64.5" cy="37" r="2.6" fill="#2c1810" />
      {/* Beak */}
      <path d="M72 38 Q88 38 83 52 Q77 50 72 46 Z" fill="#f5d020" stroke="#1e5631" strokeWidth="2.5" strokeLinejoin="round" />

      {/* Four little pattern tiles */}
      <rect x="96" y="46" width="18" height="18" rx="5" fill="#2f9e57" stroke="#1e5631" strokeWidth="2.5" />
      <rect x="116" y="46" width="18" height="18" rx="5" fill="#e2a710" stroke="#1e5631" strokeWidth="2.5" />
      <rect x="96" y="68" width="18" height="18" rx="5" fill="#d9453d" stroke="#1e5631" strokeWidth="2.5" />
      <rect x="116" y="68" width="18" height="18" rx="5" fill="#2f8fd0" stroke="#1e5631" strokeWidth="2.5" />
    </svg>
  );
}
