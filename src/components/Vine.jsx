import { useEffect, useMemo, useRef, useState } from 'react';
import { playChime } from '../utils/chimes';
import './Vine.css';

/** Pointed almond leaf + crisp white outline + midrib (sticker style) */
function Leaf({ x, y, len, angle, fill, index }) {
  const halfW = Math.max(3.6, len * 0.26);
  const tip = len / 2;
  // Sharp tips at both ends, curved sides
  const path = `M0 ${-tip}
    C ${halfW * 0.25} ${-tip * 0.55}, ${halfW} ${-tip * 0.2}, ${halfW * 0.92} 0
    C ${halfW} ${tip * 0.2}, ${halfW * 0.25} ${tip * 0.55}, 0 ${tip}
    C ${-halfW * 0.25} ${tip * 0.55}, ${-halfW} ${tip * 0.2}, ${-halfW * 0.92} 0
    C ${-halfW} ${-tip * 0.2}, ${-halfW * 0.25} ${-tip * 0.55}, 0 ${-tip} Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <g
        className="vine__leaf"
        style={{ ['--leaf-delay']: `${(index % 5) * 0.12}s` }}
      >
        <path d={path} fill="#fff" />
        <path
          d={path}
          fill={fill}
          stroke="#fff"
          strokeWidth="1.6"
          strokeLinejoin="round"
          transform="scale(0.86)"
        />
        <path
          d={`M0 ${-tip * 0.72} L0 ${tip * 0.72}`}
          fill="none"
          stroke="#fff"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

/**
 * One hanging jungle vine — curved, flexible, cursor-reactive.
 */
function Vine({
  label,
  length = 210,
  delay = 0,
  index = 0,
  decoration = null,
  curve = 1,
  soundEnabled = true,
  isActive = false,
  swayDuration = 3.2,
  swayAmp = 1,
}) {
  const rootRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const lastChime = useRef(0);
  const wasNear = useRef(false);
  const lean = curve >= 0 ? 1 : -1;

  const vineHeight = length;
  const midY = vineHeight * 0.38;
  const midY2 = vineHeight * 0.68;

  // Strong S-curve stem (clearly curved, not a straight line)
  const stemPath = useMemo(() => {
    const bulge = 14 + (index % 4) * 3;
    const c1x = 20 + lean * bulge;
    const c2x = 20 - lean * (bulge + 4);
    const tipX = 20 + lean * (6 + (index % 3) * 2);
    return `M20 0
      C ${20 - lean * 8} ${vineHeight * 0.08}, ${c1x} ${vineHeight * 0.22}, ${20 + lean * 10} ${midY}
      S ${c2x} ${midY2}, ${tipX} ${vineHeight}`;
  }, [index, lean, midY, midY2, vineHeight]);

  const stemPathSoft = useMemo(() => {
    const bulge = 11 + (index % 3) * 2;
    const tipX = 20 + lean * (5 + (index % 3));
    return `M20 3
      C ${20 - lean * 6} ${vineHeight * 0.1}, ${20 + lean * bulge} ${vineHeight * 0.24}, ${20 + lean * 7} ${midY}
      S ${20 - lean * (bulge + 2)} ${midY2}, ${tipX} ${vineHeight - 10}`;
  }, [index, lean, midY, midY2, vineHeight]);

  const leaves = useMemo(() => {
    const fills = ['#7bc48a', '#5aab6c', '#8fd49a', '#4a9a5c', '#6bb57a'];
    const slots = [
      { t: 0.1, side: -1, len: 20 + (index % 3) * 3, ang: -58 * lean },
      { t: 0.2, side: 1, len: 16 + (index % 2) * 4, ang: 50 * lean },
      { t: 0.32, side: -1, len: 24 + (index % 4) * 2, ang: -40 * lean },
      { t: 0.44, side: 1, len: 18 + (index % 3) * 3, ang: 44 * lean },
      { t: 0.56, side: -1, len: 15 + (index % 2) * 3, ang: -64 * lean },
      { t: 0.68, side: 1, len: 22 + (index % 3) * 2, ang: 36 * lean },
      { t: 0.8, side: -1, len: 17 + (index % 2) * 2, ang: -48 * lean },
      { t: 0.9, side: 1, len: 14 + (index % 3), ang: 55 * lean },
    ];
    return slots.map((slot, i) => {
      const y = vineHeight * slot.t;
      const wave = Math.sin(slot.t * Math.PI * 1.6) * lean * 12;
      const x = 20 + wave + slot.side * (11 + (i % 3) * 2);
      return {
        ...slot,
        x,
        y,
        fill: fills[(index + i) % fills.length],
        index: i,
      };
    });
  }, [index, lean, vineHeight]);

  // Cursor proximity: bend away / swing up near the top
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const onMove = (e) => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const top = rect.top;
      const dx = e.clientX - cx;
      const dy = e.clientY - top;
      const dist = Math.hypot(dx, dy);
      const radius = Math.max(110, vineHeight * 0.55);
      const near = dist < radius;

      if (near) {
        const force = 1 - dist / radius;
        // Bend away from cursor
        const bend = (-Math.sign(dx || 1) * force * 16 - (dx / radius) * 6) * swayAmp;
        // Swing upward when cursor brushes near the attachment
        const nearTop = dy > -40 && dy < vineHeight * 0.35;
        const lift = nearTop ? force * -10 : force * -2;
        el.style.setProperty('--bend', `${bend}deg`);
        el.style.setProperty('--lift', `${lift}px`);
        el.style.setProperty('--leaf-wiggle', `${force * 8}deg`);

        // Loud chime when first brushing into range
        if (!wasNear.current && soundEnabled) {
          const now = Date.now();
          if (now - lastChime.current > 280) {
            playChime(index, { volume: 0.62 });
            lastChime.current = now;
          }
        }
        wasNear.current = true;
      } else if (wasNear.current) {
        wasNear.current = false;
        el.style.setProperty('--bend', '0deg');
        el.style.setProperty('--lift', '0px');
        el.style.setProperty('--leaf-wiggle', '0deg');
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [index, soundEnabled, swayAmp, vineHeight]);

  function handleEnter() {
    setIsHovered(true);
    const now = Date.now();
    if (soundEnabled && now - lastChime.current > 220) {
      playChime(index, { volume: 0.7 });
      lastChime.current = now;
    }
  }

  function handleLeave() {
    setIsHovered(false);
  }

  const svgWidth = 72;

  return (
    <div
      ref={rootRef}
      className={[
        'vine',
        isHovered ? 'vine--active' : '',
        isActive ? 'vine--alive' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        '--sway-delay': `${delay}s`,
        '--vine-height': `${vineHeight}px`,
        '--sway-amount': `${(isActive ? 5.5 : 3.2) * swayAmp}deg`,
        '--sway-duration': `${swayDuration}s`,
        '--sway-dir': lean,
        '--bend': '0deg',
        '--lift': '0px',
        '--leaf-wiggle': '0deg',
      }}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onTouchStart={handleEnter}
      onTouchEnd={handleLeave}
      role="button"
      tabIndex={0}
      aria-label={label ? `Vine: ${label}` : 'Decorative vine'}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleEnter();
      }}
    >
      <div className="vine__sway">
        <svg
          className="vine__svg"
          viewBox={`0 0 ${svgWidth} ${vineHeight}`}
          width={svgWidth}
          height={vineHeight}
          aria-hidden="true"
        >
          <g transform="translate(16 0)">
            {/* White outline behind stem so vines pop (sticker style) */}
            <path
              d={stemPath}
              fill="none"
              stroke="#fff"
              strokeWidth="7.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={stemPath}
              fill="none"
              stroke="#4a8f5c"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={stemPathSoft}
              fill="none"
              stroke="#6bb57a"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.85"
            />

            {leaves.map((leaf) => (
              <Leaf
                key={leaf.index}
                x={leaf.x}
                y={leaf.y}
                len={leaf.len}
                angle={leaf.ang}
                fill={leaf.fill}
                index={leaf.index}
              />
            ))}

            {/* Tiny flowers with white outline */}
            <circle cx={25 + lean * 3} cy={vineHeight * 0.2} r="4.2" fill="#fff" />
            <circle cx={25 + lean * 3} cy={vineHeight * 0.2} r="3" fill="#fff8dc" />
            <circle cx={25 + lean * 3} cy={vineHeight * 0.2} r="1.2" fill="#6bb57a" />
            <circle cx={12 - lean * 2} cy={vineHeight * 0.42} r="3.8" fill="#fff" />
            <circle cx={12 - lean * 2} cy={vineHeight * 0.42} r="2.7" fill="#f5b5c8" />
            <circle cx={12 - lean * 2} cy={vineHeight * 0.42} r="1.05" fill="#f5d76e" />

            {index % 3 === 0 && (
              <>
                <circle cx={24 + lean * 2} cy={vineHeight * 0.62} r="3.6" fill="#fff" />
                <circle cx={24 + lean * 2} cy={vineHeight * 0.62} r="2.5" fill="#e05a5a" />
              </>
            )}
          </g>
        </svg>

        {label && <span className="vine__label">{label}</span>}

        {decoration === 'butterfly' && (
          <span className="vine__deco vine__deco--butterfly" aria-hidden="true">
            <svg viewBox="0 0 24 20" width="16" height="12">
              <ellipse cx="7" cy="10" rx="6" ry="8" fill="#f5b5c8" />
              <ellipse cx="17" cy="10" rx="6" ry="8" fill="#f5b5c8" />
              <ellipse cx="12" cy="10" rx="2" ry="5" fill="#3d7a4a" />
            </svg>
          </span>
        )}

        {decoration === 'star' && (
          <span className="vine__deco vine__deco--star" aria-hidden="true">
            ✦
          </span>
        )}
      </div>
    </div>
  );
}

export default Vine;
