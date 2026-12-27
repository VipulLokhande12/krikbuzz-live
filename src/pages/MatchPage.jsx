import { ArrowLeft, MapPin } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import BallCommentary from "../components/BallCommentary.jsx";
import ChatBox from "../components/ChatBox.jsx";
import PredictionCard from "../components/PredictionCard.jsx";
import ScoreCard from "../components/ScoreCard.jsx";
import { useLiveMatch } from "../hooks/useLiveMatch.js";
import { api } from "../services/api.js";

export default function MatchPage() {
  const { matchId } = useParams();
  const [match, setMatch] = useState(null);
  const { balls, runTotals, lastSeq, connection, error } = useLiveMatch(matchId);

  useEffect(() => {
    let active = true;
    api.get("/matches")
      .then(({ data }) => {
        const selected = Array.isArray(data)
          ? data.find((item) => String(item.id) === matchId)
          : null;
        if (active) setMatch(selected || { id: matchId, name: `Match ${matchId}` });
      })
      .catch(() => {
        if (active) setMatch({ id: matchId, name: `Match ${matchId}` });
      });
    return () => { active = false; };
  }, [matchId]);

  return (
    <div className="match-page">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> All matches</Link>
      {match?.venue && <p className="match-detail-venue"><MapPin size={15} />{match.venue}</p>}
      {error && <div className="notice notice-warning">{error}</div>}
      <ScoreCard match={match || {}} balls={balls} runTotals={runTotals} connection={connection} />
      <div className="match-layout">
        <BallCommentary balls={balls} lastSeq={lastSeq} />
        <aside className="match-sidebar">
          <PredictionCard />
          <ChatBox />
          <div className="panel connection-info">
            <span className={`connection-dot connection-dot-${connection}`} />
            <div><strong>Live feed {connection}</strong><p>Last received sequence: {lastSeq}</p></div>
          </div>
        </aside>
      </div>
    </div>
  );
}
