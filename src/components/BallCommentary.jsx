import { MessageSquareText } from "lucide-react";
import { formatOvers } from "../utils/score.js";

export default function BallCommentary({ balls, lastSeq }) {
  const newestFirst = [...balls].reverse();
  return (
    <section className="panel commentary-panel">
      <div className="section-heading">
        <div><p className="eyebrow">EVERY BALL MATTERS</p><h2>Ball-by-ball</h2></div>
        <span className="count-chip">{balls.length} updates</span>
      </div>
      {newestFirst.length ? (
        <ol className="commentary-list">
          {newestFirst.map((ball) => (
            <li className={`commentary-item ${Number(ball.seq) === lastSeq ? "latest-ball" : ""}`} key={ball.seq}>
              <span className="commentary-over">{formatOvers(ball)}</span>
              <span className="commentary-dot" />
              <div className="commentary-copy">
                <p>{ball.commentary || `Ball ${ball.seq}`}</p>
                <span>Innings {ball.innings ?? "—"} · {ball.runs ?? 0} {Number(ball.runs) === 1 ? "run" : "runs"}</span>
              </div>
              <strong className="runs-chip">{ball.runs ?? "—"}</strong>
              {Number(ball.seq) === lastSeq && <span className="latest-label">LATEST</span>}
            </li>
          ))}
        </ol>
      ) : (
        <div className="empty-state compact-empty">
          <MessageSquareText size={23} />
          <p>Ball commentary will appear here as updates arrive.</p>
        </div>
      )}
    </section>
  );
}
