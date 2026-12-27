import { ArrowLeft, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import Leaderboard from "../components/Leaderboard.jsx";

export default function LeaderboardPage() {
  return (
    <div className="simple-page">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> All matches</Link>
      <div className="page-title-block">
        <span className="feature-icon"><Trophy size={19} /></span>
        <div><p className="eyebrow">PREDICTION POINTS</p><h1>Leaderboard</h1></div>
      </div>
      <Leaderboard />
    </div>
  );
}
