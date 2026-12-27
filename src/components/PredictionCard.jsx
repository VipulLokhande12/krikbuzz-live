import { Sparkles } from "lucide-react";

export default function PredictionCard() {
  return (
    <section className="panel feature-panel">
      <div className="feature-icon"><Sparkles size={18} /></div>
      <div>
        <p className="eyebrow">COMING SOON</p>
        <h3>Match predictions</h3>
        <p>Prediction submission and points are not available until the backend exposes a prediction API.</p>
      </div>
      <button className="button button-muted" disabled>Unavailable</button>
    </section>
  );
}
