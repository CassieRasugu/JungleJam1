import { useEffect, useRef, useState } from 'react';
import './JungleButterflies.css';

const COLORS = [
  { wing: '#f5b5c8', body: '#3d7a4a' },
  { wing: '#f5d76e', body: '#5a7a3d' },
  { wing: '#a8d8ea', body: '#3d6a7a' },
  { wing: '#c5e1a5', body: '#4a6b3a' },
  { wing: '#ffccbc', body: '#7a5a3d' },
  { wing: '#e1bee7', body: '#5a3d7a' },
  { wing: '#fff59d', body: '#6b5a2a' },
  { wing: '#80cbc4', body: '#2a6b5a' },
];

function seedButterflies(count) {
  const list = [];
  for (let i = 0; i < count; i += 1) {
    const speed = 0.06 + Math.random() * 0.16;
    const angle = Math.random() * Math.PI * 2;
    list.push({
      id: i,
      x: 8 + Math.random() * 84,
      y: 12 + Math.random() * 70,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 0.55 + Math.random() * 0.95,
      color: COLORS[i % COLORS.length],
      drift: 0.2 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      flap: 0.55 + Math.random() * 0.9,
      wobble: 0.4 + Math.random() * 0.7,
    });
  }
  return list;
}

/**
 * DVD-screensaver-style butterflies that bounce around the viewport
 * with organic drift, wing flap, and gentle cursor avoidance.
 */
export default function JungleButterflies({ count = 12, enabled = true }) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const layerRef = useRef(null);
  const fliesRef = useRef(seedButterflies(count));
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const elsRef = useRef([]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    if (!enabled || reducedMotion) return undefined;

    const onMove = (e) => {
      const layer = layerRef.current;
      if (!layer) return;
      const rect = layer.getBoundingClientRect();
      pointerRef.current = {
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
        active: true,
      };
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);

    let raf = 0;
    let last = performance.now();
    let visible = document.visibilityState !== 'hidden';

    const onVisibility = () => {
      visible = document.visibilityState !== 'hidden';
      if (visible) last = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;

      const dt = Math.min(32, now - last) / 16.67;
      last = now;
      const pointer = pointerRef.current;
      const flies = fliesRef.current;

      for (let i = 0; i < flies.length; i += 1) {
        const f = flies[i];
        f.phase += 0.04 * f.flap * dt;

        // Gentle organic drift (not perfectly straight)
        f.vx += Math.sin(f.phase * 0.7) * 0.004 * f.drift * dt;
        f.vy += Math.cos(f.phase * 0.55) * 0.0035 * f.drift * dt;

        // Soft cursor avoidance
        if (pointer.active) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < 12) {
            const force = (1 - dist / 12) * 0.22;
            f.vx += (dx / dist) * force * dt;
            f.vy += (dy / dist) * force * dt;
            f.flapBoost = 1.45;
          }
        }
        f.flapBoost = Math.max(1, (f.flapBoost || 1) * 0.97);

        // Cap speed — keep butterflies calm and floaty
        const speed = Math.hypot(f.vx, f.vy);
        const max = 0.28 * f.size + 0.12;
        if (speed > max) {
          f.vx = (f.vx / speed) * max;
          f.vy = (f.vy / speed) * max;
        }

        f.x += f.vx * dt;
        f.y += f.vy * dt;

        // Bounce inside viewport (keep fully visible)
        const pad = 2 + f.size * 2;
        if (f.x < pad) {
          f.x = pad;
          f.vx = Math.abs(f.vx) * (0.85 + Math.random() * 0.25);
        } else if (f.x > 100 - pad) {
          f.x = 100 - pad;
          f.vx = -Math.abs(f.vx) * (0.85 + Math.random() * 0.25);
        }
        if (f.y < pad) {
          f.y = pad;
          f.vy = Math.abs(f.vy) * (0.85 + Math.random() * 0.25);
        } else if (f.y > 100 - pad) {
          f.y = 100 - pad;
          f.vy = -Math.abs(f.vy) * (0.85 + Math.random() * 0.25);
        }

        const el = elsRef.current[i];
        if (el) {
          const rot = Math.atan2(f.vy, f.vx) * (180 / Math.PI) * 0.35;
          const bob = Math.sin(f.phase) * 1.2 * f.wobble;
          el.style.left = `${f.x}%`;
          el.style.top = `${f.y}%`;
          el.style.transform = `translate(-50%, -50%) rotate(${rot}deg) translateY(${bob}px)`;
          el.style.setProperty('--flap', String(f.flap * (f.flapBoost || 1)));
        }
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled, reducedMotion, count]);

  if (reducedMotion) {
    // Still show a few calm butterflies for reduced motion
    return (
      <div className="jj-flies jj-flies--static" aria-hidden="true">
        {fliesRef.current.slice(0, 5).map((f) => (
          <span
            key={f.id}
            className="jj-fly"
            style={{
              left: `${f.x}%`,
              top: `${f.y}%`,
              ['--size']: f.size,
              color: f.color.wing,
              ['--body']: f.color.body,
            }}
          >
            <ButterflySvg />
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="jj-flies" ref={layerRef} aria-hidden="true">
      {fliesRef.current.map((f, i) => (
        <span
          key={f.id}
          className="jj-fly jj-fly--live"
          ref={(node) => {
            elsRef.current[i] = node;
          }}
          style={{
            ['--size']: f.size,
            color: f.color.wing,
            ['--body']: f.color.body,
            ['--flap']: f.flap,
            left: `${f.x}%`,
            top: `${f.y}%`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <ButterflySvg />
        </span>
      ))}
    </div>
  );
}

function ButterflySvg() {
  return (
    <svg viewBox="0 0 28 22" width="100%" height="100%">
      <g className="jj-fly__wing jj-fly__wing--l">
        <ellipse cx="7" cy="11" rx="7" ry="9" fill="currentColor" opacity="0.92" />
        <ellipse cx="6" cy="10" rx="2.4" ry="3.2" fill="#fff" opacity="0.35" />
      </g>
      <g className="jj-fly__wing jj-fly__wing--r">
        <ellipse cx="21" cy="11" rx="7" ry="9" fill="currentColor" opacity="0.92" />
        <ellipse cx="22" cy="10" rx="2.4" ry="3.2" fill="#fff" opacity="0.35" />
      </g>
      <ellipse cx="14" cy="11" rx="2.2" ry="6" fill="var(--body, #3d7a4a)" />
      <circle cx="14" cy="5.5" r="1.3" fill="var(--body, #3d7a4a)" />
    </svg>
  );
}
