import { Radio } from "lucide-react";
import { formatOvers } from "../utils/score.js";

export default function ScoreCard({ match, balls, runTotals, connection }) {
  const innings = Object.entries(runTotals)
    .map(([number, runs]) => ({ number: Number(number), runs }))
    .sort((left, right) => left.number - right.number);
  const latestBall = balls[balls.length - 1];
  const currentInnings = Number(latestBall?.innings);
  const current = innings.find((score) => score.number === currentInnings);
  return (
    <section className="score-card">
      <div className="score-card-head">
        <div>
          <p className="eyebrow">{match?.name || "LIVE MATCH"}</p>
          <h1>Match centre</h1>
        </div>
        <span className={`live-pill connection-${connection}`}>
          <Radio size={15} /> {connection}
        </span>
      </div>
      <div className="score-main">
        <div className="score-team"><span className="team-badge team-badge-large">IN</span><span>India</span></div>
        {current ? (
          <div className="live-score-number">
            <strong>{current?.runs ?? 0}</strong>
            <span>runs</span>
          </div>
        ) : (
          <div className="score-waiting">Waiting for ball updates…</div>
        )}
      </div>
      <div className="score-details">
        <span>{current ? `Innings ${current.number}` : "Score from received balls"}</span>
        <span>Overs <strong>{formatOvers(latestBall)}</strong></span>
      </div>
      {innings.length > 1 && (
        <div className="innings-list">
          {innings.slice(0, -1).map((score) => (
            <span key={score.number}>Innings {score.number}: <strong>{score.runs} runs</strong></span>
          ))}
        </div>
      )}
      <p className="score-disclaimer">
        Runs are summed from received ball data. Wickets are not provided by this backend.
      </p>
    </section>
  );
}
