import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import Vine from "../components/Vine";
import JungleButterflies from "../components/JungleButterflies";
import { playChime } from "../utils/chimes";
import "./HomePage.css";

/**
 * Interactive Jungle Homepage
 * Initial CTA: "Enter the Jungle" → vines come alive → "GO" navigates to avatar selection
 */
function HomePage() {
  const navigate = useNavigate();
  const [soundOn, setSoundOn] = useState(true);
  const [jungleEntered, setJungleEntered] = useState(false);

  // Longer, varied vines — different speeds / lean so they never sync
  const vines = [
    { label: "TOUCAN", length: 210, delay: 0.0, curve: -1, swayDuration: 3.6, swayAmp: 1.1 },
    { label: null, length: 165, delay: 0.55, decoration: "butterfly", curve: 1, swayDuration: 2.7, swayAmp: 0.9 },
    { label: "PLAY", length: 255, delay: 1.05, curve: -1, swayDuration: 4.1, swayAmp: 1.25 },
    { label: "PARROT", length: 190, delay: 0.25, curve: 1, swayDuration: 3.0, swayAmp: 0.85 },
    { label: "JUNGLE", length: 240, delay: 1.35, curve: -1, swayDuration: 3.8, swayAmp: 1.15 },
    { label: "TIGER", length: 200, delay: 0.7, curve: 1, swayDuration: 2.9, swayAmp: 1.0 },
    { label: "TOUCAN", length: 270, delay: 0.15, curve: -1, swayDuration: 4.4, swayAmp: 1.3 },
    { label: "MONKEY", length: 175, delay: 0.9, curve: 1, swayDuration: 3.3, swayAmp: 0.95 },
    { label: "SWING", length: 235, delay: 1.5, curve: -1, swayDuration: 3.5, swayAmp: 1.2 },
    { label: null, length: 155, delay: 0.4, decoration: "star", curve: 1, swayDuration: 2.5, swayAmp: 0.8 },
    { label: "JAM", length: 220, delay: 1.15, curve: -1, swayDuration: 3.9, swayAmp: 1.05 },
    { label: null, length: 185, delay: 0.6, curve: 1, swayDuration: 2.8, swayAmp: 1.1 },
    { label: "LEAF", length: 250, delay: 1.7, curve: -1, swayDuration: 4.2, swayAmp: 1.15 },
    { label: null, length: 170, delay: 0.35, decoration: "butterfly", curve: 1, swayDuration: 3.1, swayAmp: 0.9 },
  ];

  function handleEnterJungle() {
    setJungleEntered(true);
    if (soundOn) {
      playChime(2, { volume: 0.45 });
      window.setTimeout(() => playChime(4, { volume: 0.5 }), 180);
      window.setTimeout(() => playChime(6, { volume: 0.55 }), 360);
    }
  }

  function handleGo() {
    navigate("/avatar");
  }

  return (
    <div className={`home page-enter ${jungleEntered ? "home--alive" : ""}`}>
      <JungleButterflies count={13} enabled />

      {/* Soft side leaves framing the page */}
      <div className="home__leaf home__leaf--left" aria-hidden="true" />
      <div className="home__leaf home__leaf--right" aria-hidden="true" />

      {/* Header */}
      <header className="home__header">
        <Logo shape="circle" />
        <p className="home__greeting">Hello, little explorer!</p>
        <h1 className="home__title">Welcome to the Jungle!</h1>
      </header>

      {/* Interactive branch + vines */}
      <section className="home__jungle" aria-label="Interactive jungle vines">
        <div className="home__branch-wrap">
          {/* Vines sit behind the branch so stems tuck underneath */}
          <div className="home__vines">
            {vines.map((vine, i) => (
              <Vine
                key={i}
                index={i}
                label={vine.label}
                length={vine.length}
                delay={vine.delay}
                decoration={vine.decoration}
                curve={vine.curve}
                swayDuration={vine.swayDuration}
                swayAmp={vine.swayAmp}
                soundEnabled={soundOn}
                isActive={jungleEntered}
              />
            ))}
          </div>

          {/* Thicker wood branch (no white outline) — sits on top of vines */}
          <div className="home__branch" aria-hidden="true">
            <svg
              className="home__branch-svg"
              viewBox="0 0 1000 90"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="branchWood" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c49a4a" />
                  <stop offset="42%" stopColor="#9a7420" />
                  <stop offset="100%" stopColor="#6b4f1d" />
                </linearGradient>
              </defs>
              <path
                className="home__branch-wood"
                d="M14 22
                  C 70 6, 130 4, 190 14
                  C 250 24, 300 4, 360 12
                  C 430 22, 490 2, 560 10
                  C 640 20, 700 4, 770 12
                  C 840 20, 900 6, 968 16
                  C 988 20, 994 32, 988 48
                  C 978 70, 900 78, 820 72
                  C 740 66, 680 82, 600 74
                  C 520 66, 460 84, 380 74
                  C 300 64, 240 82, 160 72
                  C 90 64, 36 76, 18 60
                  C 6 48, 4 34, 14 22 Z"
              />
              <path
                className="home__branch-bark"
                d="M80 20 C 140 14, 200 32, 260 18"
              />
              <path
                className="home__branch-bark"
                d="M420 16 C 480 10, 540 30, 600 14"
              />
              <path
                className="home__branch-bark"
                d="M700 18 C 760 12, 820 28, 880 16"
              />
            </svg>
          </div>

          {/* Foliage on top of the branch */}
          <div className="home__foliage" aria-hidden="true">
            <BranchLeaf className="branch-leaf branch-leaf--lg branch-leaf--1" />
            <BranchLeaf className="branch-leaf branch-leaf--md branch-leaf--2" fill="#7bc48a" />
            <BranchLeaf className="branch-leaf branch-leaf--lg branch-leaf--3" />
            <BranchLeaf className="branch-leaf branch-leaf--sm branch-leaf--4" />
            <BranchLeaf className="branch-leaf branch-leaf--md branch-leaf--5" fill="#7bc48a" />
            <BranchLeaf className="branch-leaf branch-leaf--lg branch-leaf--6" />
            <BranchLeaf className="branch-leaf branch-leaf--sm branch-leaf--7" />
            <BranchLeaf className="branch-leaf branch-leaf--md branch-leaf--8" fill="#7bc48a" />
            <BranchLeaf className="branch-leaf branch-leaf--lg branch-leaf--9" />
            <BranchLeaf className="branch-leaf branch-leaf--sm branch-leaf--10" fill="#7bc48a" />
            <BranchLeaf className="branch-leaf branch-leaf--md branch-leaf--11" />
            <BranchLeaf className="branch-leaf branch-leaf--lg branch-leaf--12" fill="#7bc48a" />
            <BranchLeaf className="branch-leaf branch-leaf--sm branch-leaf--13" />
            <BranchLeaf className="branch-leaf branch-leaf--md branch-leaf--14" fill="#8fd49a" />
            <BranchLeaf className="branch-leaf branch-leaf--lg branch-leaf--15" />
            <BranchLeaf className="branch-leaf branch-leaf--sm branch-leaf--16" fill="#7bc48a" />
            <BranchLeaf className="branch-leaf branch-leaf--md branch-leaf--17" />
            <BranchLeaf className="branch-leaf branch-leaf--sm branch-leaf--18" fill="#8fd49a" />
            <span className="branch-flower branch-flower--pink branch-flower--1" />
            <span className="branch-flower branch-flower--white branch-flower--2" />
            <span className="branch-flower branch-flower--pink branch-flower--3" />
            <span className="branch-flower branch-flower--white branch-flower--4" />
            <span className="branch-flower branch-flower--pink branch-flower--5" />
          </div>
        </div>
      </section>

      {/* Centered CTA area */}
      <footer className="home__footer">
        <div className="home__cta-row">
          {!jungleEntered ? (
            <button
              type="button"
              className="home__cta home__cta--enter"
              onClick={handleEnterJungle}
            >
              Enter the Jungle
            </button>
          ) : (
            <button
              type="button"
              className="home__cta home__cta--go"
              onClick={handleGo}
            >
              GO
            </button>
          )}

          <button
            type="button"
            className={`home__sound ${soundOn ? "home__sound--on" : ""}`}
            onClick={() => setSoundOn((v) => !v)}
            aria-label={soundOn ? "Turn sound off" : "Turn sound on"}
            title={soundOn ? "Sound on" : "Sound off"}
          >
            {soundOn ? "🔊" : "🔇"}
          </button>
        </div>

        <p className="home__hint">Touch the vines and listen to the jungle!</p>
      </footer>
    </div>
  );
}

/** Pointed almond leaf with white outline + midrib (matches reference) */
function BranchLeaf({ className, fill = "#6bb57a" }) {
  return (
    <svg className={className} viewBox="0 0 20 54" aria-hidden="true">
      <path
        d="M10 1.5
          C 13.2 10, 17.5 18, 17.2 27
          C 16.9 36, 13.2 44, 10 52.5
          C 6.8 44, 3.1 36, 2.8 27
          C 2.5 18, 6.8 10, 10 1.5 Z"
        fill="#fff"
      />
      <path
        d="M10 4
          C 12.6 11.5, 15.8 18.5, 15.6 27
          C 15.4 35, 12.6 42, 10 49.5
          C 7.4 42, 4.6 35, 4.4 27
          C 4.2 18.5, 7.4 11.5, 10 4 Z"
        fill={fill}
      />
      <path
        d="M10 7 L10 47"
        fill="none"
        stroke="#fff"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default HomePage;
