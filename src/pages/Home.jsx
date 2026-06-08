import { Link } from "react-router-dom";

const NAV_ITEMS = [
  { label: "Product", href: "#product" },
  { label: "Workflow", href: "#workflow" },
  { label: "Agents", href: "#agents" },
  { label: "Customers", href: "#customers" },
];

const STATS = [
  { value: "+2,500", label: "Ideas surfaced" },
  { value: "98%", label: "AI-backed confidence" },
  { value: "14", label: "Workflow stages" },
  { value: "120+", label: "Pitch decks generated" },
];

const FEATURES = [
  {
    title: "Problem discovery engine",
    description: "Surface the highest potential problems with topic-aware AI analysis.",
  },
  {
    title: "Structured validation scoring",
    description: "Validate demand, feasibility, and competitive strength in one dashboard.",
  },
  {
    title: "Solution landscape analysis",
    description: "Compare candidate approaches for clarity and differentiation.",
  },
  {
    title: "Architecture recommendations",
    description: "Generate deployment-ready system and AI design proposals.",
  },
  {
    title: "Team formation planner",
    description: "Turn skill gaps into a practical execution team blueprint.",
  },
  {
    title: "Pitch deck & story",
    description: "Export investor-ready decks with a single click.",
  },
];

const WORKFLOW = [
  { step: "Discover", detail: "Identify the highest-impact problem." },
  { step: "Intelligence", detail: "Gather market context and stakeholders." },
  { step: "Validate", detail: "Score idea feasibility and demand." },
  { step: "Design", detail: "Build solution and architecture strategy." },
  { step: "Present", detail: "Publish pitch decks and launch plans." },
];

const AGENTS = [
  {
    title: "Discovery Agent",
    description: "Find problem spaces with the strongest impact signals.",
  },
  {
    title: "Validation Agent",
    description: "Assess demand, competition, and execution risk.",
  },
  {
    title: "Architecture Agent",
    description: "Recommend scalable, student-friendly tech architectures.",
  },
];

const TESTIMONIALS = [
  {
    quote: "InnovatorOS turned our vague idea into a clear roadmap and pitch in one afternoon.",
    name: "Aisha M.",
    role: "Founder, Campus Startup",
  },
  {
    quote: "The workflow feels polished, fast, and made it easy to communicate our vision.",
    name: "Daniel K.",
    role: "Product Designer",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-[1400px] space-y-16 px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] items-center">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-3 rounded-full border border-accent/20 bg-accent/10 px-4 py-2 text-sm text-accent">
            <span className="h-2.5 w-2.5 rounded-full bg-accent" />
            Designed for founders, builders, and student teams
          </div>
          <div className="space-y-5">
            <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">
              The AI operating system for turning ideas into investor-ready products.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-muted">
              Discover high-potential problems, validate solutions, build architecture, and export polished pitch decks — all from one modern workflow.
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Link to="/innovatoros" className="button button-primary inline-flex items-center justify-center gap-2 px-6 py-4">
              Launch InnovatorOS
            </Link>
            <Link to="/signup" className="button button-outline inline-flex items-center justify-center gap-2 px-6 py-4">
              Start free trial
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="rounded-[20px] border border-white/10 bg-[#111111]/95 px-5 py-4 text-white">
                <p className="text-2xl font-semibold">{stat.value}</p>
                <p className="mt-2 text-sm text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-[#0f0f0f]/95 p-6 shadow-glow">
          <div className="flex items-center justify-between rounded-[20px] border border-white/10 bg-white/5 px-4 py-3 text-sm text-muted">
            <span>Live project dashboard</span>
            <span className="rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.24em] text-accent">Beta</span>
          </div>
          <div className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[20px] border border-white/10 bg-[#111111]/95 p-5">
                <p className="text-xs uppercase tracking-[0.24em] text-muted">Project score</p>
                <p className="mt-3 text-3xl font-semibold text-white">89 / 100</p>
              </div>
              <div className="rounded-[20px] border border-white/10 bg-[#111111]/95 p-5">
                <p className="text-xs uppercase tracking-[0.24em] text-muted">Stage</p>
                <p className="mt-3 text-3xl font-semibold text-white">Validation</p>
              </div>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-[#111111]/95 p-5">
              <div className="flex items-center justify-between text-sm text-muted">
                <span>Problem discovery</span>
                <span>89%</span>
              </div>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[89%] rounded-full bg-accent" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[20px] border border-white/10 bg-[#111111]/95 p-5">
                <p className="text-sm text-muted">Next step</p>
                <p className="mt-2 text-white">Review competitive landscape</p>
              </div>
              <div className="rounded-[20px] border border-white/10 bg-[#111111]/95 p-5">
                <p className="text-sm text-muted">Confidence</p>
                <p className="mt-2 text-white">High</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="product" className="grid gap-6">
        <div className="space-y-3">
          <p className="text-sm uppercase tracking-[0.24em] text-accent">Product</p>
          <h2 className="text-3xl font-semibold text-white">Everything your team needs in a premium product flow.</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="rounded-[24px] border border-white/10 bg-[#111111]/95 p-6 shadow-glow">
              <h3 className="text-xl font-semibold text-white">{feature.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="workflow" className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-3">
          <p className="text-sm uppercase tracking-[0.24em] text-accent">Workflow</p>
          <h2 className="text-3xl font-semibold text-white">A timeline built for high-velocity product teams.</h2>
          <p className="max-w-xl text-muted">
            Follow a simple, actionable path from discovery to pitch, with each stage surfaced in clean, card-based steps.
          </p>
        </div>
        <div className="space-y-4">
          {WORKFLOW.map((item, index) => (
            <div key={item.step} className="flex items-start gap-4 rounded-[24px] border border-white/10 bg-[#111111]/95 p-6 shadow-glow">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-lg font-semibold text-white">
                {index + 1}
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white">{item.step}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="agents" className="grid gap-6">
        <div className="space-y-3">
          <p className="text-sm uppercase tracking-[0.24em] text-accent">AI Agents</p>
          <h2 className="text-3xl font-semibold text-white">Intelligent assistants for every phase.</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {AGENTS.map((agent) => (
            <div key={agent.title} className="rounded-[24px] border border-white/10 bg-[#111111]/95 p-6 shadow-glow">
              <h3 className="text-xl font-semibold text-white">{agent.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted">{agent.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="customers" className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-3">
          <p className="text-sm uppercase tracking-[0.24em] text-accent">Customers</p>
          <h2 className="text-3xl font-semibold text-white">Loved by founders and campus teams.</h2>
          <p className="max-w-xl text-muted">
            InnovatorOS brings clarity to every stage, helping teams share stronger ideas and better presentations.
          </p>
        </div>
        <div className="grid gap-4">
          {TESTIMONIALS.map((item) => (
            <div key={item.name} className="rounded-[24px] border border-white/10 bg-[#111111]/95 p-6 shadow-glow">
              <p className="text-lg leading-8 text-white">“{item.quote}”</p>
              <div className="mt-5 space-y-1 text-sm text-muted">
                <p>{item.name}</p>
                <p className="uppercase tracking-[0.24em] text-accent">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[28px] border border-white/10 bg-[#0d0d0d]/95 p-10 shadow-glow">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.24em] text-accent">Ready to move faster?</p>
            <h2 className="text-4xl font-semibold text-white">Start the AI-powered workflow that keeps your team aligned.</h2>
            <p className="max-w-2xl text-muted">
              Get started with InnovatorOS and turn your next idea into a polished, high-confidence pitch.
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link to="/innovatoros" className="button button-primary inline-flex items-center justify-center gap-2 px-6 py-4">
              Launch InnovatorOS
            </Link>
            <Link to="/signup" className="button button-outline inline-flex items-center justify-center gap-2 px-6 py-4">
              Create account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
