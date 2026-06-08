import { Link } from "react-router-dom";

export default function ProblemDiscoveryAgent() {
  return (
    <div className="page page-agent">
      <section className="section centered">
        <span className="section-label">Agent</span>
        <h2>Problem Discovery Agent</h2>
        <p>
          This page represents the agent that finds high-impact problems, user pain points, and opportunity gaps.
        </p>
      </section>

      <section className="section card-grid">
        <article className="glass-card">
          <h3>Trend Mapping</h3>
          <p>Detect emerging areas of interest and student-centered challenges.</p>
        </article>
        <article className="glass-card">
          <h3>User Insights</h3>
          <p>Analyze feedback patterns to surface unmet needs and product triggers.</p>
        </article>
        <article className="glass-card">
          <h3>Opportunity Ranking</h3>
          <p>Score problems by feasibility, impact, and alignment with innovation goals.</p>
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
