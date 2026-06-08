import { Link } from "react-router-dom";

export default function TeamFormationAgent() {
  return (
    <div className="page page-agent">
      <section className="section centered">
        <span className="section-label">Team Formation Agent</span>
        <h2>Build your execution-ready innovation team.</h2>
        <p>
          Convert your architecture and roadmap into a practical team structure, task plan, and risk-ready delivery path.
        </p>
      </section>

      <section className="section grid-columns agent-dashboard">
        <article className="glass-card">
          <h3>Team Hierarchy View</h3>
          <p>Visualize the ideal project lead, frontend, backend, AI, design, and QA roles.</p>
        </article>
        <article className="glass-card">
          <h3>Weekly Kanban Board</h3>
          <p>Organize tasks by week and assign ownership across the roadmap.</p>
        </article>
        <article className="glass-card">
          <h3>Responsibility Matrix</h3>
          <p>Map role ownership, deliverables, and execution readiness.</p>
        </article>
      </section>

      <section className="section centered agent-actions">
        <Link to="/innovatoros/team" className="button button-primary">
          Open Team Formation Dashboard
        </Link>
        <Link to="/dashboard" className="button button-outline">
          Back to Dashboard
        </Link>
      </section>
    </div>
  );
}
