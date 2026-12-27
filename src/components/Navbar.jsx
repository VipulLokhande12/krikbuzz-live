import { Activity, LogOut, Trophy, UserRound } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar({ backendHealth }) {
  const { user, logout } = useAuth();
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" to="/" aria-label="Krikbuzz home">
          <span className="brand-mark">K</span>
          <span className="brand-name">krik<span>buzz</span></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end>Matches</NavLink>
          <NavLink to="/leaderboard"><Trophy size={16} /> Leaderboard</NavLink>
        </nav>
        <div className="account-area">
          <span className={`backend-indicator ${backendHealth}`} title={`Backend ${backendHealth}`}>
            <Activity size={14} />
            <span>{backendHealth === "checking" ? "Checking" : backendHealth}</span>
          </span>
          {user ? (
            <button className="account-button" onClick={logout} title="Sign out">
              <UserRound size={17} />
              <span>{user.name || user.email}</span>
              <LogOut size={15} />
            </button>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="login-link">Log in</Link>
              <Link to="/signup" className="button button-green button-small">Sign up</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
