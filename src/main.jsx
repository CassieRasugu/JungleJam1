import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { ensureDemoUsers } from "./utils/demoUsers.js";
import { migrateLegacyStarsIfNeeded } from "./utils/achievements.js";

ensureDemoUsers();
migrateLegacyStarsIfNeeded();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
