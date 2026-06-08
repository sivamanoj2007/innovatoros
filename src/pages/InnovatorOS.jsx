import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

const FLOW_STEPS = [
  {
    key: "discover",
    title: "Discover",
    subtitle: "Problem Discovery",
    description: "Start from a single query and find the highest-impact problem fit for your skills.",
  },
  {
    key: "understand",
    title: "Understand",
    subtitle: "Problem Intelligence",
    description: "Analyze context, stakeholders, and industry evidence for your chosen problem.",
  },
  {
    key: "validate",
    title: "Validate",
    subtitle: "Validation Agent",
    description: "Measure demand, feasibility, and market readiness before you commit.",
  },
  {
    key: "analyze",
    title: "Analyze",
    subtitle: "Solution Landscape",
    description: "Compare existing solutions and uncover real opportunity gaps.",
  },
  {
    key: "innovate",
    title: "Innovate",
    subtitle: "Innovation Agent",
    description: "Create AI-powered enhancements and unique product directions.",
  },
  {
    key: "architect",
    title: "Architect",
    subtitle: "Architecture Agent",
    description: "Generate a technical architecture that supports your chosen innovation.",
  },
  {
    key: "plan",
    title: "Plan",
    subtitle: "Roadmap Agent",
    description: "Turn the architecture into a week-by-week execution roadmap.",
  },
  {
    key: "build",
    title: "Build",
    subtitle: "Team Formation",
    description: "Allocate roles, tasks, and deliverables for a focused student team.",
  },
  {
    key: "resources",
    title: "Resource Recommendation",
    subtitle: "Resources Agent",
    description: "Generate task-specific learning resources for every role.",
  },
  {
    key: "present",
    title: "Present",
    subtitle: "Pitch Deck Agent",
    description: "Produce presentation-ready storytelling for your project.",
  },
  {
    key: "predict",
    title: "Predict",
    subtitle: "Success Predictor",
    description: "Score the project on innovation, feasibility, and hackathon potential.",
  },
];

const domainHints = [
  { match: /health|medical|clinic|hospital/i, domain: "Healthcare" },
  { match: /agri|farm|crop|agriculture/i, domain: "Agriculture" },
  { match: /edu|school|college|student/i, domain: "Education" },
  { match: /transport|mobility|traffic|commute/i, domain: "Smart Mobility" },
  { match: /energy|power|solar|battery/i, domain: "Clean Energy" },
];

function normalizeDomain(query) {
  const found = domainHints.find((hint) => hint.match.test(query));
  return found ? found.domain : "Technology";
}

function generateProblems(query) {
  const domain = normalizeDomain(query);
  return [
    {
      id: "problem-1",
      title: `${domain} Accessibility Assistant`,
      domain,
      impactScore: "9.2",
      difficulty: "Medium",
      requiredSkills: ["AI", "Data Analysis", "UX Design"],
      source: "Academic Research",
      sourceType: "Report",
      problemStatement: `Students and campus users struggle to access tailored ${domain.toLowerCase()} services because existing systems are fragmented, hard to navigate, and do not adapt to individual needs.`,
      description: `A system that surfaces personalized guidance, appointment coordination, and access support for ${domain.toLowerCase()} scenarios.`,
    },
    {
      id: "problem-2",
      title: `Smart Resource Planning for ${domain}`,
      domain,
      impactScore: "8.6",
      difficulty: "Medium",
      requiredSkills: ["Systems Thinking", "Frontend", "Backend"],
      source: "Market Survey",
      sourceType: "Trend Data",
      problemStatement: `Teams in ${domain.toLowerCase()} settings waste time and effort because they cannot plan resources dynamically around demand, logistics, and stakeholder availability.`,
      description: `A planning tool that optimizes resource allocation, schedules, and task handoffs for campus and community projects.`,
    },
    {
      id: "problem-3",
      title: `AI-Powered Insight Tracker`,
      domain,
      impactScore: "8.9",
      difficulty: "High",
      requiredSkills: ["ML", "APIs", "Product Strategy"],
      source: "Competitive Scan",
      sourceType: "Startup Benchmark",
      problemStatement: `Decision makers in ${domain.toLowerCase()} initiatives lack real-time insight into which problems are most urgent and which opportunities are already saturated.`,
      description: `A tracker that consolidates signals from usage, performance, and competitor activity to prioritize high-value work.`,
    },
    {
      id: "problem-4",
      title: `Predictive Engagement Platform for ${domain}`,
      domain,
      impactScore: "8.4",
      difficulty: "Medium",
      requiredSkills: ["Data Science", "React", "API Design"],
      source: "User Interview Synthesis",
      sourceType: "Insight",
      problemStatement: `Students and staff in ${domain.toLowerCase()} programs disengage because the experience is not personalized and does not respond to their context or goals.`,
      description: `A platform that predicts engagement and suggests the next best action for each user.`,
    },
    {
      id: "problem-5",
      title: `Context-aware Collaboration Hub`,
      domain,
      impactScore: "8.7",
      difficulty: "Medium",
      requiredSkills: ["UX", "Backend Architecture", "Integration"],
      source: "Industry Trend Report",
      sourceType: "Forecast",
      problemStatement: `Cross-functional teams in ${domain.toLowerCase()} projects lose momentum because collaboration tools ignore context, role clarity, and evolving requirements.`,
      description: `A hub that keeps everyone aligned with the right documents, messages, and next steps in one place.`,
    },
    {
      id: "problem-6",
      title: `Adaptive Feedback Loop for ${domain}`,
      domain,
      impactScore: "8.3",
      difficulty: "Low",
      requiredSkills: ["Automation", "Analytics", "Product Strategy"],
      source: "Academic + Market Fusion",
      sourceType: "Synthesis",
      problemStatement: `Product teams rarely receive timely, actionable feedback for ${domain.toLowerCase()} efforts, causing slow iteration and missed improvement opportunities.`,
      description: `An automated feedback system that adapts based on usage patterns and stakeholder reviews.`,
    },
  ];
}

function generateSearchSources(query) {
  return [
    {
      id: "source-1",
      name: "AI Research Dossier",
      description: `Matched academic research and AI studies against '${query}'.`,
      type: "Report",
    },
    {
      id: "source-2",
      name: "Market Survey Feed",
      description: "Aggregated demand signals from student and campus use cases.",
      type: "Survey",
    },
    {
      id: "source-3",
      name: "Startup Benchmark",
      description: "Reviewed early-stage product benchmarks across related domains.",
      type: "Benchmark",
    },
    {
      id: "source-4",
      name: "UX Insight Summary",
      description: "Synthesized user pain points and feature gaps from problem research.",
      type: "Insight",
    },
  ];
}

function normalizeSimilarity(similarity) {
  const value = Number(similarity);
  if (!Number.isFinite(value)) return null;
  if (value > 1) return Math.min(1, value / 100);
  return Math.min(1, Math.max(0, value));
}

function getRetrievalConfidence(similarity) {
  const score = normalizeSimilarity(similarity);
  if (score === null) {
    return { label: "Retrieval confidence unavailable", variant: "unknown", display: "N/A" };
  }

  if (score >= 0.9) {
    return { label: "High Match", variant: "high", display: `${Math.round(score * 100)}%` };
  }

  if (score >= 0.75) {
    return { label: "Good Match", variant: "good", display: `${Math.round(score * 100)}%` };
  }

  if (score >= 0.6) {
    return { label: "Moderate Match", variant: "moderate", display: `${Math.round(score * 100)}%` };
  }

  return { label: "Low Match", variant: "low", display: `${Math.round(score * 100)}%` };
}

function formatScore(value) {
  if (!Number.isFinite(value)) return "0.0";
  return Number(value).toFixed(1);
}

function scoreClass(value) {
  if (!Number.isFinite(value)) return "low";
  const score = Number(value);
  if (score >= 8) return "high";
  if (score >= 5) return "medium";
  return "low";
}

function generateIntelligence(problem) {
  return {
    overview: `The ${problem.title} explores a high-value ${problem.domain.toLowerCase()} challenge with strong student adoption potential. It combines domain-specific research, existing system gaps, and measurable impact.`,
    stakeholders: [
      "Students and campus staff",
      "Project mentors and faculty",
      "Local service providers",
      "Hackathon judges and sponsors",
    ],
    challenges: [
      `Fragmented user workflows in ${problem.domain.toLowerCase()}`,
      "Limited visibility into real-time user needs",
      "Existing solutions are often generic or siloed",
    ],
    marketNeed: `There is a strong market need for tailored ${problem.domain.toLowerCase()} tools that connect students with intelligent, actionable guidance.`,
    insights: [
      "High student demand for assistive AI features",
      "Strong alignment with government innovation initiatives",
      "Opportunity to combine data, automation, and user-first design",
    ],
    statistics: [
      { label: "Adoption Potential", value: "85%" },
      { label: "Growth Opportunity", value: "72%" },
      { label: "Competitive Gap", value: "64%" },
    ],
  };
}

function generateValidation(problem) {
  return {
    demandScore: 86,
    competitionScore: 42,
    feasibilityScore: 74,
    marketRelevance: 81,
    impactScore: 88,
    recommendation: "Highly Recommended",
    summary: `The ${problem.title} is strongly positioned for a student innovation track because it balances impact and buildability while addressing a real pain point in ${problem.domain.toLowerCase()}.`,
  };
}

function generateSolutions(problem) {
  return [
    {
      id: "solution-1",
      name: "Adaptive Workflow Dashboard",
      technology: "React, Node.js, PostgreSQL",
      advantages: "Fast decision support for users and mentors.",
      disadvantages: "Requires rich integration with existing campus tools.",
      limitations: "May need refinement for manual data inputs.",
    },
    {
      id: "solution-2",
      name: "Smart Notification Engine",
      technology: "Python, Flask, OpenAI APIs",
      advantages: "Delivers personalized guidance to students in real time.",
      disadvantages: "Depends on quality of sensor and usage data.",
      limitations: "Initial onboarding requires careful UX design.",
    },
    {
      id: "solution-3",
      name: "Insight Collaboration Hub",
      technology: "Next.js, GraphQL, MongoDB",
      advantages: "Connects problem solvers with domain expertise automatically.",
      disadvantages: "Complex team coordination requirements.",
      limitations: "May need a strong moderation layer for shared content.",
    },
  ];
}

function generateInnovations(problem, solution) {
  const title = solution?.name || problem.title;
  const opportunities = [
    `${title} with AI-driven personalization`,
    "Predictive recommendation engine",
    "Integrated evaluation dashboard",
  ];

  return {
    innovationOpportunities: opportunities.map((text, index) => ({
      id: `innovation-${index + 1}`,
      title: text,
      description: `Opportunity ${index + 1}: ${text}`,
    })),
    differentiationAnalysis: `This innovation path combines problem intelligence with market gaps and focuses on differentiated workflows, predictive guidance, and collaboration support.`,
    novelFeatures: [
      "Adaptive action prompts that surface the next best step based on user context.",
      "Multi-stakeholder alignment dashboards that keep teams synchronized across progress and decisions.",
      "Predictive gap alerts that highlight where existing solutions are missing critical workflow handoffs.",
    ],
    innovationScore: 7.8,
    innovationRoadmap: [
      { phase: "Phase 1", focus: "Define the strongest innovation path and build a minimum viable feature set." },
      { phase: "Phase 2", focus: "Prototype core differentiation features and validate with target users." },
      { phase: "Phase 3", focus: "Refine the product experience and prepare the architecture for scaling." },
    ],
    recommendedInnovationPath: "Prioritize a unified workflow experience that bridges data, stakeholder collaboration, and predictive guidance.",
  };
}

function generateArchitecture(innovation) {
  const title = innovation?.title || innovation?.name || "Selected innovation path";
  return {
    systemOverview: `A technical blueprint tailored to the selected innovation path: ${title}. This architecture combines a React frontend, a Node.js/Express API backend, PostgreSQL persistence, and an AI layer to support adaptive workflows, predictive recommendations, and collaboration features.`,
    architectureDiagram: {
      user: "User",
      frontend: "React SPA with workflow pages and dashboard components",
      backendApi: "Express API server with stage orchestration and report endpoints",
      database: "PostgreSQL relational database for problems, reports, and project state",
      aiLayer: "LLM orchestration using Gemini with ChromaDB retrieval and embeddings",
      externalServices: [
        "Authentication provider",
        "Analytics and telemetry",
        "Notification/email service",
      ],
    },
    frontendArchitecture: {
      framework: "React",
      uiComponents: "Stage cards, selection grids, detail panels, timeline views",
      stateManagement: "React Context + hooks",
      authenticationStrategy: "OAuth/OpenID Connect or token-based auth with secure session storage",
    },
    backendArchitecture: {
      framework: "Node.js",
      apiStructure: "REST endpoints for workflow stages and report retrieval",
      serviceLayerDesign: "Dedicated services for discovery, intelligence, validation, innovation, and architecture generation",
      agentOrchestratorDesign: "Central orchestrator that coordinates stage payloads, prompts, AI calls, and persistence",
    },
    databaseDesign: {
      tables: [
        { name: "Users", description: "Stores user credentials, profile info, and access roles." },
        { name: "Projects", description: "Tracks project state, selected problem, and stage progress." },
        { name: "Problems", description: "Captures discovered problem statements and metadata." },
        { name: "IntelligenceReports", description: "Holds problem intelligence analyses and stakeholder insights." },
        { name: "ValidationReports", description: "Persists validation scores, risks, and opportunities." },
        { name: "InnovationReports", description: "Saves selected innovation paths and differentiation analysis." },
        { name: "ArchitecturePlans", description: "Records generated architecture blueprints and implementation strategies." },
      ],
      relationships: `A project links to a chosen problem and its associated intelligence, validation, innovation, and architecture artifacts. ArchitecturePlans reference the selected innovation path and upstream reports.`,
    },
    aiLayer: {
      llmProvider: "Gemini API",
      ragComponents: "ChromaDB for vector retrieval and a semantic search layer",
      embeddingModel: "textembedding-gecko-001",
      vectorDatabase: "ChromaDB",
      promptOrchestrator: "Stage-based prompt templates that inject problem, validation, and innovation context into architecture generation.",
    },
    integrations: [
      { name: "Authentication", recommendation: "Auth0 or Firebase Auth" },
      { name: "Email Services", recommendation: "SendGrid or Mailgun" },
      { name: "Analytics", recommendation: "Google Analytics or Plausible" },
      { name: "Third-Party APIs", recommendation: "Campus data connectors and notification services" },
    ],
    techStack: {
      frontend: "React, Vite, Tailwind CSS",
      backend: "Node.js, Express",
      database: "PostgreSQL",
      aiLayer: "Gemini API, ChromaDB, embeddings",
      deployment: "Docker, Vercel/Render",
    },
    complexityAssessment: {
      technicalComplexity: "Medium",
      scalability: "Medium",
      maintenanceComplexity: "Medium",
    },
    timeline: {
      phase1: "MVP design and core workflow implementation (2-3 weeks)",
      phase2: "Enhanced AI interactions and integration polish (3-4 weeks)",
      phase3: "Production hardening and scaling (2-3 weeks)",
    },
    implementationStrategy: [
      { step: "Step 1", detail: "Build the stage-driven frontend and selected innovation flow." },
      { step: "Step 2", detail: "Implement the backend orchestrator and stage APIs." },
      { step: "Step 3", detail: "Wire the AI layer with Gemini and ChromaDB retrieval." },
      { step: "Step 4", detail: "Persist reports and validate the architecture against the innovation path." },
      { step: "Step 5", detail: "Deploy the MVP and iterate based on user feedback." },
    ],
  };
}

function generateRoadmap(problem, validation, landscape, innovation, architecture) {
  const projectName = problem?.title || "Selected project";
  const innovationFocus = innovation?.recommendedInnovationPath || innovation?.innovationOpportunities?.[0]?.title || "the selected innovation path";

  return {
    projectPhases: [
      { phase: "Phase 1", title: "Research & Setup", description: `Validate the innovation path for ${projectName}, confirm architecture assumptions, and establish the project foundation.` },
      { phase: "Phase 2", title: "Core Development", description: "Build the stage-based frontend, backend orchestration, and supporting data model." },
      { phase: "Phase 3", title: "AI Integration", description: "Connect Gemini, embeddings, and ChromaDB to deliver the innovation-driven experience." },
      { phase: "Phase 4", title: "Testing & Validation", description: "Validate system workflows, architecture outputs, and AI-driven recommendations." },
      { phase: "Phase 5", title: "Deployment", description: "Deploy to production, configure telemetry, and prepare for user feedback." },
    ],
    weeklyRoadmap: [
      {
        week: "Week 1",
        objectives: ["Align the team on the selected innovation path", "Set up the repository, auth, and core architecture scaffold"],
        deliverables: ["Project plan", "Auth + frontend/backend skeleton"],
        expectedOutcomes: ["Clear project scope", "Working development baseline"],
      },
      {
        week: "Week 2",
        objectives: ["Implement frontend workflow pages and backend stage APIs", "Model project and report persistence"],
        deliverables: ["Workflow UI", "API endpoints and database schema"],
        expectedOutcomes: ["Functional stage navigation", "Data persistence in place"],
      },
      {
        week: "Week 3",
        objectives: ["Integrate AI orchestration and RAG retrieval", "Wire the architecture report generation flow"],
        deliverables: ["Gemini/Chroma integration", "Architecture stage output"],
        expectedOutcomes: ["AI-driven innovation support", "Tailored architecture generation"],
      },
      {
        week: "Week 4",
        objectives: ["Build the roadmap agent output and test execution scenarios", "Review the innovation and architecture bonds"],
        deliverables: ["Roadmap dashboard", "Validation test cases"],
        expectedOutcomes: ["Actionable execution plan", "Roadmap aligned with architecture"],
      },
      {
        week: "Week 5",
        objectives: ["Polish integrations, UX, and monitoring", "Prepare deployment automation"],
        deliverables: ["Integrated analytics", "Deployment config"],
        expectedOutcomes: ["Stable MVP", "Observability ready"],
      },
      {
        week: "Week 6",
        objectives: ["Deploy the application and gather early feedback", "Prioritize next sprint items based on risks and success metrics"],
        deliverables: ["Live MVP", "Feedback backlog"],
        expectedOutcomes: ["Production release", "Refinement backlog"],
      },
    ],
    milestones: [
      { id: "milestone-1", name: "Problem Validation Complete", description: "Validation report confirms demand, feasibility, and positioning." },
      { id: "milestone-2", name: "MVP Complete", description: "Core workflow, architecture, and innovation path are implemented." },
      { id: "milestone-3", name: "AI Integration Complete", description: "The AI layer accurately supports the innovation experience." },
      { id: "milestone-4", name: "Deployment Ready", description: "The product is ready for release with monitoring and auth." },
    ],
    riskAreas: [
      { type: "Technical Risks", description: "AI integration complexity and retrieval quality could delay delivery." },
      { type: "Resource Risks", description: "Limited expertise or team bandwidth may slow progress." },
      { type: "Timeline Risks", description: "Architecture uncertainty or scope creep could extend the schedule." },
    ],
    successMetrics: [
      { metric: "Response Time", target: "< 300ms for core API calls" },
      { metric: "User Adoption", target: "70% of early testers complete the workflow." },
      { metric: "Accuracy", target: "80% relevance for innovation and architecture recommendations." },
      { metric: "Retrieval Quality", target: "90% high-quality RAG context for problem queries." },
    ],
    executionStrategy: [
      "Authentication",
      "Problem Discovery",
      "Validation",
      "Innovation",
      "Architecture",
      "Deployment",
    ],
  };
}

function generateTeamPlan() {
  return [
    {
      role: "Frontend Developer",
      responsibilities: "Build the UX, search flow, and visualization dashboards.",
      deliverables: "Interactive search bar, stage cards, and responsive UI.",
      deadline: "Week 2",
    },
    {
      role: "Backend Developer",
      responsibilities: "Implement API orchestration, data flow, and stage services.",
      deliverables: "Node.js backend, database integration, API endpoints.",
      deadline: "Week 3",
    },
    {
      role: "AI Engineer",
      responsibilities: "Develop retrieval and prompt orchestration for the innovation pipeline.",
      deliverables: "Problem discovery and validation agent logic.",
      deadline: "Week 3",
    },
    {
      role: "UI/UX Designer",
      responsibilities: "Design clear stage transitions, user feedback, and presentation content.",
      deliverables: "Flow states, pitch deck layout, and interaction polish.",
      deadline: "Week 4",
    },
  ];
}

function generateResources() {
  return [
    {
      title: "OpenAI Prompt Engineering Guide",
      type: "Article",
      source: "OpenAI",
      url: "https://platform.openai.com/docs/guides/prompting",
    },
    {
      title: "Modern React Patterns",
      type: "Video",
      source: "YouTube",
      url: "https://www.youtube.com/watch?v=Ke90Tje7VS0",
    },
    {
      title: "System Architecture Best Practices",
      type: "Blog",
      source: "Medium",
      url: "https://medium.com/system-design"
    },
  ];
}

function generatePitchDeck(problem, validation, innovation, architecture) {
  return {
    title: `${problem.title} — InnovatorOS Pitch Deck`,
    problemStatement: problem.description,
    solutionOverview: `A guided AI workflow that solves ${problem.domain.toLowerCase()} challenges with data-driven recommendations and technical guidance.`,
    validationHighlights: `Approved as ${validation.recommendation} with a demand score of ${validation.demandScore} and feasibility above 70%.`, 
    innovationHighlights: `${innovation.title} focuses on personalization, predictive guidance, and evaluation dashboards.`,
    architectureSummary: `A React + Node.js architecture with PostgreSQL, AI orchestration, and scalable deployment.`,
    impact: `Improves student outcomes while enabling faster product validation and execution.`,
    futureScope: `Expand into adjacent domains, add more integrations, and automate outcome tracking.`,
  };
}

function generatePrediction(problem, validation, architecture) {
  return {
    innovationScore: 90,
    feasibilityScore: validation.feasibilityScore,
    marketRelevanceScore: validation.marketRelevance,
    technicalComplexityScore: 68,
    successPotential: "Excellent",
    recommendation: "Proceed with an MVP and focus on rapid prototyping for early user feedback.",
  };
}

async function requestStageData(stage, payload) {
  try {
    const response = await fetch("/api/flow", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ stage, payload }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data?.success && data?.data) {
        return data.data;
      }
    }
  } catch (err) {
    // Ignore and fallback to local generation.
  }

  return localStageData(stage, payload);
}

function localStageData(stage, payload) {
  switch (stage) {
    case "discover":
      return {
        problems: generateProblems(payload.query),
        sources: generateSearchSources(payload.query),
        summary: `Search results aggregated from four external source types for query: '${payload.query}'.`,
      };
    case "understand":
      return { intelligence: generateIntelligence(payload.problem) };
    case "validate":
      return { validation: generateValidation(payload.problem) };
    case "analyze":
      return { solutions: generateSolutions(payload.problem) };
    case "innovate":
      return { innovationReport: generateInnovations(payload.problem, payload.solution) };
    case "architect":
      return { architecture: generateArchitecture(payload.innovation) };
    case "plan":
      return { roadmap: generateRoadmap(
        payload.problem,
        payload.validationReport || payload.validation,
        payload.solutionLandscapeReport || payload.landscape || payload.solutionLandscape,
        payload.innovationReport,
        payload.architecture
      ) };
    case "build":
      return { teamPlan: generateTeamPlan() };
    case "resources":
      return { resources: generateResources() };
    case "present":
      return {
        pitchDeck: generatePitchDeck(
          payload.problem,
          payload.validation,
          payload.innovation,
          payload.architecture
        ),
      };
    case "predict":
      return {
        prediction: generatePrediction(
          payload.problem,
          payload.validation,
          payload.architecture
        ),
      };
    default:
      return {};
  }
}

export default function InnovatorOS() {
  const [query, setQuery] = useState("");
  const [activeStage, setActiveStage] = useState(0);
  const [problems, setProblems] = useState([]);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [intelligence, setIntelligence] = useState(null);
  const [validation, setValidation] = useState(null);
  const [solutions, setSolutions] = useState([]);
  const [comparison, setComparison] = useState([]);
  const [commonGaps, setCommonGaps] = useState([]);
  const [improvementOpportunities, setImprovementOpportunities] = useState([]);
  const [selectedSolution, setSelectedSolution] = useState(null);
  const [innovationReport, setInnovationReport] = useState(null);
  const [innovations, setInnovations] = useState([]);
  const [selectedInnovation, setSelectedInnovation] = useState(null);
  const [architecture, setArchitecture] = useState(null);
  const [roadmap, setRoadmap] = useState({});
  const [teamPlan, setTeamPlan] = useState([]);
  const [resources, setResources] = useState([]);
  const [pitchDeck, setPitchDeck] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [searchSources, setSearchSources] = useState([]);
  const [searchSummary, setSearchSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const currentStep = FLOW_STEPS.find((step) => location.pathname.endsWith(step.key)) || FLOW_STEPS[0];
  const currentStageIndex = FLOW_STEPS.findIndex((step) => step.key === currentStep.key);

  const currentStageText = {
    discover: "Discovering problems from research, market, and user signals.",
    understand: "Understanding the chosen problem in depth.",
    validate: "Validating demand, feasibility, and market fit.",
    analyze: "Analyzing existing solutions and opportunity gaps.",
    innovate: "Exploring innovation directions and unique features.",
    architect: "Architecting a strong technical solution.",
    plan: "Planning the execution roadmap.",
    build: "Forming the team and assigning roles.",
    resources: "Gathering resources and learning paths.",
    present: "Creating a compelling presentation story.",
    predict: "Predicting the success potential of your project.",
  }[currentStep.key] || "Advancing through the workflow.";

  async function handleSearch(event) {
    event.preventDefault();
    if (!query.trim()) {
      setError("Please enter a query to begin the workflow.");
      return;
    }

    setError("");
    setLoading(true);

    const response = await requestStageData("discover", { query });
    setProblems(response.problems || []);
    setSearchSources(response.sources || []);
    setSearchSummary(response.summary || "");
    setSelectedProblem(null);
    setIntelligence(null);
    setValidation(null);
    setSolutions([]);
    setComparison([]);
    setCommonGaps([]);
    setImprovementOpportunities([]);
    setSelectedSolution(null);
    setInnovationReport(null);
    setInnovations([]);
    setSelectedInnovation(null);
    setArchitecture(null);
    setRoadmap({});
    setTeamPlan([]);
    setResources([]);
    setPitchDeck(null);
    setPrediction(null);
    setActiveStage(0);
    setLoading(false);
    navigate("discover");
  }

  function renderSearchBar() {
    return (
      <form onSubmit={handleSearch} className="flow-input-row top-search-bar">
        <input
          className="flow-search-input"
          placeholder="e.g. AI solutions for healthcare or education hackathon projects"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          disabled={loading}
        />
        <div className="stage-actions">
          <button type="submit" className="button button-primary" disabled={loading || !query.trim()}>
            Discover Problems
          </button>
          {loading && <span className="flow-status">Loading…</span>}
        </div>
      </form>
    );
  }

  async function chooseProblem(problem) {
    setSelectedProblem(problem);
    setLoading(true);
    const response = await requestStageData("understand", { problem });
    setIntelligence(response.intelligence || null);
    setActiveStage(1);
    setLoading(false);
    navigate("understand");
  }

  async function continueToValidation() {
    setLoading(true);
    const response = await requestStageData("validate", {
      problem: selectedProblem,
      intelligenceReport: intelligence,
    });
    setValidation(response.validation || null);
    setActiveStage(2);
    setLoading(false);
    navigate("validate");
  }

  async function continueToAnalysis() {
    setLoading(true);
    const response = await requestStageData("analyze", {
      problem: selectedProblem,
      intelligenceReport: intelligence,
      validationReport: validation,
    });
    setSolutions(response.solutions || []);
    setComparison(response.comparison || []);
    setCommonGaps(response.commonGaps || []);
    setImprovementOpportunities(response.improvementOpportunities || []);
    setSelectedSolution(null);
    setActiveStage(3);
    setLoading(false);
    navigate("analyze");
  }

  async function continueToInnovation() {
    const solution = selectedSolution || solutions[0];
    if (!solution) return;
    setSelectedSolution(solution);
    setLoading(true);
    const response = await requestStageData("innovate", {
      problem: selectedProblem,
      solution,
      intelligenceReport: intelligence,
      validationReport: validation,
      solutionLandscapeReport: {
        solutions,
        comparison,
        commonGaps,
        improvementOpportunities,
      },
    });
    setInnovationReport(response.innovationReport || null);
    setInnovations(response.innovationReport?.innovationOpportunities || []);
    setSelectedInnovation(null);
    setActiveStage(4);
    setLoading(false);
    navigate("innovate");
  }

  function chooseInnovation(innovation) {
    setSelectedInnovation(innovation);
  }

  async function continueToArchitecture() {
    const innovation = selectedInnovation || innovations[0];
    if (!innovation) return;
    setLoading(true);
    const response = await requestStageData("architect", {
      problem: selectedProblem,
      intelligenceReport: intelligence,
      validationReport: validation,
      solutionLandscapeReport: {
        solutions,
        comparison,
        commonGaps,
        improvementOpportunities,
      },
      innovationReport,
      recommendedInnovationPath: innovationReport?.recommendedInnovationPath,
      innovation,
    });
    setSelectedInnovation(innovation);
    setArchitecture(response.architecture || null);
    setActiveStage(5);
    setLoading(false);
    navigate("architect");
  }

  async function continueToPlan() {
    setLoading(true);
    const response = await requestStageData("plan", {
      problem: selectedProblem,
      validationReport: validation,
      solutionLandscapeReport: {
        solutions,
        comparison,
        commonGaps,
        improvementOpportunities,
      },
      innovationReport,
      architecture,
    });
    setRoadmap(response.roadmap || {});
    setActiveStage(6);
    setLoading(false);
    navigate("plan");
  }

  async function continueToTeam() {
    setLoading(true);
    const response = await requestStageData("build", {});
    setTeamPlan(response.teamPlan || []);
    setActiveStage(7);
    setLoading(false);
    navigate("build");
  }

  async function continueToResources() {
    setLoading(true);
    const response = await requestStageData("resources", {});
    setResources(response.resources || []);
    setActiveStage(8);
    setLoading(false);
    navigate("resources");
  }

  async function continueToPitch() {
    setLoading(true);
    const response = await requestStageData("present", {
      problem: selectedProblem,
      validation,
      innovation: selectedInnovation,
      architecture,
    });
    setPitchDeck(response.pitchDeck || null);
    setActiveStage(9);
    setLoading(false);
    navigate("present");
  }

  async function continueToPrediction() {
    setLoading(true);
    const response = await requestStageData("predict", {
      problem: selectedProblem,
      validation,
      architecture,
    });
    setPrediction(response.prediction || null);
    setActiveStage(10);
    setLoading(false);
    navigate("predict");
  }

  function renderStageContent() {
    switch (currentStageIndex) {
      case 0:
        return (
          <section className="stage-card">
            <div className="page-heading">
              <span className="section-label">Problem Discovery</span>
              <h2>Enter a single query to start the workflow</h2>
              <p>
                Use interests, skills, domains, or problem keywords to generate a set of validated innovation opportunities.
              </p>
            </div>

            {searchSummary && (
              <div className="stage-banner">
                <strong>Search summary:</strong> {searchSummary}
              </div>
            )}
            {searchSources.length > 0 && (
              <section className="search-sources">
                <h4>Sources queried</h4>
                <ul>
                  {searchSources.map((source) => (
                    <li key={source.id}>
                      <strong>{source.name}</strong> – {source.description}
                      <div className="source-meta">
                        <small>
                          {source.domain ? `${source.domain} · ` : ""}
                          {source.type}
                          {source.similarity ? ` · Similarity: ${source.similarity}` : ""}
                        </small>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {problems.length > 0 && (
              <div className="stage-banner">
                Found {problems.length} ideas from {searchSources.length} source categories.
              </div>
            )}
            {problems.length > 0 && (
              <div className="stage-grid">
                {problems.map((problem) => (
                  <article
                    key={problem.id}
                    className={`stage-card ${selectedProblem?.id === problem.id ? "selected" : ""}`}
                    onClick={() => chooseProblem(problem)}
                  >
                    <h3>{problem.title}</h3>
                    <p><strong>Problem statement:</strong> {problem.problemStatement}</p>
                    <p>{problem.description}</p>
                    <dl>
                      <dt>Domain</dt>
                      <dd>{problem.domain}</dd>
                      <dt>Impact</dt>
                      <dd>{problem.impactScore}</dd>
                      <dt>Difficulty</dt>
                      <dd>{problem.difficulty}</dd>
                      <dt>Skills</dt>
                      <dd>{problem.requiredSkills.join(", ")}</dd>
                      <dt>Source</dt>
                      <dd>{problem.source} · {problem.sourceType}</dd>
                    </dl>
                    {problem.similarity != null && (
                      <div className="confidence-row">
                        {(() => {
                          const confidence = getRetrievalConfidence(problem.similarity);
                          return (
                            <span className={`confidence-badge ${confidence.variant}`}>
                              {confidence.label} · {confidence.display}
                            </span>
                          );
                        })()}
                      </div>
                    )}
                    <div className="stage-actions">
                      <button type="button" className="button button-outline">
                        Select Problem
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        );
      case 1:
        return (
          <section className="stage-card">
            <div className="page-heading">
              <span className="section-label">Problem Intelligence</span>
              <h2>Understand the problem in depth</h2>
              <p>Review context, stakeholders, and market signals before validating your idea.</p>
            </div>
            <div className="stage-actions">
              <span className="flow-status">Selected problem: {selectedProblem?.title}</span>
            </div>
            <div className="stage-grid">
              <article className="stage-card">
                <h3>Problem Overview</h3>
                <p>{intelligence?.overview || "Generating the intelligence report for the selected problem..."}</p>
              </article>
              <article className="stage-card">
                <h3>Stakeholders</h3>
                <ul>
                  {intelligence?.stakeholders?.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
              <article className="stage-card">
                <h3>Current Challenges</h3>
                <ul>
                  {intelligence?.currentChallenges?.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
              <article className="stage-card">
                <h3>Impact Analysis</h3>
                <p>{intelligence?.impactAnalysis}</p>
              </article>
              <article className="stage-card">
                <h3>Existing Solution Limitations</h3>
                <ul>
                  {intelligence?.existingSolutionLimitations?.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
              <article className="stage-card">
                <h3>Innovation Opportunities</h3>
                <ul>
                  {intelligence?.innovationOpportunities?.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            </div>
            <article className="stage-card">
              <h3>Recommended Next Step</h3>
              <p>{intelligence?.recommendedNextStep}</p>
            </article>
            <div className="stage-actions">
              <button type="button" className="button button-primary" onClick={continueToValidation} disabled={loading || !intelligence}>
                Validate Problem
              </button>
            </div>
          </section>
        );
      case 2:
        return (
          <section className="stage-card">
            <div className="page-heading">
              <span className="section-label">Validation</span>
              <h2>Validate the idea with market and feasibility signals</h2>
              <p>Review demand, competition, and feasibility before moving into solution design.</p>
            </div>
            <div className="validation-grid">
              {[
                { label: "Demand", value: validation?.demandScore },
                { label: "Feasibility", value: validation?.feasibilityScore },
                { label: "Competition", value: validation?.competitionScore },
                { label: "Market Relevance", value: validation?.marketRelevance },
                { label: "Innovation Potential", value: validation?.innovationPotential },
              ].map((item) => (
                <article key={item.label} className="stage-card validation-card">
                  <div className="validation-card-header">
                    <h3>{item.label}</h3>
                    <span className={`score-pill ${scoreClass(item.value)}`}>
                      {formatScore(item.value)}
                    </span>
                  </div>
                  <div className="score-meter">
                    <div
                      className={`score-fill ${scoreClass(item.value)}`}
                      style={{ width: `${Math.min(100, Math.max(0, Number(item.value) || 0) * 10)}%` }}
                    />
                  </div>
                </article>
              ))}
            </div>
            <div className="stage-grid validation-details-grid">
              <article className="stage-card">
                <h3>Validation Summary</h3>
                <p>{validation?.summary}</p>
              </article>
              <article className="stage-card">
                <h3>Key Risks</h3>
                <ul className="validation-list">
                  {validation?.risks?.map((risk) => (
                    <li key={risk}>{risk}</li>
                  ))}
                </ul>
              </article>
              <article className="stage-card">
                <h3>Key Opportunities</h3>
                <ul className="validation-list">
                  {validation?.opportunities?.map((opportunity) => (
                    <li key={opportunity}>{opportunity}</li>
                  ))}
                </ul>
              </article>
            </div>
            <div className="validation-footer">
              <span className={`recommendation-badge ${scoreClass(validation?.demandScore)}`}>
                {validation?.recommendation}
              </span>
              <button type="button" className="button button-primary" onClick={continueToAnalysis} disabled={loading || !validation}>
                Analyze Existing Solutions
              </button>
            </div>
          </section>
        );
      case 3:
        return (
          <section className="stage-card">
            <div className="page-heading">
              <span className="section-label">Solution Landscape</span>
              <h2>Compare existing solutions and uncover innovation gaps</h2>
              <p>Review what competitors do, where they fall short, and how your idea can stand out.</p>
            </div>
            <div className="solution-grid">
              {solutions.map((solution) => (
                <article
                  key={solution.id}
                  className={`stage-card solution-card ${selectedSolution?.id === solution.id ? "selected" : ""}`}
                  onClick={() => setSelectedSolution(solution)}
                >
                  <h3>{solution.name}</h3>
                  <p>{solution.description}</p>
                  <dl>
                    <dt>Tech Stack</dt>
                    <dd>{solution.technologyStack || solution.technology}</dd>
                    <dt>Advantages</dt>
                    <dd>{solution.advantages}</dd>
                    <dt>Limitations</dt>
                    <dd>{solution.limitations}</dd>
                  </dl>
                </article>
              ))}
            </div>
            <section className="section">
              <div className="section-header">
                <h3>Solution Comparison</h3>
                <p>Side-by-side analysis of the current landscape.</p>
              </div>
              <div className="comparison-table-wrapper">
                <table className="comparison-table">
                  <thead>
                    <tr>
                      <th>Aspect</th>
                      <th>Solution A</th>
                      <th>Solution B</th>
                      <th>Solution C</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.map((item) => (
                      <tr key={item.aspect}>
                        <td>{item.aspect}</td>
                        <td>{item.optionA}</td>
                        <td>{item.optionB}</td>
                        <td>{item.optionC}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            <section className="section gap-section">
              <div className="section-header">
                <h3>Common Gaps</h3>
                <p>Recurring weaknesses across existing solutions.</p>
              </div>
              <ul className="gap-list">
                {commonGaps.map((gap) => (
                  <li key={gap}>{gap}</li>
                ))}
              </ul>
            </section>
            <section className="section gap-section">
              <div className="section-header">
                <h3>Innovation Opportunities</h3>
                <p>Areas where your idea can deliver meaningful differentiation.</p>
              </div>
              <ul className="gap-list">
                {improvementOpportunities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
            <div className="stage-actions">
              <button
                type="button"
                className="button button-primary"
                onClick={continueToInnovation}
                disabled={loading || !solutions.length}
              >
                Generate Innovation Plan
              </button>
            </div>
          </section>
        );
      case 4:
        return (
          <section className="stage-card">
            <div className="page-heading">
              <span className="section-label">Innovation</span>
              <h2>Discover new innovation paths</h2>
              <p>Review the innovation report and select the strongest path before generating the architecture.</p>
            </div>
            <div className="stage-actions innovation-header">
              <span className="flow-status">Selected problem: {selectedProblem?.title}</span>
              <span className={`recommendation-badge ${scoreClass(innovationReport?.innovationScore)}`}>
                Innovation Score: {innovationReport?.innovationScore || "—"}
              </span>
            </div>
            <article className="stage-card">
              <h3>Recommended Path</h3>
              <p>{innovationReport?.recommendedInnovationPath}</p>
            </article>
            <div className="stage-grid">
              {innovationReport?.innovationOpportunities?.map((item) => (
                <article
                  key={item.id}
                  className={`stage-card ${selectedInnovation?.id === item.id ? "selected" : ""}`}
                  onClick={() => chooseInnovation(item)}
                >
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
            <section className="section gap-section">
              <div className="section-header">
                <h3>Differentiation Analysis</h3>
              </div>
              <p>{innovationReport?.differentiationAnalysis}</p>
            </section>
            <section className="section gap-section">
              <div className="section-header">
                <h3>Novel Features</h3>
              </div>
              <ul className="gap-list">
                {innovationReport?.novelFeatures?.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </section>
            <section className="section gap-section">
              <div className="section-header">
                <h3>Innovation Roadmap</h3>
              </div>
              <ul className="gap-list">
                {innovationReport?.innovationRoadmap?.map((step) => (
                  <li key={step.phase}>
                    <strong>{step.phase}:</strong> {step.focus}
                  </li>
                ))}
              </ul>
            </section>
            <div className="stage-actions">
              <button
                type="button"
                className="button button-primary"
                onClick={continueToArchitecture}
                disabled={loading || !innovationReport || !innovations.length}
              >
                Generate Architecture
              </button>
            </div>
          </section>
        );
      case 5:
        return (
          <section className="stage-card">
            <div className="page-heading">
              <span className="section-label">Architecture</span>
              <h2>Generate your technical architecture</h2>
              <p>Review the tailored blueprint for the selected innovation path and move into execution planning.</p>
            </div>
            <article className="stage-card architecture-overview">
              <h3>System Overview</h3>
              <p>{architecture?.systemOverview}</p>
            </article>
            <section className="architecture-grid">
              <article className="stage-card">
                <h3>Architecture Diagram</h3>
                <dl>
                  <dt>User</dt>
                  <dd>{architecture?.architectureDiagram?.user}</dd>
                  <dt>Frontend</dt>
                  <dd>{architecture?.architectureDiagram?.frontend}</dd>
                  <dt>Backend API</dt>
                  <dd>{architecture?.architectureDiagram?.backendApi}</dd>
                  <dt>Database</dt>
                  <dd>{architecture?.architectureDiagram?.database}</dd>
                  <dt>AI Layer</dt>
                  <dd>{architecture?.architectureDiagram?.aiLayer}</dd>
                  <dt>External Services</dt>
                  <dd>{architecture?.architectureDiagram?.externalServices?.join(", ")}</dd>
                </dl>
              </article>
              <article className="stage-card">
                <h3>Frontend Architecture</h3>
                <ul>
                  <li><strong>Framework:</strong> {architecture?.frontendArchitecture?.framework}</li>
                  <li><strong>UI Components:</strong> {architecture?.frontendArchitecture?.uiComponents}</li>
                  <li><strong>State Management:</strong> {architecture?.frontendArchitecture?.stateManagement}</li>
                  <li><strong>Authentication:</strong> {architecture?.frontendArchitecture?.authenticationStrategy}</li>
                </ul>
              </article>
              <article className="stage-card">
                <h3>Backend Architecture</h3>
                <ul>
                  <li><strong>Framework:</strong> {architecture?.backendArchitecture?.framework}</li>
                  <li><strong>API Structure:</strong> {architecture?.backendArchitecture?.apiStructure}</li>
                  <li><strong>Service Layer:</strong> {architecture?.backendArchitecture?.serviceLayerDesign}</li>
                  <li><strong>Orchestrator:</strong> {architecture?.backendArchitecture?.agentOrchestratorDesign}</li>
                </ul>
              </article>
              <article className="stage-card">
                <h3>Database Design</h3>
                <ul>
                  {architecture?.databaseDesign?.tables?.map((table) => (
                    <li key={table.name}><strong>{table.name}:</strong> {table.description}</li>
                  ))}
                </ul>
                <p>{architecture?.databaseDesign?.relationships}</p>
              </article>
            </section>
            <section className="architecture-grid">
              <article className="stage-card">
                <h3>AI Layer</h3>
                <ul>
                  <li><strong>LLM Provider:</strong> {architecture?.aiLayer?.llmProvider}</li>
                  <li><strong>RAG Components:</strong> {architecture?.aiLayer?.ragComponents}</li>
                  <li><strong>Embedding Model:</strong> {architecture?.aiLayer?.embeddingModel}</li>
                  <li><strong>Vector Database:</strong> {architecture?.aiLayer?.vectorDatabase}</li>
                  <li><strong>Orchestration:</strong> {architecture?.aiLayer?.promptOrchestrator}</li>
                </ul>
              </article>
              <article className="stage-card">
                <h3>Tech Stack</h3>
                <ul>
                  <li><strong>Frontend:</strong> {architecture?.techStack?.frontend}</li>
                  <li><strong>Backend:</strong> {architecture?.techStack?.backend}</li>
                  <li><strong>Database:</strong> {architecture?.techStack?.database}</li>
                  <li><strong>AI Layer:</strong> {architecture?.techStack?.aiLayer}</li>
                  <li><strong>Deployment:</strong> {architecture?.techStack?.deployment}</li>
                </ul>
              </article>
              <article className="stage-card">
                <h3>Complexity Assessment</h3>
                <ul>
                  <li><strong>Technical Complexity:</strong> {architecture?.complexityAssessment?.technicalComplexity}</li>
                  <li><strong>Scalability:</strong> {architecture?.complexityAssessment?.scalability}</li>
                  <li><strong>Maintenance Complexity:</strong> {architecture?.complexityAssessment?.maintenanceComplexity}</li>
                </ul>
              </article>
            </section>
            <section className="stage-card timeline-card">
              <h3>Estimated Timeline</h3>
              <ul>
                <li><strong>Phase 1:</strong> {architecture?.timeline?.phase1}</li>
                <li><strong>Phase 2:</strong> {architecture?.timeline?.phase2}</li>
                <li><strong>Phase 3:</strong> {architecture?.timeline?.phase3}</li>
              </ul>
            </section>
            <section className="stage-card strategy-card">
              <h3>Implementation Strategy</h3>
              <ol>
                {architecture?.implementationStrategy?.map((item) => (
                  <li key={item.step}>{item.step}: {item.detail}</li>
                ))}
              </ol>
            </section>
            <div className="stage-actions">
              <button type="button" className="button button-primary" onClick={continueToPlan} disabled={loading || !architecture}>
                Generate Roadmap
              </button>
            </div>
          </section>
        );
      case 6:
        return (
          <section className="stage-card">
            <div className="page-heading">
              <span className="section-label">Roadmap</span>
              <h2>Turn the architecture into a clear roadmap</h2>
              <p>Review the execution plan built from your innovation path and architecture report.</p>
            </div>
            <section className="section">
              <h3>Project Phases</h3>
              <div className="phase-grid">
                {roadmap.projectPhases?.map((phase) => (
                  <article key={phase.phase} className="stage-card">
                    <h4>{phase.phase}</h4>
                    <strong>{phase.title}</strong>
                    <p>{phase.description}</p>
                  </article>
                ))}
              </div>
            </section>
            <section className="section">
              <h3>Weekly Roadmap</h3>
              <div className="roadmap-grid">
                {roadmap.weeklyRoadmap?.map((week) => (
                  <article key={week.week} className="stage-card">
                    <h4>{week.week}</h4>
                    <p><strong>Objectives:</strong></p>
                    <ul>
                      {week.objectives?.map((item) => (<li key={item}>{item}</li>))}
                    </ul>
                    <p><strong>Deliverables:</strong></p>
                    <ul>
                      {week.deliverables?.map((item) => (<li key={item}>{item}</li>))}
                    </ul>
                    <p><strong>Expected Outcomes:</strong></p>
                    <ul>
                      {week.expectedOutcomes?.map((item) => (<li key={item}>{item}</li>))}
                    </ul>
                  </article>
                ))}
              </div>
            </section>
            <section className="section">
              <h3>Milestones</h3>
              <ul className="milestone-list">
                {roadmap.milestones?.map((item) => (
                  <li key={item.id}>
                    <strong>{item.name}:</strong> {item.description}
                  </li>
                ))}
              </ul>
            </section>
            <section className="section roadmap-dashboard">
              <div className="roadmap-panel">
                <h3>Risk Areas</h3>
                <ul>
                  {roadmap.riskAreas?.map((item) => (
                    <li key={item.type}><strong>{item.type}:</strong> {item.description}</li>
                  ))}
                </ul>
              </div>
              <div className="roadmap-panel">
                <h3>Success Metrics</h3>
                <ul>
                  {roadmap.successMetrics?.map((metric) => (
                    <li key={metric.metric}><strong>{metric.metric}:</strong> {metric.target}</li>
                  ))}
                </ul>
              </div>
            </section>
            <section className="section">
              <h3>Execution Strategy</h3>
              <div className="strategy-flow">
                {roadmap.executionStrategy?.map((step, index) => (
                  <span key={step} className="strategy-step">
                    {step}{index < (roadmap.executionStrategy?.length || 0) - 1 ? " → " : ""}
                  </span>
                ))}
              </div>
            </section>
            <div className="stage-actions">
              <button type="button" className="button button-primary" onClick={continueToTeam} disabled={loading || !roadmap.projectPhases?.length}>
                Generate Team Plan
              </button>
            </div>
          </section>
        );
      case 7:
        return (
          <section className="stage-card">
            <div className="page-heading">
              <span className="section-label">Team Formation</span>
              <h2>Assign roles and build your team plan</h2>
              <p>Review role responsibilities, deadlines, and deliverables before moving on.</p>
            </div>
            <div className="stage-grid">
              {teamPlan.map((member) => (
                <article key={member.role} className="stage-card">
                  <h3>{member.role}</h3>
                  <p>{member.responsibilities}</p>
                  <dl>
                    <dt>Deliverables</dt>
                    <dd>{member.deliverables}</dd>
                    <dt>Deadline</dt>
                    <dd>{member.deadline}</dd>
                  </dl>
                </article>
              ))}
            </div>
            <div className="stage-actions">
              <button type="button" className="button button-primary" onClick={continueToResources} disabled={loading}>
                Generate Resources
              </button>
            </div>
          </section>
        );
      case 8:
        return (
          <section className="stage-card">
            <div className="page-heading">
              <span className="section-label">Resources</span>
              <h2>Get task-specific learning resources</h2>
              <p>Equip your team with tutorials, docs, and research for every role.</p>
            </div>
            <div className="stage-grid">
              {resources.map((item) => (
                <article key={item.url} className="stage-card">
                  <h3>{item.title}</h3>
                  <p>{item.type} · {item.source}</p>
                  <a href={item.url} target="_blank" rel="noreferrer" className="button button-outline">
                    Open Resource
                  </a>
                </article>
              ))}
            </div>
            <div className="stage-actions">
              <button type="button" className="button button-primary" onClick={continueToPitch} disabled={loading}>
                Generate Pitch Deck
              </button>
            </div>
          </section>
        );
      case 9:
        return (
          <section className="stage-card">
            <div className="page-heading">
              <span className="section-label">Pitch Deck</span>
              <h2>Build your presentation-ready story</h2>
              <p>Use the generated pitch content to share your idea clearly and confidently.</p>
            </div>
            <div className="stage-grid">
              <article className="stage-card">
                <h3>Problem</h3>
                <p>{pitchDeck?.problemStatement}</p>
              </article>
              <article className="stage-card">
                <h3>Solution</h3>
                <p>{pitchDeck?.solutionOverview}</p>
              </article>
              <article className="stage-card">
                <h3>Impact</h3>
                <p>{pitchDeck?.impact}</p>
              </article>
            </div>
            <div className="stage-actions">
              <button type="button" className="button button-primary" onClick={continueToPrediction} disabled={loading}>
                Predict Success
              </button>
            </div>
          </section>
        );
      case 10:
        return (
          <section className="stage-card">
            <div className="page-heading">
              <span className="section-label">Success Prediction</span>
              <h2>Project Success Potential</h2>
              <p>Review your final scores and recommended next steps.</p>
            </div>
            <div className="stage-grid">
              <article className="stage-card">
                <h3>Innovation Score</h3>
                <p>{prediction?.innovationScore}%</p>
              </article>
              <article className="stage-card">
                <h3>Feasibility Score</h3>
                <p>{prediction?.feasibilityScore}%</p>
              </article>
              <article className="stage-card">
                <h3>Market Relevance</h3>
                <p>{prediction?.marketRelevanceScore}%</p>
              </article>
            </div>
            <article className="stage-card">
              <h3>Overall Recommendation</h3>
              <p>{prediction?.recommendation}</p>
            </article>
          </section>
        );
      default:
        return null;
    }
  }

  return (
    <div className="page page-flow">
      <div className="stage-header">
        <span className="section-label">Current Stage</span>
        <h2>Now: {currentStep.title}</h2>
        <p>{currentStageText}</p>
      </div>
      {currentStageIndex === 0 && renderSearchBar()}
      <main className="stage-content">
        {renderStageContent()}
      </main>
      <div className="stage-footer section centered">
        <Link to="/" className="button button-outline">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
