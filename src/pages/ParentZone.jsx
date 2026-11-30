import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import "./PlaceholderPage.css";

/** Placeholder – Parent Zone will be built later */
function ParentZone() {
  return (
    <div className="placeholder page-enter">
      <Logo />
      <h1>Parent Zone</h1>
      <p>Coming soon! This page is ready for parent info.</p>
      <Link to="/menu" className="jj-btn">
        Back to Menu
      </Link>
    </div>
  );
}

export default ParentZone;
