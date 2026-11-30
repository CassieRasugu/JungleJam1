import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import "./PlaceholderPage.css";

/** Placeholder – Toy Shop will be built later */
function ToyShop() {
  return (
    <div className="placeholder page-enter">
      <Logo />
      <h1>Toy Shop</h1>
      <p>Coming soon! This page is ready for the shop.</p>
      <Link to="/menu" className="jj-btn">
        Back to Menu
      </Link>
    </div>
  );
}

export default ToyShop;
