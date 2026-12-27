import { Trophy } from "lucide-react";

export default function Leaderboard() {
  return (
    <section className="panel unavailable-panel">
      <span className="empty-icon"><Trophy size={24} /></span>
      <h2>Leaderboard unavailable</h2>
      <p>The backend does not currently provide a leaderboard endpoint or prediction points.</p>
    </section>
  );
}
