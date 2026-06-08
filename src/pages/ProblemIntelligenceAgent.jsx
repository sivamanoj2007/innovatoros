import { Link } from "react-router-dom";

export default function ProblemIntelligenceAgent() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
      <section className="rounded-[28px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
        <span className="inline-flex rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-accent">
          Problem Intelligence
        </span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Analyze the selected problem with a grounded intelligence report
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
          This agent turns your chosen discovery problem into a detailed report that includes overview,
          stakeholders, current challenges, impact analysis, solution limitations, innovation opportunities,
          and a recommended next step for validation.
        </p>
      </section>

      <section className="mt-8 grid gap-8 lg:grid-cols-2">
        <article className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
          <h2 className="text-xl font-semibold text-white">Selected Problem</h2>
          <p className="mt-4 text-sm leading-7 text-muted">
            No selected problem details are available yet.
          </p>
        </article>

        <article className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
          <h2 className="text-xl font-semibold text-white">Problem Overview</h2>
          <p className="mt-4 text-sm leading-7 text-muted">
            Explain the problem in simple language and define why it matters.
          </p>
        </article>

        <article className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-white">Stakeholders</h2>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white">
              Identify people, roles, and organizations affected by the problem.
            </span>
          </div>
        </article>

        <article className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
          <h2 className="text-xl font-semibold text-white">Current Challenges</h2>
          <p className="mt-4 text-sm leading-7 text-muted">
            List the major pain points, obstacles, and weak spots in existing workflows.
          </p>
        </article>

        <article className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
          <h2 className="text-xl font-semibold text-white">Impact Analysis</h2>
          <p className="mt-4 text-sm leading-7 text-muted">
            Explain business, social, and operational impact for the problem area.
          </p>
        </article>

        <article className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
          <h2 className="text-xl font-semibold text-white">Existing Solution Limitations</h2>
          <p className="mt-4 text-sm leading-7 text-muted">
            Describe why existing approaches are insufficient and where they fail.
          </p>
        </article>

        <article className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
          <h2 className="text-xl font-semibold text-white">Innovation Opportunities</h2>
          <p className="mt-4 text-sm leading-7 text-muted">
            Highlight areas where innovation can create value and competitive advantage.
          </p>
        </article>

        <article className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
          <h2 className="text-xl font-semibold text-white">Recommended Next Step</h2>
          <p className="mt-4 text-sm leading-7 text-muted">
            No next step has been recommended yet.
          </p>
        </article>
      </section>

      <section className="mt-8 text-center">
        <Link to="/innovatoros" className="button button-primary">
          Open InnovatorOS
        </Link>
      </section>
    </div>
  );
}
