import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import NavigationPage from "./pages/NavigationPage";
import MatchingGame from "./pages/MatchingGame";
import EmojiGame from "./pages/EmojiGame";
import ToyShop from "./pages/ToyShop";
import ParentZone from "./pages/ParentZone";

/**
 * App sets up all the page routes.
 * /          → Interactive Jungle Homepage
 * /menu      → Navigation / Menu page
 * /matching-game, /emoji-game, /toy-shop, /parent-zone → game pages
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<NavigationPage />} />
        <Route path="/matching-game" element={<MatchingGame />} />
        <Route path="/emoji-game" element={<EmojiGame />} />
        <Route path="/toy-shop" element={<ToyShop />} />
        <Route path="/parent-zone" element={<ParentZone />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
