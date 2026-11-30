import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import matchingGameCard from "../assets/images/nav-cards/matching-game.png";
import emojiGameCard from "../assets/images/nav-cards/emoji-game.png";
import toyShopCard from "../assets/images/nav-cards/toy-shop.png";
import parentZoneCard from "../assets/images/nav-cards/parent-zone.png";
import "./NavigationPage.css";

/**
 * Jungle Jam Navigation / Menu page.
 * Uses the original Figma card images as clickable links.
 */
const menuItems = [
  {
    title: "Matching Game",
    path: "/matching-game",
    image: matchingGameCard,
  },
  {
    title: "Emoji Game",
    path: "/emoji-game",
    image: emojiGameCard,
  },
  {
    title: "Toy Shop",
    path: "/toy-shop",
    image: toyShopCard,
  },
  {
    title: "Parent Zone",
    path: "/parent-zone",
    image: parentZoneCard,
  },
];

function NavigationPage() {
  return (
    <div className="nav-page page-enter">
      {/* Corner leaves */}
      <div className="nav-page__corner nav-page__corner--tl" aria-hidden="true" />
      <div className="nav-page__corner nav-page__corner--tr" aria-hidden="true" />
      <div className="nav-page__corner nav-page__corner--bl" aria-hidden="true" />
      <div className="nav-page__corner nav-page__corner--br" aria-hidden="true" />

      {/* Twinkling stars */}
      <span className="nav-page__star nav-page__star--1" aria-hidden="true">✦</span>
      <span className="nav-page__star nav-page__star--2" aria-hidden="true">✦</span>
      <span className="nav-page__star nav-page__star--3" aria-hidden="true">✦</span>
      <span className="nav-page__star nav-page__star--4" aria-hidden="true">✦</span>

      {/* Header */}
      <header className="nav-page__header">
        <Logo shape="rounded" />
        <p className="nav-page__subtitle">Are you ready to Explore?</p>
        <h1 className="nav-page__title">MENU</h1>
        <div className="nav-page__wave" aria-hidden="true" />
      </header>

      {/* 2×2 grid of Figma card images */}
      <nav className="nav-page__grid" aria-label="Main menu">
        {menuItems.map(({ title, path, image }) => (
          <Link
            key={path}
            to={path}
            className="nav-card"
            aria-label={title}
          >
            <img src={image} alt="" className="nav-card__image" />
          </Link>
        ))}
      </nav>
    </div>
  );
}

export default NavigationPage;
