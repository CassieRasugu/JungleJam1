import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import Vine from "../components/Vine";
import { playChime } from "../utils/chimes";
import "./HomePage.css";

/**
 * Interactive Jungle Homepage
 * Initial CTA: "Enter the Jungle" → vines come alive → "GO" navigates to /menu
 */
function HomePage() {
  const navigate = useNavigate();
  const [soundOn, setSoundOn] = useState(true);
  const [jungleEntered, setJungleEntered] = useState(false);

  // Vine data matching the Figma layout (left → right)
  const vines = [
    { label: "TOUCAN", length: 175, delay: 0.0, curve: -1 },
    { label: null, length: 125, delay: 0.45, decoration: "butterfly", curve: 1 },
    { label: "PLAY", length: 215, delay: 0.85, curve: -1 },
    { label: "PARROT", length: 155, delay: 0.2, curve: 1 },
    { label: "JUNGLE", length: 205, delay: 1.1, curve: -1 },
    { label: "TIGER", length: 165, delay: 0.55, curve: 1 },
    { label: "TOUCAN", length: 225, delay: 0.95, curve: -1 },
    { label: "MONKEY", length: 150, delay: 0.3, curve: 1 },
    { label: "SWING", length: 195, delay: 1.25, curve: -1 },
    { label: null, length: 115, delay: 0.65, decoration: "star", curve: 1 },
    { label: "JAM", length: 180, delay: 0.1, curve: -1 },
  ];

  function handleEnterJungle() {
    setJungleEntered(true);
    // Unlock audio with this click, then play a welcoming chime burst
    if (soundOn) {
      playChime(2);
      window.setTimeout(() => playChime(4), 180);
      window.setTimeout(() => playChime(6), 360);
    }
  }

  function handleGo() {
    navigate("/menu");
  }

  return (
    <div className={`home page-enter ${jungleEntered ? "home--alive" : ""}`}>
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
          {/* Large foliage growing around / along the branch */}
          <div className="home__foliage" aria-hidden="true">
            <span className="branch-leaf branch-leaf--lg branch-leaf--1" />
            <span className="branch-leaf branch-leaf--md branch-leaf--2" />
            <span className="branch-leaf branch-leaf--lg branch-leaf--3" />
            <span className="branch-leaf branch-leaf--sm branch-leaf--4" />
            <span className="branch-leaf branch-leaf--md branch-leaf--5" />
            <span className="branch-leaf branch-leaf--lg branch-leaf--6" />
            <span className="branch-leaf branch-leaf--sm branch-leaf--7" />
            <span className="branch-leaf branch-leaf--md branch-leaf--8" />
            <span className="branch-flower branch-flower--pink branch-flower--1" />
            <span className="branch-flower branch-flower--white branch-flower--2" />
            <span className="branch-flower branch-flower--pink branch-flower--3" />
            <span className="branch-flower branch-flower--white branch-flower--4" />
            <span className="branch-flower branch-flower--pink branch-flower--5" />
          </div>

          {/* The brown organic branch */}
          <div className="home__branch" aria-hidden="true">
            <span className="home__branch-highlight" />
          </div>

          {/* Hanging vines */}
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
                soundEnabled={soundOn}
                isActive={jungleEntered}
              />
            ))}
          </div>
        </div>

        {/* Small decorative butterflies */}
        <span className="home__butterfly home__butterfly--pink" aria-hidden="true">
          <ButterflyIcon />
        </span>
        <span className="home__butterfly home__butterfly--yellow" aria-hidden="true">
          <ButterflyIcon />
        </span>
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

/** Small oval butterfly matching the Figma design scale */
function ButterflyIcon() {
  return (
    <svg viewBox="0 0 24 20" width="18" height="14" aria-hidden="true">
      <ellipse cx="7" cy="10" rx="6" ry="8" fill="currentColor" opacity="0.9" />
      <ellipse cx="17" cy="10" rx="6" ry="8" fill="currentColor" opacity="0.9" />
      <ellipse cx="12" cy="10" rx="2" ry="5" fill="#3d7a4a" />
    </svg>
  );
}

export default HomePage;
