import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import NavigationPage from "./pages/NavigationPage";
import MatchingGame from "./pages/MatchingGame";
import EmojiGame from "./pages/EmojiGame";
import JungleSnake from "./pages/JungleSnake";
import TicTacToe from "./pages/TicTacToe";
import ParrotSays from "./pages/ParrotSays";
import ToyShop from "./pages/ToyShop";
import ParentZone from "./pages/ParentZone";

/**
 * App sets up all the page routes.
 * /          → Interactive Jungle Homepage
 * /menu      → Navigation / Menu page
 * /matching-game, /emoji-game, /jungle-snake, /tic-tac-toe, /parrot-says → game pages
 * /toy-shop, /parent-zone → shop and parent pages
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<NavigationPage />} />
        <Route path="/matching-game" element={<MatchingGame />} />
        <Route path="/emoji-game" element={<EmojiGame />} />
        <Route path="/jungle-snake" element={<JungleSnake />} />
        <Route path="/tic-tac-toe" element={<TicTacToe />} />
        <Route path="/parrot-says" element={<ParrotSays />} />
        <Route path="/toy-shop" element={<ToyShop />} />
        <Route path="/parent-zone" element={<ParentZone />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
