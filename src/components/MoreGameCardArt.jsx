/**
 * Menu card pictures for Sudoku, Jungle 2048 and Word Search.
 * Same flat kawaii style as NewGameCardArt.jsx: thick forest-green outlines (#1e5631).
 */

export function SudokuArt() {
  const num = { fill: '#1e5631', fontWeight: 800, fontSize: 15, textAnchor: 'middle' };
  return (
    <svg viewBox="0 0 140 120" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="70" cy="112" rx="44" ry="5" fill="#c5d9c8" opacity="0.55" />
      <polygon
        points="116,8 118.5,14.5 125.5,14.5 120,18.5 122,25 116,21.5 110,25 112,18.5 106.5,14.5 113.5,14.5"
        fill="#f5d020" stroke="#e8b800" strokeWidth="0.8"
      />
      {/* Board */}
      <rect x="28" y="14" width="84" height="88" rx="12" fill="#fff" stroke="#1e5631" strokeWidth="4" />
      {/* Thin lines */}
      <path d="M49 22 L49 94 M91 22 L91 94 M36 36 L104 36 M36 80 L104 80" stroke="#b5d6bf" strokeWidth="2.5" strokeLinecap="round" />
      {/* Thick centre cross (the box borders) */}
      <path d="M70 20 L70 96 M34 58 L106 58" stroke="#1e5631" strokeWidth="4.5" strokeLinecap="round" />
      {/* Numbers */}
      <text x="42" y="31" {...num}>3</text>
      <text x="84" y="31" {...num}>1</text>
      <text x="56" y="53" {...num}>4</text>
      <text x="98" y="53" {...num}>2</text>
      <text x="42" y="75" {...num}>2</text>
      <text x="84" y="75" {...num}>4</text>
      <text x="56" y="97" {...num}>1</text>
      <circle cx="98" cy="91" r="7" fill="#fff1a8" stroke="#f0d77a" strokeWidth="2" />
    </svg>
  );
}

export function Merge2048Art() {
  const tile = { stroke: '#1e5631', strokeWidth: 3.5 };
  const label = { fill: '#1e5631', fontWeight: 900, textAnchor: 'middle' };
  return (
    <svg viewBox="0 0 140 120" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="70" cy="112" rx="46" ry="5" fill="#c5d9c8" opacity="0.55" />
      <polygon
        points="24,10 27.2,18.5 36,18.5 28.8,24 31.5,32.5 24,27.5 16.5,32.5 19.2,24 12,18.5 20.8,18.5"
        fill="#f5b5c8" stroke="#e891a8" strokeWidth="0.8"
      />
      {/* Stair of merging tiles */}
      <rect x="14" y="66" width="38" height="38" rx="10" fill="#cdeacd" {...tile} />
      <text x="33" y="92" fontSize="22" {...label}>2</text>
      <rect x="51" y="44" width="38" height="38" rx="10" fill="#a9d9ae" {...tile} />
      <text x="70" y="70" fontSize="22" {...label}>4</text>
      <rect x="88" y="22" width="40" height="40" rx="10" fill="#ffd96b" {...tile} />
      <text x="108" y="49" fontSize="22" {...label}>8</text>
      {/* Little crown on the biggest tile */}
      <path d="M96 20 L99 10 L104 17 L108 8 L112 17 L117 10 L120 20 Z" fill="#f5d020" stroke="#1e5631" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Arrows showing the merge */}
      <path d="M46 62 L56 62 M51 57 L56 62 L51 67" fill="none" stroke="#2e7d52" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function WordSearchArt() {
  const letter = { fill: '#1e5631', fontWeight: 900, fontSize: 15, textAnchor: 'middle' };
  const cols = [44, 62, 80, 98];
  const rows = ['AKEP', 'LION', 'MBTU', 'SROD'];
  return (
    <svg viewBox="0 0 140 120" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="70" cy="112" rx="44" ry="5" fill="#c5d9c8" opacity="0.55" />
      <polygon
        points="116,8 118.5,14.5 125.5,14.5 120,18.5 122,25 116,21.5 110,25 112,18.5 106.5,14.5 113.5,14.5"
        fill="#f5d020" stroke="#e8b800" strokeWidth="0.8"
      />
      {/* Board */}
      <rect x="28" y="14" width="84" height="88" rx="12" fill="#fff" stroke="#1e5631" strokeWidth="4" />
      {/* Highlighted word */}
      <rect x="34" y="40" width="72" height="22" rx="11" fill="#ffd166" opacity="0.85" />
      {rows.map((row, r) =>
        row.split('').map((ch, c) => (
          <text key={`${r}${c}`} x={cols[c]} y={34 + r * 22} {...letter}>{ch}</text>
        )),
      )}
      {/* Magnifying glass */}
      <circle cx="102" cy="88" r="11" fill="#e1f0fa" fillOpacity="0.8" stroke="#1e5631" strokeWidth="4" />
      <path d="M110 96 L124 110" stroke="#1e5631" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
