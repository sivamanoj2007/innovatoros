import { Link } from "react-router-dom";

export default function ProblemIntelligenceAgent() {
  return (
    <div className="page page-agent">
      <section className="section centered">
        <span className="section-label">Problem Intelligence</span>
        <h2>Analyze the selected problem with a grounded intelligence report</h2>
        <p>
          This agent turns your chosen discovery problem into a detailed report that includes overview,
          stakeholders, current challenges, impact analysis, solution limitations, innovation opportunities,
          and a recommended next step for validation.
        </p>
      </section>

      <section className="section card-grid">
        <article className="glass-card">
          <h3>Problem Overview</h3>
          <p>Explain the problem in simple language and define why it matters.</p>
        </article>
        <article className="glass-card">
          <h3>Stakeholders</h3>
          <p>Identify people, roles, and organizations affected by the problem.</p>
        </article>
        <article className="glass-card">
          <h3>Current Challenges</h3>
          <p>List the major pain points, obstacles, and weak spots in existing workflows.</p>
        </article>
        <article className="glass-card">
          <h3>Impact Analysis</h3>
          <p>Explain business, social, and operational impact for the problem area.</p>
        </article>
        <article className="glass-card">
          <h3>Solution Limitations</h3>
          <p>Describe why existing approaches are insufficient and where they fail.</p>
        </article>
        <article className="glass-card">
          <h3>Innovation Opportunities</h3>
          <p>Highlight areas where innovation can create value and competitive advantage.</p>
        </article>
      </section>

      <section className="section centered">
        <Link to="/innovatoros" className="button button-primary">
          Open InnovatorOS
        </Link>
      </section>
    </div>
  );
}
