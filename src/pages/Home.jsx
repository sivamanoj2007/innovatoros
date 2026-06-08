import { Link } from "react-router-dom";

const WORKFLOW_STEPS = [
  {
    title: "Problem Discovery",
    path: "/innovatoros",
    description:
      "Start by identifying the problems that matter most to your users and your project.",
    enabled: true,
  },
  {
    title: "Problem Intelligence",
    path: "/problem-intelligence-agent",
    description:
      "Analyze the strongest problem opportunities before moving into solutions.",
    enabled: false,
  },
  {
    title: "Validation",
    path: "/validation-agent",
    description:
      "Confirm your idea with feasibility checks and user-focused validation.",
    enabled: false,
  },
  {
    title: "Solution Landscape",
    path: "/solution-landscape-agent",
    description:
      "Design the best solution only after you've validated the problem.",
    enabled: false,
  },
];

const AGENTS = [
  {
    title: "Intelligence Agent",
    icon: "psychology",
    description:
      "Synthesizes data from academic papers and market reports.",
  },
  {
    title: "Validation Guard",
    icon: "shield",
    description:
      "Stress-tests project assumptions against real-world constraints.",
  },
  {
    title: "Architect Agent",
    icon: "code",
    description: "Generates scalable system designs and database schemas.",
  },
];

export default function Home() {
  return (
    <div className="page page-home">
      <section className="hero-section">
        <div className="hero-copy">
          <div className="hero-badge">
            <span className="pulse-dot" />
            Now in Beta v1.0.4
          </div>
          <h1>
            The AI Operating System for <span>Student Innovation</span>
          </h1>
          <p>
            Transform ideas into impactful projects through AI-powered problem discovery,
            validation, innovation, and execution.
          </p>
          <div className="hero-buttons">
            <Link to="/innovatoros/discover" className="button button-primary">
              Start Building
              <span className="material-symbols-outlined">bolt</span>
            </Link>
            <Link to="/login" className="button button-outline">
              Login
            </Link>
          </div>
        </div>

        <div className="hero-preview">
          <div className="terminal-bar">
            <span className="dot red" />
            <span className="dot yellow" />
            <span className="dot green" />
          </div>
          <div className="preview-card">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDdFNBQTSUJNIkEE2kU8hgVoThvUjs0I7NHB49AU8O09VgAwDAzweXnKglmoFk0VxUIZI5Sq2mtTKupgbpjr3K-Tm_xiRuydL8ET-L53gyXirob7ojAjgiHRzA4Flhr3NzWyddtRxKEuDkZA0pSVe3Afx60kkPu4JYl97_bJjPdqqLCO8lJi8G0VYq-XcL8EDzmCIqE47RcMmhX-_RFIkyPAPjyHkr5K9n_nspyTYqOWY1ZxApQITHeDVjsXbnkQ0zMYCNVRDeQILvx"
              alt="InnovatorOS Interface Preview"
            />
          </div>
        </div>
      </section>

      <section className="section centered">
        <span className="section-label">The Challenge</span>
        <h2>Bridging the Innovation Gap</h2>
        <p>
          Most student projects fail not because of a lack of effort, but due to solving the wrong problems.
          InnovatorOS helps you start with the right problem before you build the solution.
        </p>
      </section>

      <section className="section workflow-section">
        <h2>Follow the Step-by-Step Flow</h2>
        <div className="workflow-grid">
          {WORKFLOW_STEPS.map((step) => (
            <article
              key={step.title}
              className={`glass-card ${step.enabled ? "" : "disabled"}`}
            >
              <h3>{step.title}</h3>
              <p>{step.description}</p>
              {step.enabled ? (
                <Link to={step.path} className="button button-primary">
                  Begin
                </Link>
              ) : (
                <button className="button button-outline" disabled>
                  Locked
                </button>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="section agents-section">
        <div className="agents-copy">
          <span className="section-label">Our Intelligence Layer</span>
          <h2>Specialized AI Agents for Every Stage</h2>
          <div className="agent-list">
            {AGENTS.map((agent) => (
              <div key={agent.title} className="agent-item">
                <span className="material-symbols-outlined">{agent.icon}</span>
                <div>
                  <h4>{agent.title}</h4>
                  <p>{agent.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="agents-visual">
          <div className="visual-card">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAnKviT_azd0mUQAyiAHFtGImgzG1zE2wwd4y6ZOpRJrL1y-otNy_JaYMWsR-obPDEPFvcCBCpoWygZcqDCho68wxxtYk261L1wP2PWnHxfjIGKDKuWfnUGSVmXn6Nd_hLeSH3KHVncTmFjKcLj-QIysUBgdYox197tD2-QQNHvGQ_OzohSYeErAXxsGbIFvrrdxF-CH_EZ2QhVKtOm4aaH4nTSgLQAlOecsuS5I_CJdYfzvjERd3j-LKtNmV7fRQdMKzx1sU1IgPdZ"
              alt="AI Core Illustration"
            />
          </div>
        </div>
      </section>

      <section className="section cta-section">
        <div className="cta-card">
          <h2>Ready to lead the next wave of innovation?</h2>
          <p>
            Join over 5,000+ student innovators who are building the future with AI.
          </p>
          <Link to="/signup" className="button button-primary button-cta">
            Launch Your First Project
            <span className="material-symbols-outlined">rocket</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
