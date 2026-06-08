import { Link } from "react-router-dom";

export default function ValidationAgent() {
  return (
    <div className="page page-agent">
      <section className="section centered">
        <span className="section-label">Agent</span>
        <h2>Validation Agent</h2>
        <p>
          The Validation Agent checks your concept against market fit, technical feasibility, and student demand.
        </p>
      </section>

      <section className="section card-grid">
        <article className="glass-card">
          <h3>Market Fit</h3>
          <p>Confirm whether your solution solves a problem people care about.</p>
        </article>
        <article className="glass-card">
          <h3>Feasibility</h3>
          <p>Assess whether the idea can be built with your current resources and timeline.</p>
        </article>
        <article className="glass-card">
          <h3>User Validation</h3>
          <p>Validate assumptions through feedback and simulated test scenarios.</p>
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
