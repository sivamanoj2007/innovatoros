import { Link } from "react-router-dom";

export default function InnovationAgent() {
  return (
    <div className="page page-agent">
      <section className="section centered">
        <span className="section-label">Agent</span>
        <h2>Innovation Agent</h2>
        <p>
          The Innovation Agent helps you refine product ideas, define differentiators, and explore creative solutions.
        </p>
      </section>

      <section className="section card-grid">
        <article className="glass-card">
          <h3>Feature Ideation</h3>
          <p>Brainstorm compelling capabilities and user experiences for your project.</p>
        </article>
        <article className="glass-card">
          <h3>Prioritization</h3>
          <p>Rank concepts by impact, feasibility, and student-centric value.</p>
        </article>
        <article className="glass-card">
          <h3>Design Direction</h3>
          <p>Get guidance on product styling, tone, and feature storyboarding.</p>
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
