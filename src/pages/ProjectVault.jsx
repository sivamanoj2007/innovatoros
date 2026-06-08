import { Link } from "react-router-dom";

export default function ProjectVault() {
  return (
    <div className="page page-vault">
      <section className="section centered">
        <span className="section-label">Workspace</span>
        <h2>Project Vault</h2>
        <p>
          Central storage for your projects, source files, notes, and progress history across every innovation sprint.
        </p>
      </section>

      <section className="section card-grid">
        <article className="glass-card">
          <h3>Project Library</h3>
          <p>Browse active initiatives, archived work, and shared team assets.</p>
        </article>
        <article className="glass-card">
          <h3>Document Vault</h3>
          <p>Keep research briefs, pitch decks, and design artifacts organized.</p>
        </article>
        <article className="glass-card">
          <h3>Secure Access</h3>
          <p>Control visibility, version history, and collaboration permissions.</p>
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
