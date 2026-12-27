import { useEffect, useState } from "react";
import { ArrowRight, Radio, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import MatchCard from "../components/MatchCard.jsx";
import { api, getErrorMessage } from "../services/api.js";

export default function HomePage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/matches")
      .then(({ data }) => {
        if (active) setMatches(Array.isArray(data) ? data : []);
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError, "Could not load matches."));
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const liveCount = matches.filter((match) => String(match.status).toUpperCase() === "LIVE").length;
  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-kicker"><Radio size={14} /> THE GAME, AS IT HAPPENS</span>
          <h1>Every moment.<br /><span>Every ball.</span></h1>
          <p>Your front-row seat to live cricket. Follow the score, feel the momentum, and never miss a delivery.</p>
          <a className="button button-green hero-button" href="#matches">Explore live matches <ArrowRight size={17} /></a>
        </div>
        <div className="hero-score-art" aria-hidden="true">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="hero-ball"><span>LIVE</span><strong>06</strong></div>
          <span className="hero-orbit-label">CRICKET · LIVE</span>
        </div>
        <div className="hero-bottom">
          <span><Radio size={15} /> {loading ? "Loading matches" : `${liveCount} live ${liveCount === 1 ? "match" : "matches"}`}</span>
          <span><ShieldCheck size={15} /> Updates from your live feed</span>
        </div>
      </section>
      <section className="matches-section" id="matches">
        <div className="section-heading">
          <div><p className="eyebrow">FOLLOW THE ACTION</p><h2>Live matches</h2></div>
          <Link className="text-link" to="/leaderboard">Leaderboard <ArrowRight size={15} /></Link>
        </div>
        {loading ? (
          <div className="match-grid">{[1, 2].map((item) => <div className="skeleton-card" key={item} />)}</div>
        ) : error ? (
          <div className="notice notice-error"><strong>Matches could not be loaded.</strong><span>{error}</span></div>
        ) : matches.length ? (
          <div className="match-grid">{matches.map((match) => <MatchCard key={match.id} match={match} />)}</div>
        ) : (
          <div className="empty-state"><Radio size={26} /><h3>No matches returned</h3><p>There are no matches in the backend response right now.</p></div>
        )}
      </section>
      <section className="home-bottom-strip">
        <div><span className="brand-mark brand-mark-small">K</span><p><strong>Follow every delivery</strong><br />Live scores and commentary, all in one place.</p></div>
        <Link to="/signup" className="button button-outline">Create your account <ArrowRight size={16} /></Link>
      </section>
    </div>
  );
}
