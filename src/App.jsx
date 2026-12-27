import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import { api } from "./services/api.js";
import { useAuth } from "./context/AuthContext.jsx";
import HomePage from "./pages/HomePage.jsx";
import LeaderboardPage from "./pages/LeaderboardPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MatchPage from "./pages/MatchPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";

export default function App() {
  const { user } = useAuth();
  const [backendHealth, setBackendHealth] = useState("checking");

  useEffect(() => {
    let active = true;
    api
      .get("/health")
      .then(() => active && setBackendHealth("online"))
      .catch(() => active && setBackendHealth("offline"));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="app-shell">
      <Navbar backendHealth={backendHealth} />
      <main className="page-shell">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/matches/:matchId" element={<MatchPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route
            path="/login"
            element={user ? <Navigate to="/" replace /> : <LoginPage />}
          />
          <Route
            path="/signup"
            element={user ? <Navigate to="/" replace /> : <SignupPage />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <span className="brand-mark brand-mark-small">K</span>
        <span>Krikbuzz Live Match Centre</span>
        <span className="footer-note">Live cricket, ball by ball.</span>
      </footer>
    </div>
  );
}
