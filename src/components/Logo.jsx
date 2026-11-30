/**
 * Shared Jungle Jam logo used on the homepage and navigation page.
 * shape="circle" matches the homepage; shape="rounded" matches the menu page.
 */
function Logo({ shape = "rounded", className = "" }) {
  return (
    <div className={`jj-logo ${className}`}>
      <span
        className="jj-logo__badge"
        style={shape === "circle" ? { borderRadius: "50%" } : undefined}
      >
        JJ
      </span>
      <span className="jj-logo__text">Jungle Jam</span>
    </div>
  );
}

export default Logo;
