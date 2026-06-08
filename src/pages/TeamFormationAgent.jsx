import { Link } from "react-router-dom";

export default function TeamFormationAgent() {
  return (
    <div className="page page-agent">
      <section className="section centered">
        <span className="section-label">Agent</span>
        <h2>Team Formation Agent</h2>
        <p>
          Match teammates, skills, and roles to build a strong innovation team tailored to your project.
        </p>
      </section>

      <section className="section card-grid">
        <article className="glass-card">
          <h3>Skills Matching</h3>
          <p>Align technical strengths, subject expertise, and collaboration styles.</p>
        </article>
        <article className="glass-card">
          <h3>Role Mapping</h3>
          <p>Define roles for product, engineering, research, and delivery.</p>
        </article>
        <article className="glass-card">
          <h3>Team Strategy</h3>
          <p>Structure your team for fast iteration and sustained progress.</p>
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
