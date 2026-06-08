import { Link } from "react-router-dom";

export default function SolutionLandscapeAgent() {
  return (
    <div className="page page-agent">
      <section className="section centered">
        <span className="section-label">Solution Landscape</span>
        <h2>Analyze the solution landscape and identify innovation gaps</h2>
        <p>
          This agent evaluates existing solutions, compares technology choices, highlights common gaps, and identifies areas where your idea can differentiate.
        </p>
      </section>

      <section className="section card-grid">
        <article className="glass-card">
          <h3>Existing Solutions</h3>
          <p>Map the current market players, their stacks, and how they solve the problem.</p>
        </article>
        <article className="glass-card">
          <h3>Comparison</h3>
          <p>See side-by-side analysis to understand which solution strengths matter most.</p>
        </article>
        <article className="glass-card">
          <h3>Innovation Gaps</h3>
          <p>Find the opportunity spaces where the existing landscape is weak.</p>
        </article>
      </section>

      <section className="section centered">
        <Link to="/innovatoros/analyze" className="button button-primary">
          Open Solution Landscape Flow
        </Link>
      </section>
    </div>
  );
}
