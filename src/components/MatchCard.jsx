import { ArrowUpRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

export default function MatchCard({ match }) {
  const live = String(match.status || "").toUpperCase() === "LIVE";
  const teams = String(match.name || match.id || "Match")
    .split(/\s+vs\.?\s+|\s+v\s+/i)
    .map((team) => team.trim())
    .filter(Boolean);
  return (
    <article className="match-card">
      <div className="match-card-top">
        <span className="match-series">MATCH DETAILS</span>
        <span className={`match-status ${live ? "is-live" : ""}`}>
          {live && <i />}
          {match.status || "SCHEDULED"}
        </span>
      </div>
      <h2 className="match-name">{match.name || match.id}</h2>
      <div className="match-score-row">
        <div className="team-code">
          <span className="team-badge">{teams[0]?.slice(0, 2).toUpperCase() || "—"}</span>
          <strong>{teams.length > 1 ? `${teams[0]} score` : "Match score"}</strong>
        </div>
        <strong className="match-api-score">{match.score || "Score unavailable"}</strong>
      </div>
      <div className="match-overs">Overs <strong>{match.overs || "—"}</strong></div>
      {match.venue && <p className="match-venue"><MapPin size={14} />{match.venue}</p>}
      <Link to={`/matches/${encodeURIComponent(match.id)}`} className="match-link">
        Open match centre <ArrowUpRight size={16} />
      </Link>
    </article>
  );
}
