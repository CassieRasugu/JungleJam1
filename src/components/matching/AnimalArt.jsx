/**
 * Cute kawaii jungle animal faces for the Matching Game cards.
 * Drawn as SVG so we don't need separate image files.
 */

function FaceBase({ children, fill = "#f5d0a9" }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
      <circle cx="50" cy="54" r="34" fill={fill} />
      {children}
    </svg>
  );
}

function Eyes({ left = 38, right = 62, y = 52, color = "#2c1810" }) {
  return (
    <>
      <circle cx={left} cy={y} r="3.2" fill={color} />
      <circle cx={right} cy={y} r="3.2" fill={color} />
    </>
  );
}

function Smile({ y = 64 }) {
  return (
    <path
      d={`M40 ${y} Q50 ${y + 8} 60 ${y}`}
      fill="none"
      stroke="#2c1810"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  );
}

function Headband({ color }) {
  return (
    <path
      d="M22 40 Q50 28 78 40"
      fill="none"
      stroke={color}
      strokeWidth="7"
      strokeLinecap="round"
    />
  );
}

export function BearArt({ headband = "#3d2b1f" }) {
  return (
    <FaceBase fill="#c48a4a">
      <ellipse cx="24" cy="40" rx="12" ry="14" fill="#c48a4a" />
      <ellipse cx="76" cy="40" rx="12" ry="14" fill="#c48a4a" />
      <ellipse cx="24" cy="42" rx="7" ry="8" fill="#e8b888" />
      <ellipse cx="76" cy="42" rx="7" ry="8" fill="#e8b888" />
      <Headband color={headband} />
      <ellipse cx="50" cy="62" rx="12" ry="9" fill="#e8b888" />
      <Eyes />
      <ellipse cx="50" cy="60" rx="3" ry="2.2" fill="#2c1810" />
      <Smile y={68} />
    </FaceBase>
  );
}

export function PandaArt({ headband = "#c0392b" }) {
  return (
    <FaceBase fill="#f7f7f7">
      <ellipse cx="24" cy="40" rx="12" ry="14" fill="#2c2c2c" />
      <ellipse cx="76" cy="40" rx="12" ry="14" fill="#2c2c2c" />
      <Headband color={headband} />
      <ellipse cx="36" cy="52" rx="11" ry="12" fill="#2c2c2c" />
      <ellipse cx="64" cy="52" rx="11" ry="12" fill="#2c2c2c" />
      <circle cx="36" cy="52" r="3.2" fill="#fff" />
      <circle cx="64" cy="52" r="3.2" fill="#fff" />
      <circle cx="36.5" cy="52.5" r="1.6" fill="#2c2c2c" />
      <circle cx="64.5" cy="52.5" r="1.6" fill="#2c2c2c" />
      <ellipse cx="50" cy="64" rx="8" ry="6" fill="#f7f7f7" />
      <ellipse cx="50" cy="62" rx="2.5" ry="2" fill="#2c2c2c" />
      <Smile y={70} />
    </FaceBase>
  );
}

export function MonkeyArt({ headband = "#e67e22" }) {
  return (
    <FaceBase fill="#a0673b">
      <ellipse cx="22" cy="42" rx="11" ry="16" fill="#a0673b" />
      <ellipse cx="78" cy="42" rx="11" ry="16" fill="#a0673b" />
      <ellipse cx="22" cy="44" rx="6" ry="9" fill="#e8c4a0" />
      <ellipse cx="78" cy="44" rx="6" ry="9" fill="#e8c4a0" />
      <Headband color={headband} />
      <ellipse cx="50" cy="62" rx="18" ry="16" fill="#e8c4a0" />
      <Eyes />
      <ellipse cx="50" cy="60" rx="3" ry="2.2" fill="#2c1810" />
      <Smile y={68} />
    </FaceBase>
  );
}

export function TigerArt({ headband = "#2c3e50" }) {
  return (
    <FaceBase fill="#f0a030">
      <ellipse cx="24" cy="40" rx="10" ry="13" fill="#f0a030" />
      <ellipse cx="76" cy="40" rx="10" ry="13" fill="#f0a030" />
      <ellipse cx="24" cy="42" rx="5" ry="7" fill="#fff3e0" />
      <ellipse cx="76" cy="42" rx="5" ry="7" fill="#fff3e0" />
      <Headband color={headband} />
      {/* Stripes */}
      <path d="M34 36 Q38 44 34 52" fill="none" stroke="#2c1810" strokeWidth="3" strokeLinecap="round" />
      <path d="M66 36 Q62 44 66 52" fill="none" stroke="#2c1810" strokeWidth="3" strokeLinecap="round" />
      <path d="M42 34 Q45 40 42 46" fill="none" stroke="#2c1810" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M58 34 Q55 40 58 46" fill="none" stroke="#2c1810" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="50" cy="64" rx="14" ry="11" fill="#fff3e0" />
      <Eyes />
      <ellipse cx="50" cy="61" rx="3" ry="2.2" fill="#2c1810" />
      <Smile y={70} />
    </FaceBase>
  );
}

export function ParrotArt({ headband = "#27ae60" }) {
  return (
    <FaceBase fill="#3ecf7a">
      <ellipse cx="28" cy="36" rx="8" ry="14" fill="#2bbf6a" transform="rotate(-20 28 36)" />
      <ellipse cx="72" cy="36" rx="8" ry="14" fill="#2bbf6a" transform="rotate(20 72 36)" />
      <Headband color={headband} />
      <Eyes y={50} />
      {/* Beak */}
      <path d="M44 58 L50 72 L56 58 Z" fill="#f5c542" />
      <path d="M46 60 L50 68 L54 60 Z" fill="#e8a820" />
      <path
        d="M40 66 Q50 74 60 66"
        fill="none"
        stroke="#2c1810"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </FaceBase>
  );
}

export function FrogArt({ headband = "#8e44ad" }) {
  return (
    <FaceBase fill="#6bcf6b">
      <circle cx="32" cy="36" r="12" fill="#6bcf6b" />
      <circle cx="68" cy="36" r="12" fill="#6bcf6b" />
      <circle cx="32" cy="36" r="5" fill="#fff" />
      <circle cx="68" cy="36" r="5" fill="#fff" />
      <circle cx="33" cy="37" r="2.5" fill="#2c1810" />
      <circle cx="69" cy="37" r="2.5" fill="#2c1810" />
      <Headband color={headband} />
      <ellipse cx="50" cy="62" rx="10" ry="7" fill="#8fdf7a" />
      <Smile y={66} />
    </FaceBase>
  );
}

const artMap = {
  bear: BearArt,
  panda: PandaArt,
  monkey: MonkeyArt,
  tiger: TigerArt,
  parrot: ParrotArt,
  frog: FrogArt,
};

/** Pick the right animal drawing by id */
export function AnimalArt({ animalId, headband }) {
  const Art = artMap[animalId] || BearArt;
  const animal = { bear: "#3d2b1f", panda: "#c0392b", monkey: "#e67e22", tiger: "#2c3e50", parrot: "#27ae60", frog: "#8e44ad" };
  return <Art headband={headband || animal[animalId]} />;
}

export default AnimalArt;
