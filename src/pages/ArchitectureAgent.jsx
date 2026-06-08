import { Link } from "react-router-dom";

export default function ArchitectureAgent() {
  return (
    <div className="page page-agent">
      <section className="section centered">
        <span className="section-label">Agent</span>
        <h2>Architecture Agent</h2>
        <p>
          This agent generates scalable architecture and technical blueprints tailored to your innovation goals.
        </p>
      </section>

      <section className="section card-grid">
        <article className="glass-card">
          <h3>System Design</h3>
          <p>Create robust backend, frontend, and data layer diagrams automatically.</p>
        </article>
        <article className="glass-card">
          <h3>Component Planning</h3>
          <p>Map features to modular services and reusable infrastructure patterns.</p>
        </article>
        <article className="glass-card">
          <h3>Deployment Suggestions</h3>
          <p>Receive practical recommendations for containerization and cloud hosting.</p>
        </article>
      </section>

      <section className="section centered">
        <Link to="/dashboard" className="button button-outline">
          Back to Dashboard
        </Link>
      </section>
    </div>
  );
}
