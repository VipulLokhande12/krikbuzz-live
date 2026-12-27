import { Bot, MessageCircle } from "lucide-react";

export default function ChatBox() {
  return (
    <section className="panel feature-panel feature-panel-stack">
      <div className="feature-icon"><MessageCircle size={18} /></div>
      <div>
        <p className="eyebrow">MATCH COMPANION</p>
        <h3>Chat &amp; Ask Match AI</h3>
        <p><Bot size={15} /> Chat and AI answers are not enabled: this backend currently has no chat or ask endpoint.</p>
      </div>
      <div className="feature-actions">
        <button className="button button-muted" disabled>Open chat</button>
        <button className="button button-muted" disabled>Ask AI</button>
      </div>
    </section>
  );
}
