import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { ParrotSaysArt, SnakeArt, TicTacToeArt } from "../components/NewGameCardArt";
import { Merge2048Art, SudokuArt, WordSearchArt } from "../components/MoreGameCardArt";
import { getAvatar } from "../data/avatars";
import { signOutChild, useChildProfile } from "../utils/childProfile";
import { useStars } from "../utils/jj";
import matchingGameCard from "../assets/images/nav-cards/matching-game.png";
import emojiGameCard from "../assets/images/nav-cards/emoji-game.png";
import toyShopCard from "../assets/images/nav-cards/toy-shop.png";
import parentZoneCard from "../assets/images/nav-cards/parent-zone.png";
import "./NavigationPage.css";
import "./NavCardsExtra.css";

/**
 * Jungle Jam Navigation / Menu page.
 * Cards with an `image` use the original Figma card pictures.
 * Cards with an `Art` are built in code (same look, plus the title in a pill).
 * Games come first, then the Toy Shop, and the Parent Zone sits last on its own.
 */
const menuItems = [
  { title: "Matching Game", path: "/matching-game", image: matchingGameCard },
  { title: "Emoji Game", path: "/emoji-game", image: emojiGameCard },
  { title: "Jungle Snake", path: "/jungle-snake", Art: SnakeArt, tint: ["#e3f1e6", "#cfe6d6"] },
  { title: "Tic-Tac-Toe", path: "/tic-tac-toe", Art: TicTacToeArt, tint: ["#fdf3d6", "#f3e6b8"] },
  { title: "Parrot Says", path: "/parrot-says", Art: ParrotSaysArt, tint: ["#e1f0fa", "#cde5f4"] },
  { title: "Sudoku", path: "/sudoku", Art: SudokuArt, tint: ["#ece6f7", "#dcd2ee"] },
  { title: "Jungle 2048", path: "/jungle-2048", Art: Merge2048Art, tint: ["#fdeed3", "#f8dfb4"] },
  { title: "Word Search", path: "/word-search", Art: WordSearchArt, tint: ["#dff3f0", "#c8e8e3"] },
  { title: "Toy Shop", path: "/toy-shop", image: toyShopCard },
  { title: "Parent Zone", path: "/parent-zone", image: parentZoneCard },
];

function NavigationPage() {
  const navigate = useNavigate();
  const stars = useStars();
  const profile = useChildProfile();
  const avatar = profile ? getAvatar(profile.avatarId) : null;

  const handleSignOut = () => {
    signOutChild();
    navigate('/');
  };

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

      {/* Stars collected from the games */}
      <div className="jj-stars-pill" aria-label={`${stars} stars collected`}>
        ⭐ {stars}
      </div>

      {profile && (
        <button
          type="button"
          className="nav-page__signout"
          onClick={handleSignOut}
        >
          Sign out
        </button>
      )}

      {/* Player profile — top right */}
      <Link
        to={profile ? "/profile" : "/avatar"}
        className="nav-page__settings"
        aria-label={
          profile
            ? `Open profile for ${profile.username}`
            : "Choose an avatar to start your profile"
        }
      >
        {avatar ? (
          <img src={avatar.image} alt="" className="nav-page__settings-avatar" />
        ) : (
          <span className="nav-page__settings-gear" aria-hidden="true">
            👤
          </span>
        )}
        <span className="nav-page__settings-label">
          {profile?.username || "My Profile"}
        </span>
      </Link>

      {/* Header */}
      <header className="nav-page__header">
        <Logo shape="rounded" />
        {profile?.username && (
          <p className="nav-page__welcome">
            Welcome, <strong>{profile.username}</strong>!
          </p>
        )}
        <p className="nav-page__subtitle">Are you ready to Explore?</p>
        <h1 className="nav-page__title">MENU</h1>
        <div className="nav-page__wave" aria-hidden="true" />
      </header>

      {/* Grid of menu cards */}
      <nav className="nav-page__grid" aria-label="Main menu">
        {menuItems.map(({ title, path, image, Art, tint }) => (
          <Link
            key={path}
            to={path}
            className={Art ? "nav-card jj-navcard" : "nav-card"}
            style={tint ? { "--c1": tint[0], "--c2": tint[1] } : undefined}
            aria-label={title}
          >
            {Art ? (
              <>
                <div className="jj-navcard__art">
                  <Art />
                </div>
                <span className="jj-navcard__label">{title}</span>
              </>
            ) : (
              <img src={image} alt="" className="nav-card__image" />
            )}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export default NavigationPage;
