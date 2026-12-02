import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import AvatarSelect from "./pages/AvatarSelect";
import ChildSettings from "./pages/ChildSettings";
import PlayerProfile from "./pages/PlayerProfile";
import NavigationPage from "./pages/NavigationPage";
import AchievementCelebration from "./components/AchievementCelebration";
import MatchingGame from "./pages/MatchingGame";
import EmojiGame from "./pages/EmojiGame";
import JungleSnake from "./pages/JungleSnake";
import TicTacToe from "./pages/TicTacToe";
import ParrotSays from "./pages/ParrotSays";
import Sudoku from "./pages/Sudoku";
import Game2048 from "./pages/Game2048";
import WordSearch from "./pages/WordSearch";
import JungleFinds from "./pages/JungleFinds";
import WishBox from "./pages/WishBox";
import ParentZone from "./pages/ParentZone";

/**
 * App sets up all the page routes.
 * /          → Interactive Jungle Homepage
 * /avatar    → Child avatar selection + jungle username
 * /settings  → Child profile settings
 * /profile   → Player achievements profile
 * /menu      → Navigation / Menu page
 * /matching-game, /emoji-game, /jungle-snake, /tic-tac-toe, /parrot-says,
 * /sudoku, /jungle-2048, /word-search → game pages
 * /toy-shop, /jungle-finds, /wish-box → shop pages
 * /parent-zone → parent pages
 *
 * Note: pages/ToyShop.jsx is kept in the project. /toy-shop uses Jungle Finds
 * so the menu Toy Shop card opens the real catalogue.
 */
function App() {
  return (
    <BrowserRouter>
      <AchievementCelebration />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/avatar" element={<AvatarSelect />} />
        <Route path="/settings" element={<ChildSettings />} />
        <Route path="/profile" element={<PlayerProfile />} />
        <Route path="/menu" element={<NavigationPage />} />
        <Route path="/matching-game" element={<MatchingGame />} />
        <Route path="/emoji-game" element={<EmojiGame />} />
        <Route path="/jungle-snake" element={<JungleSnake />} />
        <Route path="/tic-tac-toe" element={<TicTacToe />} />
        <Route path="/parrot-says" element={<ParrotSays />} />
        <Route path="/sudoku" element={<Sudoku />} />
        <Route path="/jungle-2048" element={<Game2048 />} />
        <Route path="/word-search" element={<WordSearch />} />
        <Route path="/toy-shop" element={<JungleFinds />} />
        <Route path="/jungle-finds" element={<JungleFinds />} />
        <Route path="/wish-box" element={<WishBox />} />
        <Route path="/parent-zone" element={<ParentZone />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
