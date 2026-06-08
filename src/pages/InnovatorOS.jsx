import { useState } from "react";
import { jsPDF } from "jspdf";
import { Link, useNavigate, useLocation } from "react-router-dom";
import DashboardHeader from "../components/ui/DashboardHeader";
import SectionCard from "../components/ui/SectionCard";
import MetricCard from "../components/ui/MetricCard";
import ScoreGauge from "../components/ui/ScoreGauge";
import ComparisonTable from "../components/ui/ComparisonTable";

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
    key: "team",
    title: "Team Formation",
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
    key: "predict",
    title: "Predict",
    subtitle: "Success Predictor",
    description: "Score the project on innovation, feasibility, and hackathon potential.",
  },
  {
    key: "present",
    title: "Present",
    subtitle: "Pitch Deck Agent",
    description: "Produce presentation-ready storytelling for your project.",
  },
];

const domainHints = [
  { match: /health|medical|clinic|hospital/i, domain: "Healthcare" },
  { match: /agri|farm|crop|agriculture/i, domain: "Agriculture" },
  { match: /edu|school|college|student/i, domain: "Education" },
  { match: /transport|mobility|traffic|commute/i, domain: "Smart Mobility" },
  { match: /energy|power|solar|battery/i, domain: "Clean Energy" },
];

const QUERY_SUGGESTIONS = [
  "Healthcare",
  "Education",
  "Agriculture",
  "FinTech",
  "Smart Cities",
  "ClimateTech",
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

function generateTeamPlan(payload) {
  const currentSkills = payload?.existingSkills?.length ? payload.existingSkills : ["React", "Node.js", "Express"];
  const requiredSkills = ["RAG development", "Prompt engineering", "AI orchestration", "Vector databases", "LLM evaluation"];
  const missingSkills = requiredSkills.filter((skill) => !currentSkills.includes(skill));
  const projectName = payload?.selectedProblem?.title || payload?.problem?.title || "Selected project";
  const innovationFocus = payload?.innovationReport?.recommendedInnovationPath || "selected innovation path";

  const weeklyAssignments = payload?.roadmapReport?.weeklyRoadmap?.map((week) => ({
    week: week.week,
    focus: week.objectives?.join(" • ") || "Execution focus",
    assignments: [
      {
        role: "Project Lead",
        tasks: [
          `Align the team around ${innovationFocus} and confirm priorities for ${week.week}.`,
          "Run sprint planning, standups, and milestone reviews.",
        ],
      },
      {
        role: "Frontend Developer",
        tasks: [
          `Build and polish UI components that support the roadmap goals for ${week.week}.`,
          "Implement key screens, user flows, and responsive states.",
        ],
      },
      {
        role: "Backend Developer",
        tasks: [
          `Deliver APIs and service integration required by the roadmap for ${week.week}.`,
          "Complete backend workflows, database support, and deployment readiness.",
        ],
      },
      {
        role: "AI Engineer",
        tasks: [
          `Execute the AI features required by the architecture and innovation plan for ${week.week}.`,
          "Validate model prompts, embeddings, and retrieval accuracy.",
        ],
      },
      {
        role: "UI/UX Designer",
        tasks: [
          `Design screens, interactions, and user validation deliverables for ${week.week}.`,
          "Review usability and hand off specs to engineering.",
        ],
      },
      {
        role: "QA Engineer",
        tasks: [
          "Create test cases for the deliverables produced during this week.",
          "Run integration checks on the latest workflow and AI outputs.",
        ],
      },
    ],
  })) || [];

  return {
    teamStructure: [
      { role: "Project Lead", count: 1, purpose: "Owns the roadmap, priorities and team delivery." },
      { role: "Frontend Developer", count: 1, purpose: "Builds the user experience and interface layers." },
      { role: "Backend Developer", count: 1, purpose: "Implements APIs, data flows, and service orchestration." },
      { role: "AI Engineer", count: 1, purpose: "Delivers the Gemini/RAG intelligence and model integration." },
      { role: "UI/UX Designer", count: 1, purpose: "Shapes interactions, wireframes, and usability." },
      { role: "QA Engineer", count: 1, purpose: "Ensures quality, reliability, and launch readiness." },
    ],
    roleResponsibilities: [
      {
        role: "Project Lead",
        responsibilities: [
          "Coordinate the team around architecture and roadmap priorities.",
          "Ensure milestones and deliverables are clearly assigned.",
          "Track risks and maintain execution readiness.",
        ],
        ownershipAreas: ["Project vision", "Cross-team alignment", "Milestone tracking"],
        deliverables: ["Execution plan", "Sprint reviews", "Stakeholder updates"],
      },
      {
        role: "Frontend Developer",
        responsibilities: [
          "Build the InnovatorOS UI and team planning experience.",
          "Implement responsive, accessible interfaces for each workflow stage.",
          "Integrate frontend components with backend stage APIs.",
        ],
        ownershipAreas: ["User-facing workflows", "Dashboard pages", "UI interactions"],
        deliverables: ["Team planning board", "Role dashboards", "Kanban task boards"],
      },
      {
        role: "Backend Developer",
        responsibilities: [
          "Implement the /api/flow orchestration and data persistence.",
          "Build endpoints for architecture, roadmap, and team planning reports.",
          "Manage integration with authentication and deployment tooling.",
        ],
        ownershipAreas: ["API layer", "Data services", "Security and deployment"],
        deliverables: ["Flow service APIs", "Database models", "Report persistence"],
      },
      {
        role: "AI Engineer",
        responsibilities: [
          "Translate architecture and roadmap context into team-ready tasks.",
          "Tune prompt and retrieval quality for reliable plan outputs.",
          "Validate that AI recommendations align with the roadmap deliverables.",
        ],
        ownershipAreas: ["AI workflows", "Gemini/RAG integration", "Data grounding"],
        deliverables: ["Team plan logic", "Resource mapping", "AI validation metrics"],
      },
      {
        role: "UI/UX Designer",
        responsibilities: [
          "Design a clear team hierarchy and responsibility matrix.",
          "Shape the deliverables timeline and weekly task board.",
          "Ensure the plan is usable by hackathon and student teams.",
        ],
        ownershipAreas: ["Dashboard UX", "Team collaboration flow", "Visual clarity"],
        deliverables: ["Team hierarchy view", "Weekly kanban board", "Responsibility matrix"],
      },
      {
        role: "QA Engineer",
        responsibilities: [
          "Define acceptance criteria for team deliverables.",
          "Test readiness across technical, AI, and execution dimensions.",
          "Verify that risks are tracked and mitigated.",
        ],
        ownershipAreas: ["Quality assurance", "Release readiness", "Risk validation"],
        deliverables: ["Test plans", "Readiness reports", "Risk assessments"],
      },
    ],
    weeklyAssignments,
    deliverables: payload?.roadmapReport?.milestones?.map((milestone) => ({
      milestone: milestone.id,
      name: milestone.name,
      responsible: milestone.role || "Project Lead",
      description: milestone.description,
    })) || [
      { milestone: "Milestone 1", name: "Problem Validation Complete", responsible: "Project Lead", description: "Validation and problem alignment confirmed." },
      { milestone: "Milestone 2", name: "MVP Complete", responsible: "Frontend Developer", description: "Core workflow and backend functionality delivered." },
      { milestone: "Milestone 3", name: "AI Integration Complete", responsible: "AI Engineer", description: "AI-driven innovation and architecture outputs are operational." },
    ],
    skillGapAnalysis: {
      required: requiredSkills,
      current: currentSkills,
      missing: missingSkills,
    },
    mentorRecommendations: [
      { role: "Prompt Engineering Mentor", recommendation: "Help the team craft effective Gemini prompts and improve RAG signal quality." },
      { role: "Domain Expert", recommendation: "Validate problem fit, business assumptions, and user needs for the selected domain." },
      { role: "Deployment Advisor", recommendation: "Recommend CI/CD, hosting, and production readiness practices for the final MVP." },
    ],
    teamReadiness: {
      technicalReadiness: 7,
      aiReadiness: 6,
      executionReadiness: 8,
    },
    riskAssessment: {
      teamRisks: [
        "Small team size increases workload per role.",
        "Dependency on a single AI engineer for the Gemini/RAG pipeline.",
      ],
      skillRisks: [
        "Limited experience with ChromaDB and LLM evaluation.",
        "Prompt engineering expertise is not fully available in the current team.",
      ],
      executionRisks: [
        "Roadmap milestones may slip if architecture assumptions change.",
        "Integration risk between frontend, backend, and AI layers.",
      ],
    },
  };
}

function generateResources(payload) {
  const problem = payload?.selectedProblem || payload?.problem || {};
  const architecture = payload?.architectureReport || payload?.architecture || {};
  const teamPlan = payload?.teamPlan || {};
  const skillGap = payload?.skillGapAnalysis || teamPlan?.skillGapAnalysis || { required: [], current: [], missing: [] };
  const missingSkills = Array.isArray(skillGap.missing) && skillGap.missing.length ? skillGap.missing : skillGap.required || [];
  const provider = architecture.aiLayer?.llmProvider || "Gemini";
  const vectorDb = architecture.aiLayer?.vectorDatabase || "ChromaDB";
  const frontendTech = architecture.techStack?.frontend || "React";
  const backendTech = architecture.techStack?.backend || "Node.js";
  const roleList = teamPlan.teamStructure?.map((item) => item.role) || ["Frontend Developer", "Backend Developer", "AI Engineer", "Project Lead"];

  return {
    learningResources: missingSkills.map((skill) => ({
      skill,
      resources: [
        {
          title: `${skill} Official Documentation`,
          type: "Documentation",
          source: "Official",
          url: `https://www.google.com/search?q=${encodeURIComponent(skill + " documentation")}`,
        },
        {
          title: `${skill} Tutorial`,
          type: "Tutorial",
          source: "Video",
          url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skill + " tutorial")}`,
        },
        {
          title: `${skill} Integration Guide`,
          type: "Guide",
          source: "Search",
          url: `https://www.google.com/search?q=${encodeURIComponent(skill + " integration guide")}`,
        },
      ],
    })),
    technologyResources: [
      { title: `${frontendTech} Official Docs`, type: "Documentation", source: frontendTech, url: "https://react.dev/" },
      { title: `${backendTech} API Reference`, type: "Documentation", source: backendTech, url: "https://nodejs.org/en/docs/" },
      { title: "Express.js Guide", type: "Documentation", source: "Express", url: "https://expressjs.com/" },
      { title: `${vectorDb} Docs`, type: "Guide", source: vectorDb, url: "https://www.trychroma.com/docs/" },
      { title: `${provider} API Guide`, type: "Official Guide", source: provider, url: "https://developers.generativeai.google/" },
      { title: "RAG Development Patterns", type: "Article", source: "AI Engineering", url: "https://www.assemblyai.com/blog/rag-retrieval-augmented-generation-guide/" },
    ],
    roleBasedResources: roleList.map((role) => ({
      role,
      learningMaterials: [
        { title: `${role} Learning Path`, type: "Learning Material", url: `https://www.google.com/search?q=${encodeURIComponent(role + " learning path")}` },
      ],
      referenceDocumentation: [
        { title: `${role} Best Practices`, type: "Reference", url: `https://www.google.com/search?q=${encodeURIComponent(role + " best practices")}` },
      ],
      bestPractices: [
        `Align ${role} work with ${role === "AI Engineer" ? provider : role === "Frontend Developer" ? frontendTech : role === "Backend Developer" ? backendTech : "project delivery"}.`,
      ],
    })),
    githubRecommendations: [
      { name: "facebook/react", description: "React best practices and sample apps for frontend architecture.", url: "https://github.com/facebook/react" },
      { name: "expressjs/express", description: "Express server patterns and middleware examples.", url: "https://github.com/expressjs/express" },
      { name: vectorDb, description: `${vectorDb} open source examples for vector search and retrieval pipelines.`, url: "https://github.com/chroma-core/chroma" },
      { name: "langgraph/langgraph", description: "Graph-based AI orchestration templates for complex workflows.", url: "https://github.com/langgraph/langgraph" },
      { name: "microsoft/bobai", description: "RAG starter templates and best practice implementations.", url: "https://github.com/microsoft/bobai" },
    ],
    implementationResources: [
      { title: "Architecture Reference Patterns", description: `Reference architecture documentation for ${problem.domain || "your domain"} workflows and AI integration.`, url: "https://www.cleveroad.com/blog/software-architecture-patterns" },
      { title: "API Design Guide", description: "Design and document robust stage orchestration APIs.", url: "https://swagger.io/resources/articles/adopting-openapi/" },
      { title: "Deployment Guidance", description: "Deploy the stack with React, Node.js, and AI integration.", url: "https://vercel.com/docs" },
    ],
    executionResources: [
      { title: "Sprint Planning Templates", description: "Templates for agile execution and team planning.", url: "https://www.atlassian.com/agile/scrum/sprint-planning" },
      { title: "Collaboration Tools", description: "Recommended tools for team coordination and documentation.", url: "https://www.atlassian.com/software/jira" },
      { title: "Hackathon Delivery Checklist", description: "Checklist for staying aligned during execution and demo preparation.", url: "https://blog.hackathon.com/hackathon-checklist/" },
    ],
  };
}

function generatePitchDeck(payload) {
  const problem = payload.problem || payload.selectedProblem || {};
  const intelligence = payload.intelligenceReport || payload.intelligence || {};
  const validation = payload.validation || payload.validationReport || {};
  const solutionLandscape = payload.solutionLandscapeReport || payload.solutionLandscape || payload.landscape || {};
  const innovation = payload.innovation || payload.innovationReport || {};
  const architecture = payload.architecture || payload.architectureReport || {};
  const roadmap = payload.roadmap || payload.roadmapReport || {};
  const teamPlan = payload.teamPlan || {};
  const resources = payload.resources || {};
  const prediction = payload.prediction || payload.successPrediction || {};

  const slides = [
    {
      title: "Problem Statement",
      content: [
        problem.description || `A focused project targeting ${problem.domain || "a key domain"} challenges.`,
        intelligence.impactAnalysis || `This problem matters because it affects users, operations, and growth in ${problem.domain || "the target domain"}.`,
        `Why it matters: this project addresses a validated need with measurable impact.`,
      ].filter(Boolean),
    },
    {
      title: "Current Challenges",
      content: [
        ...(Array.isArray(intelligence.currentChallenges) ? intelligence.currentChallenges : [intelligence.currentChallenges]).filter(Boolean),
        ...(Array.isArray(intelligence.existingSolutionLimitations) ? intelligence.existingSolutionLimitations : [intelligence.existingSolutionLimitations]).filter(Boolean),
        ...(Array.isArray(solutionLandscape.commonGaps) ? solutionLandscape.commonGaps : [solutionLandscape.commonGaps]).filter(Boolean),
      ].slice(0, 6),
    },
    {
      title: "Solution Overview",
      content: [
        innovation.recommendedInnovationPath || innovation.title || `A differentiated solution for ${problem.title || "the selected problem"}.`,
        innovation.summary || `The generated solution uses AI-driven workflows to connect users with intelligent guidance and execution support.`,
        `Key benefits include faster delivery, stronger alignment, and improved stakeholder confidence.`,
      ].filter(Boolean),
    },
    {
      title: "Innovation & Differentiation",
      content: [
        ...(Array.isArray(innovation.innovationOpportunities) ? innovation.innovationOpportunities : [innovation.innovationOpportunities]).filter(Boolean),
        innovation.differentiationAnalysis || `The project differentiates through novel AI workflows and execution support.`,
        ...(Array.isArray(innovation.novelFeatures) ? innovation.novelFeatures : [innovation.novelFeatures]).filter(Boolean),
      ].slice(0, 6),
    },
    {
      title: "Architecture",
      content: [
        architecture.systemOverview || `A modular technical blueprint with separate frontend, backend, and AI layers.`,
        architecture.aiLayer ? `AI components include: ${JSON.stringify(architecture.aiLayer)}` : "AI components support personalized guidance and retrieval-augmented workflows.",
        architecture.techStack ? `Technology stack: ${JSON.stringify(architecture.techStack)}` : "Built on modern web and AI technologies for scalability.",
      ].filter(Boolean),
    },
    {
      title: "Roadmap",
      content: [
        roadmap.projectPhases ? `Phases: ${Array.isArray(roadmap.projectPhases) ? roadmap.projectPhases.join(" • ") : roadmap.projectPhases}` : "A clear roadmap stages the work toward delivery and demo readiness.",
        roadmap.milestones ? `Milestones: ${Array.isArray(roadmap.milestones) ? roadmap.milestones.join(" • ") : roadmap.milestones}` : "Milestones align with sprint goals and validation checkpoints.",
        roadmap.executionStrategy || "The execution strategy balances speed with quality and risk mitigation.",
      ].filter(Boolean),
    },
    {
      title: "Team Plan",
      content: [
        teamPlan.teamStructure ? `Team structure: ${teamPlan.teamStructure.map((role) => role.role || role).join(" • ")}` : "A balanced team structure supports the project scope.",
        teamPlan.roleResponsibilities ? `Key responsibilities: ${Array.isArray(teamPlan.roleResponsibilities) ? teamPlan.roleResponsibilities.join(" • ") : teamPlan.roleResponsibilities}` : "Roles are aligned to milestones and delivery ownership.",
        teamPlan.teamReadiness ? `Readiness: ${JSON.stringify(teamPlan.teamReadiness)}` : "The team readiness plan includes skills and risk mitigation.",
      ].filter(Boolean),
    },
    {
      title: "Resources & Execution Support",
      content: [
        resources.learningResources ? `Learning resources target ${resources.learningResources.length} skill areas.` : "Recommended resources support skill gaps and execution readiness.",
        resources.technologyResources ? `Technology resources: ${resources.technologyResources.length} references available.` : "Technology guides and architecture references are prepared.",
        resources.implementationResources ? `Implementation support includes ${resources.implementationResources.length} key references.` : "Execution support content is aligned to project needs.",
      ].filter(Boolean),
    },
    {
      title: "Success Prediction",
      content: [
        `Innovation Score: ${prediction.innovationScore ?? "N/A"}`,
        `Feasibility Score: ${prediction.feasibilityScore ?? "N/A"}`,
        `Market Relevance: ${prediction.marketRelevanceScore ?? "N/A"}`,
        `Success Probability: ${prediction.successProbability ?? "N/A"}%`,
      ],
    },
    {
      title: "Impact & Future Scope",
      content: [
        intelligence.impactAnalysis || `Expected impact: improved outcomes, reduced friction, and stronger decision-making.`,
        innovation.futureScope || `Future scope includes expanded domain coverage and deeper automation.`,
        `Long-term vision: scale the platform into a startup-ready, team-focused execution engine.`,
      ].filter(Boolean),
    },
  ];

  return {
    title: `${problem.title || "Project"} — InnovatorOS Pitch Deck`,
    elevatorPitch: `A polished pitch deck for ${problem.title || "the selected project"}, presenting a validated problem, differentiated solution, technical architecture, execution plan, and success outlook.`,
    oneLineDescription: `${problem.title || "The project"} uses AI-driven workflows to solve a validated problem with strong hackathon and startup potential.`,
    executiveSummary: `This deck summarizes the problem, validation, innovation, architecture, roadmap, team plan, resources, and success prediction into a professional narrative ready for hackathon and investor review.`,
    exportHints: {
      pdfReady: true,
      pptReady: true,
      slideCount: slides.length,
    },
    slides,
  };
}

function generatePrediction(payload) {
  const problem = payload.problem || payload.selectedProblem || {};
  const validation = payload.validation || payload.validationReport || {};
  const innovation = payload.innovation || payload.innovationReport || {};
  const architecture = payload.architecture || payload.architectureReport || {};
  const roadmap = payload.roadmap || payload.roadmapReport || {};
  const teamPlan = payload.teamPlan || {};
  const resources = payload.resources || {};

  const innovationSignal = [
    innovation.differentiationAnalysis,
    ...(Array.isArray(innovation.novelFeatures) ? innovation.novelFeatures : []),
    innovation.innovationOpportunities,
    innovation.summary,
  ]
    .filter(Boolean)
    .join(" ");

  const marketSignal = [
    validation.marketRelevance,
    validation.demandScore,
    validation.impactAnalysis,
    validation.recommendation,
  ]
    .filter(Boolean)
    .join(" ");

  const executionSignal = [
    architecture.complexityAssessment,
    architecture.timeline,
    roadmap.projectPhases,
    roadmap.milestones,
    teamPlan.teamReadiness,
  ]
    .filter(Boolean)
    .join(" ");

  const teamScore = Number(teamPlan.teamReadiness || teamPlan.teamReadinessScore || 6);
  const roadmapScore = Number(roadmap.projectPhases?.length ? Math.min(8, roadmap.projectPhases.length * 1.2) : 6);
  const architectureScore = architecture.systemOverview ? 7 : 5;

  const innovationScore = Number(
    Math.min(
      10,
      Math.max(
        0,
        (typeof innovation.innovationScore === "number" ? innovation.innovationScore : 6) * 0.5 +
          (innovationSignal.length > 0 ? 1 : 0) * 1.5 +
          (innovation.novelFeatures?.length ? Math.min(2, innovation.novelFeatures.length) : 0) * 1.2
      )
    ).toFixed(1)
  );

  const feasibilityScore = Number(
    Math.min(
      10,
      Math.max(
        0,
        (typeof validation.feasibilityScore === "number" ? validation.feasibilityScore : 6) * 0.6 +
          teamScore * 0.2 +
          (architecture.integrations ? 1 : 0) +
          (resources.learningResources ? 1 : 0)
      )
    ).toFixed(1)
  );

  const marketRelevanceScore = Number(
    Math.min(
      10,
      Math.max(
        0,
        (typeof validation.marketRelevance === "number" ? validation.marketRelevance : 6) * 0.65 +
          (typeof validation.demandScore === "number" ? validation.demandScore : 5) * 0.25 +
          (marketSignal.length > 0 ? 0.8 : 0.5)
      )
    ).toFixed(1)
  );

  const executionReadinessScore = Number(
    Math.min(
      10,
      Math.max(
        0,
        teamScore * 0.35 + roadmapScore * 0.3 + architectureScore * 0.35
      )
    ).toFixed(1)
  );

  const successProbability = Number(
    Math.min(
      98,
      Math.max(
        10,
        Math.round(
          innovationScore * 0.18 +
            feasibilityScore * 0.25 +
            marketRelevanceScore * 0.27 +
            executionReadinessScore * 0.3
        )
      )
    )
  );

  const hackathonSuccess = {
    level:
      executionReadinessScore >= 8 && feasibilityScore >= 7 && innovationScore >= 7
        ? "Very High"
        : executionReadinessScore >= 7 && feasibilityScore >= 6
        ? "High"
        : executionReadinessScore >= 5
        ? "Medium"
        : "Low",
    explanation: `Based on team readiness, architecture completeness, and feasibility, this project is ${
      executionReadinessScore >= 8 && feasibilityScore >= 7 ? "well positioned" : executionReadinessScore >= 6 ? "in a strong position" : "at moderate risk"
    } for hackathon delivery.`,
  };

  const startupPotential = {
    level:
      marketRelevanceScore >= 8 && innovationScore >= 7 && feasibilityScore >= 6
        ? "Very High"
        : marketRelevanceScore >= 7 && innovationScore >= 6
        ? "High"
        : marketRelevanceScore >= 5
        ? "Medium"
        : "Low",
    explanation: `With market relevance at ${marketRelevanceScore} and innovation at ${innovationScore}, this idea has ${
      marketRelevanceScore >= 8 && innovationScore >= 7 ? "strong" : marketRelevanceScore >= 6 ? "promising" : "limited"
    } startup potential.`,
  };

  const technicalRisks = [
    architecture.complexityAssessment ? "Architecture complexity and integration work may slow execution." : null,
    !architecture.databaseDesign ? "Database design is not fully specified, which could create implementation risk." : null,
  ].filter(Boolean);
  const marketRisks = [
    validation.competitionScore >= 8 ? "Strong competition is present and differentiation needs sharpening." : null,
    validation.marketRelevance < 6 ? "Market relevance is moderate and will need stronger demand validation." : null,
  ].filter(Boolean);
  const teamRisks = [
    teamScore < 6 ? "Team readiness and skill coverage are below ideal levels for the planned scope." : null,
    !resources.learningResources?.length ? "The current resource plan is light on formal learning support for skill gaps." : null,
  ].filter(Boolean);

  const recommendations = [
    executionReadinessScore < 7
      ? "Strengthen roadmap milestones and clarify task ownership to improve execution readiness."
      : "Keep executing the roadmap with weekly alignment checks to preserve momentum.",
    feasibilityScore < 6
      ? "Pilot a small technical spike to validate the riskiest architecture components early."
      : "Continue validating integrations through working prototypes.",
    marketRelevanceScore < 7
      ? "Conduct focused user interviews to validate the core problem and refine the value proposition."
      : "Use early feedback to sharpen positioning and go-to-market messaging.",
  ];

  return {
    innovationScore,
    feasibilityScore,
    marketRelevanceScore,
    executionReadinessScore,
    hackathonSuccess,
    startupPotential,
    riskAnalysis: {
      technicalRisks,
      marketRisks,
      teamRisks,
    },
    successProbability,
    recommendations,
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
    case "team":
    case "build":
      return generateTeamPlan(payload);
    case "resources":
      return { resources: generateResources() };
    case "present":
      return {
        pitchDeck: generatePitchDeck(payload),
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
  const [teamPlan, setTeamPlan] = useState({});
  const [teamSize, setTeamSize] = useState("4");
  const [teamMembers, setTeamMembers] = useState("");
  const [existingSkills, setExistingSkills] = useState("");
  const [resources, setResources] = useState({});
  const [pitchDeck, setPitchDeck] = useState(null);
  const [selectedSlideIndex, setSelectedSlideIndex] = useState(0);
  const [prediction, setPrediction] = useState(null);
  const [searchSources, setSearchSources] = useState([]);
  const [searchSummary, setSearchSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pdfExportError, setPdfExportError] = useState("");
  const [stageHistory, setStageHistory] = useState([]);
  const [savedStageResults, setSavedStageResults] = useState({});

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
    team: "Forming the team and assigning roles.",
    resources: "Gathering resources and learning paths.",
    present: "Creating a compelling presentation story.",
    predict: "Predicting the success potential of your project.",
  }[currentStep.key] || "Advancing through the workflow.";

  function saveStageResults(stepKey, data) {
    setSavedStageResults((prev) => ({
      ...prev,
      [stepKey]: {
        ...prev[stepKey],
        ...data,
      },
    }));
  }

  function navigateToStage(stageKey, recordHistory = true) {
    if (recordHistory && currentStep.key && currentStep.key !== stageKey) {
      setStageHistory((prev) => [...prev, currentStep.key]);
    }
    navigate(stageKey);
  }

  function openCompletedStage(stageKey) {
    navigateToStage(stageKey, false);
  }

  function handleGoBack() {
    if (stageHistory.length > 0) {
      const previousStage = stageHistory[stageHistory.length - 1];
      setStageHistory((prev) => prev.slice(0, -1));
      navigate(previousStage);
      return;
    }

    if (currentStageIndex > 0) {
      navigate(FLOW_STEPS[currentStageIndex - 1].key);
    }
  }

  function getStageStatus(index) {
    if (index < currentStageIndex) return "complete";
    if (index === currentStageIndex) return "active";
    return "upcoming";
  }

  function formatPdfContent(value) {
    if (typeof value === "string") return value.trim() || "Not available.";
    if (Array.isArray(value)) return value.length > 0 ? value.join("\n") : "Not available.";
    if (typeof value === "object" && value !== null) return JSON.stringify(value, null, 2);
    return "Not available.";
  }

  function addPdfSection(doc, title, body, yPosition, margin, maxWidth) {
    const headerSize = 14;
    const textSize = 10;
    const textLines = doc.splitTextToSize(body, maxWidth);
    doc.setFontSize(headerSize);
    doc.setTextColor("#A3FF6F");
    doc.text(title, margin, yPosition);
    yPosition += 18;
    doc.setFontSize(textSize);
    doc.setTextColor("#ffffff");
    textLines.forEach((line) => {
      if (yPosition > doc.internal.pageSize.getHeight() - 40) {
        doc.addPage();
        yPosition = 40;
      }
      doc.text(line, margin, yPosition);
      yPosition += 13;
    });
    return yPosition + 10;
  }

  function generatePdfFileName() {
    const projectName = selectedProblem?.title || pitchDeck?.title || "InnovatorOS";
    const safeName = projectName.replace(/[^a-zA-Z0-9-_ ]/g, "").trim().replace(/\s+/g, "_");
    return `InnovatorOS_${safeName || "Project"}_PitchDeck.pdf`;
  }

  function ensurePdfPage(doc, currentY, margin) {
    if (currentY > doc.internal.pageSize.getHeight() - 60) {
      doc.addPage();
      return 40;
    }
    return currentY;
  }

  function buildPitchDeckPdf() {
    const doc = new jsPDF({ unit: "pt", format: "letter" });
    const margin = 40;
    const maxWidth = doc.internal.pageSize.getWidth() - margin * 2;
    let y = 40;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.setTextColor("#A3FF6F");
    doc.text("InnovatorOS Pitch Deck", margin, y);
    y += 30;

    doc.setFontSize(12);
    doc.setTextColor("#ffffff");
    doc.text(`Project: ${selectedProblem?.title || pitchDeck?.title || "Untitled Project"}`, margin, y);
    y += 18;
    doc.text(`Generated: ${new Date().toLocaleString()}`, margin, y);
    y += 28;

    y = addPdfSection(doc, "Selected Problem", formatPdfContent(selectedProblem?.problemStatement || selectedProblem?.title), y, margin, maxWidth);
    y = addPdfSection(doc, "Selected Solution", formatPdfContent(selectedSolution?.description || selectedSolution?.name), y, margin, maxWidth);

    const validationSummary = [
      `Overview: ${formatPdfContent(validation?.summary)}`,
      `Demand Score: ${validation?.demandScore ?? "N/A"}`,
      `Feasibility Score: ${validation?.feasibilityScore ?? "N/A"}`,
      `Competition Score: ${validation?.competitionScore ?? "N/A"}`,
      `Recommendation: ${formatPdfContent(validation?.recommendation)}`,
    ].join("\n\n");
    y = addPdfSection(doc, "Validation Results", validationSummary, y, margin, maxWidth);

    const architectureSummary = [
      `System Overview: ${formatPdfContent(architecture?.systemOverview)}`,
      `Frontend: ${formatPdfContent(architecture?.techStack?.frontend)}`,
      `Backend: ${formatPdfContent(architecture?.techStack?.backend)}`,
      `Database: ${formatPdfContent(architecture?.techStack?.database)}`,
      `AI Layer: ${formatPdfContent(architecture?.aiLayer?.llmProvider)}`,
    ].join("\n\n");
    y = addPdfSection(doc, "Architecture", architectureSummary, y, margin, maxWidth);

    const roadmapSummary = [
      `Top Phases: ${formatPdfContent(roadmap.projectPhases?.map((item) => `${item.phase}: ${item.title}`).join("; "))}`,
      `Milestones: ${formatPdfContent(roadmap.milestones?.map((item) => item.name).join(", "))}`,
      `Success Metrics: ${formatPdfContent(roadmap.successMetrics?.map((item) => `${item.metric}: ${item.target}`).join("; "))}`,
    ].join("\n\n");
    y = addPdfSection(doc, "Roadmap", roadmapSummary, y, margin, maxWidth);

    const teamSummary = [
      `Team Summary: ${formatPdfContent(teamPlan.teamSummary)}`,
      `Team Structure: ${formatPdfContent(teamPlan.teamStructure?.map((item) => `${item.role} (${item.count})`).join("; "))}`,
      `Skill Gap: ${formatPdfContent(teamPlan.skillGapAnalysis?.missing?.join(", "))}`,
    ].join("\n\n");
    y = addPdfSection(doc, "Team Formation", teamSummary, y, margin, maxWidth);

    const resourcesSummary = [
      `Learning Resources: ${formatPdfContent(resources.learningResources?.map((item) => item.skill).join(", "))}`,
      `Technology Resources: ${formatPdfContent(resources.technologyResources?.map((item) => item.title).join(", "))}`,
    ].join("\n\n");
    y = addPdfSection(doc, "Resources", resourcesSummary, y, margin, maxWidth);

    const predictionSummary = [
      `Success Probability: ${prediction?.successProbability ?? "N/A"}`,
      `Startup Potential: ${formatPdfContent(prediction?.startupPotential?.level)}`,
      `Hackathon Success: ${formatPdfContent(prediction?.hackathonSuccess?.level)}`,
    ].join("\n\n");
    y = addPdfSection(doc, "Success Prediction", predictionSummary, y, margin, maxWidth);

    if (y > doc.internal.pageSize.getHeight() - 120) {
      doc.addPage();
      y = 40;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor("#A3FF6F");
    doc.text("Pitch Deck Content", margin, y);
    y += 24;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor("#ffffff");

    y = ensurePdfPage(doc, y, margin);
    const deckItems = [
      { title: "Elevator Pitch", content: pitchDeck?.elevatorPitch },
      { title: "One-Line Description", content: pitchDeck?.oneLineDescription },
      { title: "Executive Summary", content: pitchDeck?.executiveSummary },
    ];

    deckItems.forEach((item) => {
      y = ensurePdfPage(doc, y + 3, margin);
      doc.setFont("helvetica", "bold");
      doc.setTextColor("#A3FF6F");
      doc.text(item.title, margin, y);
      y += 16;
      doc.setFont("helvetica", "normal");
      const lines = doc.splitTextToSize(formatPdfContent(item.content), maxWidth);
      lines.forEach((line) => {
        y = ensurePdfPage(doc, y, margin);
        doc.text(line, margin, y);
        y += 13;
      });
      y += 10;
    });

    pitchDeck?.slides?.forEach((slide, index) => {
      y = ensurePdfPage(doc, y + 3, margin);
      doc.setFont("helvetica", "bold");
      doc.setTextColor("#A3FF6F");
      doc.text(`${index + 1}. ${slide.title}`, margin, y);
      y += 16;
      doc.setFont("helvetica", "normal");
      const slideLines = doc.splitTextToSize(formatPdfContent(slide.content?.join("\n")), maxWidth);
      slideLines.forEach((line) => {
        y = ensurePdfPage(doc, y, margin);
        doc.text(line, margin, y);
        y += 13;
      });
      y += 10;
    });

    return doc;
  }

  function downloadPitchDeckPDF() {
    setPdfExportError("");
    if (!pitchDeck) {
      setPdfExportError("No pitch deck is available to export. Please generate the deck first.");
      return;
    }

    try {
      const doc = buildPitchDeckPdf();
      const filename = generatePdfFileName();
      doc.save(filename);
    } catch (err) {
      console.error("PDF export failed:", err);
      setPdfExportError("PDF export failed. Please try again or refresh the page.");
    }
  }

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
    setTeamPlan({});
    setResources({});
    setPitchDeck(null);
    setPrediction(null);
    setStageHistory([]);
    saveStageResults("discover", {
      query,
      problems: response.problems || [],
      searchSources: response.sources || [],
      searchSummary: response.summary || "",
    });
    setActiveStage(0);
    setLoading(false);
    navigateToStage("discover", false);
  }

  function renderSearchBar() {
    return (
      <SectionCard title="Discover problems" subtitle="Search the AI workflow for high-impact opportunities." className="mb-8">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="space-y-4">
            <span className="text-sm uppercase tracking-[0.3em] text-accent">Discovery</span>
            <h2 className="text-3xl font-semibold text-white">Explore the problem landscape with one search.</h2>
            <p className="max-w-xl text-muted">
              Enter a domain, challenge, or idea and let InnovatorOS surface prioritized opportunities, relevant evidence, and the strongest next step.
            </p>
            <form onSubmit={handleSearch} className="grid gap-4 sm:grid-cols-[1fr_auto]">
              <input
                className="w-full rounded-[18px] border border-white/10 bg-[#0d0d0d] px-5 py-4 text-white outline-none transition focus:border-accent"
                placeholder="AI healthcare solutions, agriculture innovation, fintech opportunities..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                disabled={loading}
              />
              <button type="submit" className="button button-primary px-6 py-4" disabled={loading || !query.trim()}>
                Discover
              </button>
            </form>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-[#090909]/95 p-6 text-sm text-muted shadow-glow">
            <p className="text-white font-semibold">Suggested prompts</p>
            <div className="mt-4 grid gap-3">
              {QUERY_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="rounded-[16px] border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-white transition hover:border-accent hover:text-accent"
                  onClick={() => setQuery(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      </SectionCard>
    );
  }

  async function chooseProblem(problem) {
    setSelectedProblem(problem);
    setLoading(true);
    const response = await requestStageData("understand", { problem });
    setIntelligence(response.intelligence || null);
    saveStageResults("understand", {
      selectedProblem: problem,
      intelligence: response.intelligence || null,
    });
    setActiveStage(1);
    setLoading(false);
    navigateToStage("understand");
  }

  async function continueToValidation() {
    setLoading(true);
    const response = await requestStageData("validate", {
      problem: selectedProblem,
      intelligenceReport: intelligence,
    });
    setValidation(response.validation || null);
    saveStageResults("validate", {
      validation: response.validation || null,
    });
    setActiveStage(2);
    setLoading(false);
    navigateToStage("validate");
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
    saveStageResults("analyze", {
      solutions: response.solutions || [],
      comparison: response.comparison || [],
      commonGaps: response.commonGaps || [],
      improvementOpportunities: response.improvementOpportunities || [],
    });
    setActiveStage(3);
    setLoading(false);
    navigateToStage("analyze");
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
    saveStageResults("innovate", {
      selectedSolution: solution,
      innovationReport: response.innovationReport || null,
      innovations: response.innovationReport?.innovationOpportunities || [],
    });
    setActiveStage(4);
    setLoading(false);
    navigateToStage("innovate");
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
    saveStageResults("architect", {
      selectedInnovation: innovation,
      architecture: response.architecture || null,
    });
    setActiveStage(5);
    setLoading(false);
    navigateToStage("architect");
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
    saveStageResults("plan", {
      roadmap: response.roadmap || {},
    });
    setActiveStage(6);
    setLoading(false);
    navigateToStage("plan");
  }

  async function continueToTeam() {
    setLoading(true);
    const response = await requestStageData("team", {
      selectedProblem: selectedProblem,
      innovationReport,
      architectureReport: architecture,
      roadmapReport: roadmap,
      teamSize,
      teamMembers: teamMembers.split(",").map((name) => name.trim()).filter(Boolean),
      existingSkills: existingSkills.split(",").map((skill) => skill.trim()).filter(Boolean),
    });
    setTeamPlan(response || {});
    saveStageResults("team", {
      teamPlan: response || {},
    });
    setActiveStage(7);
    setLoading(false);
    navigateToStage("team");
  }

  async function continueToResources() {
    setLoading(true);
    const response = await requestStageData("resources", {
      selectedProblem: selectedProblem,
      architectureReport: architecture,
      roadmapReport: roadmap,
      teamPlan,
      skillGapAnalysis: teamPlan.skillGapAnalysis,
    });
    setResources(response.resources || {});
    saveStageResults("resources", {
      resources: response.resources || {},
    });
    setActiveStage(8);
    setLoading(false);
    navigateToStage("resources");
  }

  async function continueToPitch() {
    setLoading(true);
    const response = await requestStageData("present", {
      problem: selectedProblem,
      intelligenceReport: intelligence,
      validation,
      solutionLandscapeReport: {
        solutions,
        comparison,
        commonGaps,
        improvementOpportunities,
      },
      innovation: selectedInnovation,
      innovationReport,
      architecture,
      roadmap,
      teamPlan,
      resources,
      prediction,
    });
    setPitchDeck(response.pitchDeck || null);
    setSelectedSlideIndex(0);
    saveStageResults("present", {
      pitchDeck: response.pitchDeck || null,
    });
    setActiveStage(10);
    setLoading(false);
    navigateToStage("present");
  }

  function downloadPitchDeck() {
    if (!pitchDeck) return;
    const json = JSON.stringify(pitchDeck, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${pitchDeck.title?.replace(/[^a-z0-9]+/gi, "_").toLowerCase() || "pitch_deck"}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function continueToPrediction() {
    setLoading(true);
    const response = await requestStageData("predict", {
      problem: selectedProblem,
      validation,
      solutionLandscapeReport: {
        solutions,
        comparison,
        commonGaps,
        improvementOpportunities,
      },
      innovationReport,
      architecture,
      roadmap,
      teamPlan,
      resources,
      selectedInnovation,
    });
    setPrediction(response.prediction || null);
    saveStageResults("predict", {
      prediction: response.prediction || null,
    });
    setActiveStage(9);
    setLoading(false);
    navigateToStage("predict");
  }

  function renderStageContent() {
    let stageContent;

    switch (currentStageIndex) {
      case 0:
        stageContent = (
          <>
            {renderSearchBar()}
            <SectionCard title="Problem results" subtitle="High-impact opportunities surfaced from your query." className="space-y-6">
              {searchSummary && (
                <div className="rounded-[20px] border border-white/10 bg-white/5 p-5 text-sm text-muted shadow-glow">
                  <strong className="text-white">Search summary:</strong> {searchSummary}
                </div>
              )}

              {searchSources.length > 0 && (
                <div className="rounded-[20px] border border-white/10 bg-white/5 p-5 shadow-glow">
                  <h3 className="text-lg font-semibold text-white">Sources queried</h3>
                  <ul className="mt-4 space-y-3 text-sm text-muted">
                    {searchSources.map((source) => (
                      <li key={source.id} className="rounded-[16px] border border-white/10 bg-[#080808] p-4">
                        <div className="flex items-center justify-between gap-4">
                          <p className="font-medium text-white">{source.name}</p>
                          <span className="text-xs uppercase tracking-[0.24em] text-accent">{source.type}</span>
                        </div>
                        <p className="mt-2 text-sm text-muted">{source.description}</p>
                        <p className="mt-3 text-xs text-[#9ca3af]">
                          {source.domain ? `${source.domain} · ` : ""}
                          {source.similarity ? `Similarity: ${source.similarity}` : "Experience score"}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {problems.length > 0 && (
                <div className="grid gap-4 lg:grid-cols-2">
                  {problems.map((problem) => (
                    <article
                      key={problem.id}
                      className={`rounded-[24px] border border-white/10 bg-[#090909]/95 p-6 transition hover:border-accent hover:bg-[#0f0f0f] ${selectedProblem?.id === problem.id ? "border-accent bg-[#0f180f]" : ""}`}
                      onClick={() => chooseProblem(problem)}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-xl font-semibold text-white">{problem.title}</h3>
                          <p className="mt-1 text-sm text-muted">{problem.domain}</p>
                        </div>
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.24em] text-accent">{problem.sourceType}</span>
                      </div>
                      <p className="mt-5 text-sm leading-7 text-muted">{problem.problemStatement}</p>
                      <div className="mt-6 grid gap-3 sm:grid-cols-3">
                        <div className="rounded-[18px] border border-white/10 bg-white/5 p-4 text-sm">
                          <p className="text-xs uppercase tracking-[0.24em] text-muted">Impact</p>
                          <p className="mt-2 text-lg font-semibold text-white">{problem.impactScore}</p>
                        </div>
                        <div className="rounded-[18px] border border-white/10 bg-white/5 p-4 text-sm">
                          <p className="text-xs uppercase tracking-[0.24em] text-muted">Difficulty</p>
                          <p className="mt-2 text-lg font-semibold text-white">{problem.difficulty}</p>
                        </div>
                        <div className="rounded-[18px] border border-white/10 bg-white/5 p-4 text-sm">
                          <p className="text-xs uppercase tracking-[0.24em] text-muted">Confidence</p>
                          <p className="mt-2 text-lg font-semibold text-white">{problem.similarity != null ? getRetrievalConfidence(problem.similarity).display : "N/A"}</p>
                        </div>
                      </div>
                      <div className="mt-6 flex justify-end">
                        <button type="button" className="button button-outline">
                          Understand Problem
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </SectionCard>
          </>
        );
        break;
      case 1: {
        const hasOverview = !!intelligence?.overview?.trim();
        const hasStakeholders = intelligence?.stakeholders?.length > 0;
        const hasCurrentChallenges = intelligence?.currentChallenges?.length > 0;
        const hasImpactAnalysis = !!intelligence?.impactAnalysis?.trim();
        const hasSolutionLimitations = intelligence?.existingSolutionLimitations?.length > 0;
        const hasInnovationOpportunities = intelligence?.innovationOpportunities?.length > 0;
        const hasRecommendedNextStep = !!intelligence?.recommendedNextStep?.trim();
        const hasIntelligenceSections =
          hasOverview ||
          hasStakeholders ||
          hasCurrentChallenges ||
          hasImpactAnalysis ||
          hasSolutionLimitations ||
          hasInnovationOpportunities;
        stageContent = (
          <section className="mx-auto max-w-[1200px] space-y-8 rounded-[28px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
            <div className="page-heading">
              <span className="section-label">Problem Intelligence</span>
              <h2>Understand the problem in depth</h2>
              <p>Review context, stakeholders, and market signals before validating your idea.</p>
            </div>
            <div className="stage-actions">
              <span className="flow-status">Selected problem: {selectedProblem?.title}</span>
            </div>
            {hasIntelligenceSections && (
              <div className="grid gap-8 lg:grid-cols-2">
                {hasOverview && (
                  <article className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
                    <h3>Problem Overview</h3>
                    <p>{intelligence?.overview || "Generating the intelligence report for the selected problem..."}</p>
                  </article>
                )}
                {hasStakeholders && (
                  <article className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
                    <h3>Stakeholders</h3>
                    <div className="mt-4 flex flex-wrap gap-3">
                      {intelligence?.stakeholders?.map((item) => (
                        <span key={item} className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-white">
                          {item}
                        </span>
                      ))}
                    </div>
                  </article>
                )}
                {hasCurrentChallenges && (
                  <article className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
                    <h3>Current Challenges</h3>
                    <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-muted">
                      {intelligence?.currentChallenges?.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </article>
                )}
                {hasImpactAnalysis && (
                  <article className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
                    <h3>Impact Analysis</h3>
                    <p className="mt-4 text-sm leading-7 text-muted">{intelligence?.impactAnalysis}</p>
                  </article>
                )}
                {hasSolutionLimitations && (
                  <article className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
                    <h3>Existing Solution Limitations</h3>
                    <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-muted">
                      {intelligence?.existingSolutionLimitations?.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </article>
                )}
                {hasInnovationOpportunities && (
                  <article className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
                    <h3>Innovation Opportunities</h3>
                    <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-muted">
                      {intelligence?.innovationOpportunities?.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </article>
                )}
              </div>
            )}
            {hasRecommendedNextStep && (
              <article className="rounded-[24px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
                <h3>Recommended Next Step</h3>
                <p>{intelligence?.recommendedNextStep}</p>
              </article>
            )}
            <div className="stage-actions">
              <button type="button" className="button button-primary" onClick={continueToValidation} disabled={loading || !intelligence}>
                Validate Problem
              </button>
            </div>
          </section>
        );
        break;
      }
      case 2: {
        const metrics = [
          {
            label: "Demand",
            value: validation?.demandScore,
            description: "Customer need and market pull for this concept.",
          },
          {
            label: "Feasibility",
            value: validation?.feasibilityScore,
            description: "Technical readiness and execution confidence.",
          },
          {
            label: "Competition",
            value: validation?.competitionScore,
            description: "Competitive intensity and differentiation gap.",
          },
          {
            label: "Market Relevance",
            value: validation?.marketRelevance,
            description: "Alignment with current market demand and trends.",
          },
          {
            label: "Innovation Potential",
            value: validation?.innovationPotential,
            description: "The idea's ability to create unique value.",
          },
        ].filter((item) => Number.isFinite(Number(item.value)));

        const visibleSummary = !!validation?.summary?.trim();
        const visibleRisks = validation?.risks?.length > 0;
        const visibleOpportunities = validation?.opportunities?.length > 0;
        const hasMetrics = metrics.length > 0;
        const overallScore = hasMetrics
          ? `${Math.round(metrics.reduce((sum, metric) => sum + Number(metric.value), 0) / metrics.length)}%`
          : null;

        const metricStatusClass = (value) => {
          const score = Number(value);
          if (score >= 80) return "bg-accent";
          if (score >= 60) return "bg-yellow-400";
          return "bg-red-500";
        };

        stageContent = (
          <section className="mx-auto max-w-[1200px] space-y-8 rounded-[28px] border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-[0_20px_60px_rgba(163,255,111,0.12)]">
            <div className="rounded-[24px] border border-white/10 bg-[#111111]/90 p-6 shadow-[0_20px_40px_rgba(0,0,0,0.16)]">
              <span className="section-label">Validation</span>
              <h2 className="mt-4 text-3xl font-semibold text-white">Validate the idea with market and feasibility signals</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">
                Review demand, competition, and feasibility before moving into solution design.
              </p>
              {overallScore && (
                <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto] items-center">
                  <div className="rounded-[20px] border border-white/10 bg-white/5 p-5">
                    <p className="text-xs uppercase tracking-[0.24em] text-accent">Overall Validation Score</p>
                    <p className="mt-3 text-4xl font-semibold text-white">{overallScore}</p>
                    <p className="mt-2 text-sm text-muted">Average of the available validation dimensions.</p>
                  </div>
                  <div className="rounded-[20px] border border-white/10 bg-white/5 p-5">
                    <p className="text-xs uppercase tracking-[0.24em] text-accent">Snapshot</p>
                    <p className="mt-3 text-3xl font-semibold text-white">{overallScore}</p>
                    <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
                      <div className={`h-full rounded-full ${metricStatusClass(overallScore.replace("%", ""))}`} style={{ width: `${Number(overallScore.replace("%", ""))}%` }} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {hasMetrics && (
              <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
                {metrics.map((metric) => {
                  const score = Math.round(Number(metric.value));
                  return (
                    <article key={metric.label} className="rounded-[24px] border border-white/10 bg-white/5 p-6 shadow-[0_20px_40px_rgba(0,0,0,0.16)]">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-semibold text-white">{metric.label}</h3>
                          <p className="mt-2 text-sm leading-6 text-muted">{metric.description}</p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-sm font-semibold text-white ${metricStatusClass(metric.value)}`}>
                          {score}%
                        </span>
                      </div>
                      <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10">
                        <div className={`h-full rounded-full ${metricStatusClass(metric.value)}`} style={{ width: `${Math.min(100, Math.max(0, score))}%` }} />
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="grid gap-8 lg:grid-cols-3">
              {visibleSummary && (
                <article className="rounded-[24px] border border-white/10 bg-white/5 p-6 shadow-[0_20px_40px_rgba(0,0,0,0.16)] lg:col-span-1">
                  <h3>Validation Overview</h3>
                  <p className="mt-4 text-sm leading-7 text-muted">{validation?.summary}</p>
                </article>
              )}
              {visibleRisks && (
                <article className="rounded-[24px] border border-white/10 bg-white/5 p-6 shadow-[0_20px_40px_rgba(0,0,0,0.16)]">
                  <h3>Key Risks</h3>
                  <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-muted">
                    {validation?.risks?.map((risk) => (
                      <li key={risk}>{risk}</li>
                    ))}
                  </ul>
                </article>
              )}
              {visibleOpportunities && (
                <article className="rounded-[24px] border border-white/10 bg-white/5 p-6 shadow-[0_20px_40px_rgba(0,0,0,0.16)]">
                  <h3>Key Opportunities</h3>
                  <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-muted">
                    {validation?.opportunities?.map((opportunity) => (
                      <li key={opportunity}>{opportunity}</li>
                    ))}
                  </ul>
                </article>
              )}
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              {validation?.recommendation && (
                <span className="recommendation-badge high">
                  {validation?.recommendation}
                </span>
              )}
              <button type="button" className="button button-primary" onClick={continueToAnalysis} disabled={loading || !validation}>
                Analyze Existing Solutions
              </button>
            </div>
          </section>
        );
        break;
      }
      case 3:
        stageContent = (
          <section className="space-y-8">
            <div className="page-heading space-y-3">
              <span className="section-label">Solution Landscape</span>
              <h2>Compare existing solutions and uncover innovation gaps</h2>
              <p className="max-w-3xl text-muted">
                Review what competitors do, where they fall short, and how your idea can stand out.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {solutions.map((solution) => (
                <article
                  key={solution.id}
                  onClick={() => setSelectedSolution(solution)}
                  className={`cursor-pointer rounded-[20px] border p-5 shadow-glow transition-all duration-200 ${
                    selectedSolution?.id === solution.id
                      ? "border-accent/40 bg-white/5 shadow-[0_20px_60px_rgba(163,255,111,0.18)]"
                      : "border-white/10 bg-surface/95"
                  }`}
                >
                  <h3 className="text-lg font-semibold text-white">{solution.name}</h3>
                  <p className="mt-3 text-sm text-muted">{solution.description}</p>
                  <dl className="mt-5 space-y-4 text-sm text-muted">
                    <div>
                      <dt className="font-semibold text-white">Tech Stack</dt>
                      <dd>{solution.technologyStack || solution.technology}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-white">Advantages</dt>
                      <dd>{solution.advantages}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-white">Limitations</dt>
                      <dd>{solution.limitations}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>

            <SectionCard title="Solution Comparison" subtitle="Side-by-side analysis of the current landscape.">
              <ComparisonTable
                headers={["Aspect", "Solution A", "Solution B", "Solution C"]}
                rows={comparison.map((item) => [item.aspect, item.optionA, item.optionB, item.optionC])}
              />
            </SectionCard>

            <div className="grid gap-4 lg:grid-cols-2">
              <SectionCard title="Common Gaps" subtitle="Recurring weaknesses across existing solutions.">
                <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
                  {commonGaps.map((gap) => (
                    <li key={gap}>{gap}</li>
                  ))}
                </ul>
              </SectionCard>

              <SectionCard title="Innovation Opportunities" subtitle="Areas where your idea can deliver meaningful differentiation.">
                <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
                  {improvementOpportunities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </SectionCard>
            </div>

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
        break;
      case 4:
        stageContent = (
          <section className="space-y-8">
            <div className="page-heading space-y-3">
              <span className="section-label">Innovation</span>
              <h2>Discover new innovation paths</h2>
              <p className="max-w-3xl text-muted">
                Review the innovation report and select the strongest path before generating the architecture.
              </p>
            </div>

            <div className="flex flex-col gap-4 rounded-[20px] border border-white/10 bg-white/5 p-5 shadow-glow sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm text-muted">Selected problem: {selectedProblem?.title || "Not selected yet"}</span>
              <span className={`recommendation-badge ${scoreClass(innovationReport?.innovationScore)}`}>
                Innovation Score: {innovationReport?.innovationScore || "—"}
              </span>
            </div>

            <SectionCard title="Recommended Path">
              <p>{innovationReport?.recommendedInnovationPath || "Generating the innovation path..."}</p>
            </SectionCard>

            <div className="grid gap-4 md:grid-cols-2">
              {innovationReport?.innovationOpportunities?.map((item) => (
                <article
                  key={item.id}
                  className={`rounded-[20px] border p-5 shadow-glow transition-all duration-200 ${
                    selectedInnovation?.id === item.id ? "border-accent/40 bg-white/5" : "border-white/10 bg-surface/95"
                  }`}
                  onClick={() => chooseInnovation(item)}
                >
                  <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-3 text-sm text-muted">{item.description}</p>
                </article>
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <SectionCard title="Differentiation Analysis">
                <p>{innovationReport?.differentiationAnalysis || "Review the top differentiation signals once the innovation report is ready."}</p>
              </SectionCard>

              <SectionCard title="Novel Features">
                <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
                  {innovationReport?.novelFeatures?.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </SectionCard>

              <SectionCard title="Innovation Roadmap">
                <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
                  {innovationReport?.innovationRoadmap?.map((step) => (
                    <li key={step.phase}>
                      <strong className="text-white">{step.phase}:</strong> {step.focus}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            </div>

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
        break;
      case 5:
        stageContent = (
          <section className="space-y-8">
            <div className="page-heading space-y-3">
              <span className="section-label">Architecture</span>
              <h2>Generate your technical architecture</h2>
              <p className="max-w-3xl text-muted">
                Review the tailored blueprint for the selected innovation path and move into execution planning.
              </p>
            </div>

            <SectionCard title="System Overview">
              <p>{architecture?.systemOverview || "Architecture details will appear once the innovation path is complete."}</p>
            </SectionCard>

            <div className="grid gap-4 lg:grid-cols-2">
              <SectionCard title="Architecture Diagram">
                <dl className="space-y-4 text-sm text-muted">
                  <div>
                    <dt className="font-semibold text-white">User</dt>
                    <dd>{architecture?.architectureDiagram?.user}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-white">Frontend</dt>
                    <dd>{architecture?.architectureDiagram?.frontend}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-white">Backend API</dt>
                    <dd>{architecture?.architectureDiagram?.backendApi}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-white">Database</dt>
                    <dd>{architecture?.architectureDiagram?.database}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-white">AI Layer</dt>
                    <dd>{architecture?.architectureDiagram?.aiLayer}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-white">External Services</dt>
                    <dd>{architecture?.architectureDiagram?.externalServices?.join(", ")}</dd>
                  </div>
                </dl>
              </SectionCard>

              <SectionCard title="Tech Stack">
                <ul className="space-y-3 text-sm text-muted">
                  <li><strong className="text-white">Frontend:</strong> {architecture?.techStack?.frontend}</li>
                  <li><strong className="text-white">Backend:</strong> {architecture?.techStack?.backend}</li>
                  <li><strong className="text-white">Database:</strong> {architecture?.techStack?.database}</li>
                  <li><strong className="text-white">AI Layer:</strong> {architecture?.techStack?.aiLayer}</li>
                  <li><strong className="text-white">Deployment:</strong> {architecture?.techStack?.deployment}</li>
                </ul>
              </SectionCard>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <SectionCard title="Frontend Architecture">
                <ul className="space-y-3 text-sm text-muted">
                  <li><strong className="text-white">Framework:</strong> {architecture?.frontendArchitecture?.framework}</li>
                  <li><strong className="text-white">UI Components:</strong> {architecture?.frontendArchitecture?.uiComponents}</li>
                  <li><strong className="text-white">State Management:</strong> {architecture?.frontendArchitecture?.stateManagement}</li>
                  <li><strong className="text-white">Authentication:</strong> {architecture?.frontendArchitecture?.authenticationStrategy}</li>
                </ul>
              </SectionCard>

              <SectionCard title="Backend Architecture">
                <ul className="space-y-3 text-sm text-muted">
                  <li><strong className="text-white">Framework:</strong> {architecture?.backendArchitecture?.framework}</li>
                  <li><strong className="text-white">API Structure:</strong> {architecture?.backendArchitecture?.apiStructure}</li>
                  <li><strong className="text-white">Service Layer:</strong> {architecture?.backendArchitecture?.serviceLayerDesign}</li>
                  <li><strong className="text-white">Orchestrator:</strong> {architecture?.backendArchitecture?.agentOrchestratorDesign}</li>
                </ul>
              </SectionCard>

              <SectionCard title="Database Design">
                <ul className="space-y-3 text-sm text-muted">
                  {architecture?.databaseDesign?.tables?.map((table) => (
                    <li key={table.name}>
                      <strong className="text-white">{table.name}:</strong> {table.description}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-muted">{architecture?.databaseDesign?.relationships}</p>
              </SectionCard>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <SectionCard title="AI Layer">
                <ul className="space-y-3 text-sm text-muted">
                  <li><strong className="text-white">LLM Provider:</strong> {architecture?.aiLayer?.llmProvider}</li>
                  <li><strong className="text-white">RAG Components:</strong> {architecture?.aiLayer?.ragComponents}</li>
                  <li><strong className="text-white">Embedding Model:</strong> {architecture?.aiLayer?.embeddingModel}</li>
                  <li><strong className="text-white">Vector Database:</strong> {architecture?.aiLayer?.vectorDatabase}</li>
                  <li><strong className="text-white">Orchestration:</strong> {architecture?.aiLayer?.promptOrchestrator}</li>
                </ul>
              </SectionCard>

              <SectionCard title="Complexity Assessment">
                <ul className="space-y-3 text-sm text-muted">
                  <li><strong className="text-white">Technical Complexity:</strong> {architecture?.complexityAssessment?.technicalComplexity}</li>
                  <li><strong className="text-white">Scalability:</strong> {architecture?.complexityAssessment?.scalability}</li>
                  <li><strong className="text-white">Maintenance Complexity:</strong> {architecture?.complexityAssessment?.maintenanceComplexity}</li>
                </ul>
              </SectionCard>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <SectionCard title="Estimated Timeline">
                <ul className="space-y-3 text-sm text-muted">
                  <li><strong className="text-white">Phase 1:</strong> {architecture?.timeline?.phase1}</li>
                  <li><strong className="text-white">Phase 2:</strong> {architecture?.timeline?.phase2}</li>
                  <li><strong className="text-white">Phase 3:</strong> {architecture?.timeline?.phase3}</li>
                </ul>
              </SectionCard>

              <SectionCard title="Implementation Strategy">
                <ol className="space-y-3 text-sm text-muted">
                  {architecture?.implementationStrategy?.map((item) => (
                    <li key={item.step}>
                      <strong className="text-white">{item.step}:</strong> {item.detail}
                    </li>
                  ))}
                </ol>
              </SectionCard>
            </div>

            <div className="stage-actions">
              <button type="button" className="button button-primary" onClick={continueToPlan} disabled={loading || !architecture}>
                Generate Roadmap
              </button>
            </div>
          </section>
        );
        break;
      case 6:
        stageContent = (
          <section className="space-y-8">
            <div className="page-heading space-y-3">
              <span className="section-label">Roadmap</span>
              <h2>Turn the architecture into a clear roadmap</h2>
              <p className="max-w-3xl text-muted">
                Review the execution plan built from your innovation path and architecture report.
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <SectionCard title="Project Phases">
                <div className="space-y-4">
                  {roadmap.projectPhases?.map((phase) => (
                    <article key={phase.phase} className="rounded-[20px] border border-white/10 bg-white/5 p-4">
                      <h4 className="text-lg font-semibold text-white">{phase.phase}</h4>
                      <p className="mt-2 font-semibold text-white">{phase.title}</p>
                      <p className="mt-2 text-sm text-muted">{phase.description}</p>
                    </article>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="Milestones">
                <ul className="space-y-3 text-sm text-muted">
                  {roadmap.milestones?.map((item) => (
                    <li key={item.id}>
                      <strong className="text-white">{item.name}:</strong> {item.description}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            </div>

            <SectionCard title="Weekly Roadmap">
              <div className="grid gap-4 md:grid-cols-2">
                {roadmap.weeklyRoadmap?.map((week) => (
                  <article key={week.week} className="rounded-[20px] border border-white/10 bg-white/5 p-5">
                    <h4 className="text-lg font-semibold text-white">{week.week}</h4>
                    <div className="mt-3 space-y-3 text-sm text-muted">
                      <div>
                        <p className="font-semibold text-white">Objectives</p>
                        <ul className="list-disc pl-5">
                          {week.objectives?.map((item) => (<li key={item}>{item}</li>))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold text-white">Deliverables</p>
                        <ul className="list-disc pl-5">
                          {week.deliverables?.map((item) => (<li key={item}>{item}</li>))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold text-white">Expected Outcomes</p>
                        <ul className="list-disc pl-5">
                          {week.expectedOutcomes?.map((item) => (<li key={item}>{item}</li>))}
                        </ul>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </SectionCard>

            <div className="grid gap-4 lg:grid-cols-2">
              <SectionCard title="Risk Areas">
                <ul className="space-y-3 text-sm text-muted">
                  {roadmap.riskAreas?.map((item) => (
                    <li key={item.type}>
                      <strong className="text-white">{item.type}:</strong> {item.description}
                    </li>
                  ))}
                </ul>
              </SectionCard>

              <SectionCard title="Success Metrics">
                <ul className="space-y-3 text-sm text-muted">
                  {roadmap.successMetrics?.map((metric) => (
                    <li key={metric.metric}>
                      <strong className="text-white">{metric.metric}:</strong> {metric.target}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            </div>

            <SectionCard title="Execution Strategy">
              <div className="flex flex-wrap gap-2 text-sm text-muted">
                {roadmap.executionStrategy?.map((step, index) => (
                  <span key={`${step}-${index}`} className="rounded-full border border-white/10 bg-white/5 px-3 py-2">
                    {step}
                  </span>
                ))}
              </div>
            </SectionCard>

            <div className="stage-actions">
              <button type="button" className="button button-primary" onClick={continueToTeam} disabled={loading || !roadmap.projectPhases?.length}>
                Generate Team Plan
              </button>
            </div>
          </section>
        );
        break;
      case 7:
        stageContent = (
          <section className="space-y-8">
            <div className="page-heading space-y-3">
              <span className="section-label">Team Formation</span>
              <h2>Convert architecture and roadmap into a practical execution team.</h2>
              <p className="max-w-3xl text-muted">
                Generate team structure, role responsibilities, and a ready-to-run weekly plan.
              </p>
            </div>

            <SectionCard title="Team Inputs">
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-sm font-semibold text-white">Team size</label>
                  <input
                    type="text"
                    value={teamSize}
                    onChange={(event) => setTeamSize(event.target.value)}
                    placeholder="4"
                    className="mt-2 w-full rounded-[16px] border border-white/10 bg-[#0d0d0d]/95 p-3 text-white focus:outline-none focus:ring-2 focus:ring-accent/40"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-white">Team member names</label>
                  <input
                    type="text"
                    value={teamMembers}
                    onChange={(event) => setTeamMembers(event.target.value)}
                    placeholder="Alice, Bob, Charlie"
                    className="mt-2 w-full rounded-[16px] border border-white/10 bg-[#0d0d0d]/95 p-3 text-white focus:outline-none focus:ring-2 focus:ring-accent/40"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-white">Existing skills</label>
                  <input
                    type="text"
                    value={existingSkills}
                    onChange={(event) => setExistingSkills(event.target.value)}
                    placeholder="React, Node.js, Prompt Engineering"
                    className="mt-2 w-full rounded-[16px] border border-white/10 bg-[#0d0d0d]/95 p-3 text-white focus:outline-none focus:ring-2 focus:ring-accent/40"
                  />
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Team Summary">
              <p>{teamPlan.teamSummary || "Generate the team plan to see the execution summary."}</p>
            </SectionCard>

            <div className="grid gap-4 lg:grid-cols-2">
              <SectionCard title="Team Structure">
                <div className="space-y-4">
                  {teamPlan.teamStructure?.map((item) => (
                    <article key={item.role} className="rounded-[18px] border border-white/10 bg-white/5 p-4">
                      <h4 className="text-lg font-semibold text-white">{item.role}</h4>
                      <p className="mt-2 text-sm text-muted">{item.purpose}</p>
                      <p className="mt-3 text-sm">
                        <strong>Count:</strong> {item.count}
                      </p>
                    </article>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="Role Responsibilities">
                <div className="space-y-4">
                  {teamPlan.roleResponsibilities?.map((role) => (
                    <article key={role.role} className="rounded-[18px] border border-white/10 bg-white/5 p-4">
                      <h4 className="text-lg font-semibold text-white">{role.role}</h4>
                      <p className="mt-2 text-sm text-muted">
                        <strong>Ownership:</strong> {role.ownershipAreas?.join(", ")}
                      </p>
                      <div className="mt-3 text-sm text-muted">
                        <p className="font-semibold text-white">Responsibilities</p>
                        <ul className="list-disc pl-5 space-y-2">
                          {role.responsibilities?.map((task) => (
                            <li key={task}>{task}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="mt-3 text-sm text-muted">
                        <p className="font-semibold text-white">Deliverables</p>
                        <ul className="list-disc pl-5 space-y-2">
                          {role.deliverables?.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  ))}
                </div>
              </SectionCard>
            </div>

            <SectionCard title="Weekly Task Board">
              <div className="grid gap-4 md:grid-cols-2">
                {teamPlan.weeklyAssignments?.map((week) => (
                  <article key={week.week} className="rounded-[18px] border border-white/10 bg-white/5 p-5">
                    <h4 className="text-lg font-semibold text-white">{week.week}</h4>
                    <p className="mt-2 text-sm text-muted">{week.focus}</p>
                    <div className="mt-4 space-y-3 text-sm text-muted">
                      {week.assignments?.map((assignment) => (
                        <div key={assignment.role}>
                          <p className="font-semibold text-white">{assignment.role}</p>
                          <ul className="list-disc pl-5 space-y-2">
                            {assignment.tasks?.map((task) => (
                              <li key={task}>{task}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </SectionCard>

            <div className="grid gap-4 lg:grid-cols-3">
              <SectionCard title="Deliverables Timeline">
                <ul className="space-y-4 text-sm text-muted">
                  {teamPlan.deliverables?.map((item) => (
                    <li key={item.milestone} className="space-y-1">
                      <p>
                        <strong className="text-white">{item.name}</strong> · {item.responsible}
                      </p>
                      <p>{item.description}</p>
                    </li>
                  ))}
                </ul>
              </SectionCard>

              <SectionCard title="Skill Gap Analysis">
                <p className="text-sm text-muted"><strong className="text-white">Required:</strong> {teamPlan.skillGapAnalysis?.required?.join(", ")}</p>
                <p className="mt-2 text-sm text-muted"><strong className="text-white">Current:</strong> {teamPlan.skillGapAnalysis?.current?.join(", ")}</p>
                <p className="mt-2 text-sm text-muted"><strong className="text-white">Missing:</strong> {teamPlan.skillGapAnalysis?.missing?.join(", ")}</p>
              </SectionCard>

              <SectionCard title="Mentor Recommendations">
                <ul className="space-y-3 text-sm text-muted">
                  {teamPlan.mentorRecommendations?.map((item) => (
                    <li key={item.role}>
                      <strong className="text-white">{item.role}:</strong> {item.recommendation}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {teamPlan.teamReadiness && [
                { label: "Technical", value: teamPlan.teamReadiness.technicalReadiness },
                { label: "AI", value: teamPlan.teamReadiness.aiReadiness },
                { label: "Execution", value: teamPlan.teamReadiness.executionReadiness },
              ].map((score) => (
                <SectionCard key={score.label} title={`${score.label} Readiness`} className="bg-white/5">
                  <p className={`score-pill ${score.value >= 7 ? "high" : score.value >= 5 ? "medium" : "low"}`}>{score.value}/10</p>
                </SectionCard>
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <SectionCard title="Team Risks">
                <ul className="space-y-3 text-sm text-muted">
                  {teamPlan.riskAssessment?.teamRisks?.map((risk) => (
                    <li key={risk}>{risk}</li>
                  ))}
                </ul>
              </SectionCard>

              <SectionCard title="Skill Risks">
                <ul className="space-y-3 text-sm text-muted">
                  {teamPlan.riskAssessment?.skillRisks?.map((risk) => (
                    <li key={risk}>{risk}</li>
                  ))}
                </ul>
              </SectionCard>

              <SectionCard title="Execution Risks">
                <ul className="space-y-3 text-sm text-muted">
                  {teamPlan.riskAssessment?.executionRisks?.map((risk) => (
                    <li key={risk}>{risk}</li>
                  ))}
                </ul>
              </SectionCard>
            </div>

            <div className="stage-actions">
              <button type="button" className="button button-primary" onClick={continueToResources} disabled={loading}>
                Generate Learning Resources
              </button>
            </div>
          </section>
        );
        break;
      case 8:
        stageContent = (
          <section className="space-y-8">
            <div className="page-heading space-y-3">
              <span className="section-label">Resources</span>
              <h2>Personalized resources for your project team</h2>
              <p className="max-w-3xl text-muted">
                Use your architecture, roadmap, team plan, and skill gaps to get tailored learning and execution resources.
              </p>
            </div>

            <div className="grid gap-4">
              <SectionCard title="Learning Resources">
                <div className="grid gap-4 md:grid-cols-2">
                  {resources.learningResources?.map((item) => (
                    <article key={item.skill} className="rounded-[18px] border border-white/10 bg-white/5 p-5">
                      <h4 className="text-lg font-semibold text-white">{item.skill}</h4>
                      <ul className="mt-4 space-y-3 text-sm text-muted">
                        {item.resources?.map((resource) => (
                          <li key={resource.url}>
                            <p className="font-semibold text-white">{resource.title}</p>
                            <p>{resource.type} · {resource.source}</p>
                            <a href={resource.url} target="_blank" rel="noreferrer" className="text-accent underline">
                              Open
                            </a>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="Technology Resources">
                <div className="grid gap-4 md:grid-cols-3">
                  {resources.technologyResources?.map((item) => (
                    <article key={item.title} className="rounded-[18px] border border-white/10 bg-white/5 p-5">
                      <h4 className="text-lg font-semibold text-white">{item.title}</h4>
                      <p className="mt-2 text-sm text-muted">{item.type} · {item.source}</p>
                      <a href={item.url} target="_blank" rel="noreferrer" className="button button-outline mt-4 inline-flex">
                        Open
                      </a>
                    </article>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="Role-Based Resources">
                <div className="grid gap-4 md:grid-cols-2">
                  {resources.roleBasedResources?.map((item) => (
                    <article key={item.role} className="rounded-[18px] border border-white/10 bg-white/5 p-5">
                      <h4 className="text-lg font-semibold text-white">{item.role}</h4>
                      <div className="mt-3 text-sm text-muted">
                        <p className="font-semibold text-white">Learning</p>
                        <ul className="list-disc pl-5 space-y-2">
                          {item.learningMaterials?.map((resource) => (
                            <li key={resource.url}>{resource.title}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="mt-3 text-sm text-muted">
                        <p className="font-semibold text-white">Reference</p>
                        <ul className="list-disc pl-5 space-y-2">
                          {item.referenceDocumentation?.map((resource) => (
                            <li key={resource.url}>{resource.title}</li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="GitHub Recommendations">
                <div className="grid gap-4 md:grid-cols-2">
                  {resources.githubRecommendations?.map((item) => (
                    <article key={item.url} className="rounded-[18px] border border-white/10 bg-white/5 p-5">
                      <h4 className="text-lg font-semibold text-white">{item.name}</h4>
                      <p className="mt-2 text-sm text-muted">{item.description}</p>
                      <a href={item.url} target="_blank" rel="noreferrer" className="button button-outline mt-4 inline-flex">
                        Open Repo
                      </a>
                    </article>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="Implementation Resources">
                <div className="grid gap-4 md:grid-cols-2">
                  {resources.implementationResources?.map((item) => (
                    <article key={item.title} className="rounded-[18px] border border-white/10 bg-white/5 p-5">
                      <h4 className="text-lg font-semibold text-white">{item.title}</h4>
                      <p className="mt-2 text-sm text-muted">{item.description}</p>
                      <a href={item.url} target="_blank" rel="noreferrer" className="button button-outline mt-4 inline-flex">
                        Open
                      </a>
                    </article>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="Execution Resources">
                <div className="grid gap-4 md:grid-cols-2">
                  {resources.executionResources?.map((item) => (
                    <article key={item.title} className="rounded-[18px] border border-white/10 bg-white/5 p-5">
                      <h4 className="text-lg font-semibold text-white">{item.title}</h4>
                      <p className="mt-2 text-sm text-muted">{item.description}</p>
                      <a href={item.url} target="_blank" rel="noreferrer" className="button button-outline mt-4 inline-flex">
                        Open
                      </a>
                    </article>
                  ))}
                </div>
              </SectionCard>
            </div>

            <div className="stage-actions">
              <button type="button" className="button button-primary" onClick={continueToPrediction} disabled={loading}>
                Predict Project Success
              </button>
            </div>
          </section>
        );
        break;
      case 9:
        stageContent = (
          <section className="space-y-8">
            <div className="page-heading space-y-3">
              <span className="section-label">Success Predictor</span>
              <h2>Score the project for hackathon and startup potential</h2>
              <p className="max-w-3xl text-muted">
                Explore the model's prediction across innovation, feasibility, and market readiness.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-4">
              <MetricCard label="Innovation" value={prediction?.innovationScore ?? "—"} variant="high" />
              <MetricCard label="Feasibility" value={prediction?.feasibilityScore ?? "—"} variant="medium" />
              <MetricCard label="Market Relevance" value={prediction?.marketRelevanceScore ?? "—"} variant="high" />
              <MetricCard label="Startup Potential" value={prediction?.startupPotential?.level || "—"} variant="medium" />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <ScoreGauge
                score={Number(prediction?.successProbability) || 0}
                label="Success Probability"
                details="Probability based on innovation, feasibility, and market alignment."
              />
              <SectionCard title="Probability Summary">
                <p className="text-sm text-muted"><strong className="text-white">Hackathon success:</strong> {prediction?.hackathonSuccess?.level || "Unknown"}</p>
                <p className="mt-3 text-sm text-muted"><strong className="text-white">Startup potential:</strong> {prediction?.startupPotential?.level || "Unknown"}</p>
              </SectionCard>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <SectionCard title="Technical Risks">
                <ul className="space-y-3 text-sm text-muted">
                  {prediction?.riskAnalysis?.technicalRisks?.map((risk, index) => (
                    <li key={`tech-${index}`}>{risk}</li>
                  ))}
                </ul>
              </SectionCard>
              <SectionCard title="Market Risks">
                <ul className="space-y-3 text-sm text-muted">
                  {prediction?.riskAnalysis?.marketRisks?.map((risk, index) => (
                    <li key={`market-${index}`}>{risk}</li>
                  ))}
                </ul>
              </SectionCard>
              <SectionCard title="Team Risks">
                <ul className="space-y-3 text-sm text-muted">
                  {prediction?.riskAnalysis?.teamRisks?.map((risk, index) => (
                    <li key={`team-${index}`}>{risk}</li>
                  ))}
                </ul>
              </SectionCard>
            </div>

            <SectionCard title="Recommendations">
              <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
                {prediction?.recommendations?.map((item, index) => (
                  <li key={`rec-${index}`}>{item}</li>
                ))}
              </ul>
            </SectionCard>

            <div className="stage-actions">
              <button type="button" className="button button-primary" onClick={continueToPitch} disabled={loading}>
                Generate Pitch Deck
              </button>
            </div>
          </section>
        );
        break;
      case 10:
        stageContent = (
          <section className="space-y-8">
            <div className="page-heading space-y-3">
              <span className="section-label">Pitch Deck</span>
              <h2>Review your generated presentation</h2>
              <p className="max-w-3xl text-muted">
                Navigate slides, review export-ready content, and prepare to share the deck.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
              <SectionCard title="Slide Navigator">
                <div className="space-y-3">
                  {pitchDeck?.slides?.map((slide, index) => (
                    <button
                      key={slide.title}
                      type="button"
                      className={`button button-outline w-full justify-start ${selectedSlideIndex === index ? "border-accent/50 bg-white/10" : ""}`}
                      onClick={() => setSelectedSlideIndex(index)}
                    >
                      <span className="mr-3 rounded-full bg-white/10 px-3 py-1 text-sm text-muted">{index + 1}</span>
                      <span>{slide.title}</span>
                    </button>
                  ))}
                </div>
              </SectionCard>

              <div className="space-y-6">
                <SectionCard title={pitchDeck?.slides?.[selectedSlideIndex]?.title || "Slide Preview"}>
                  <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
                    {pitchDeck?.slides?.[selectedSlideIndex]?.content?.map((line, index) => (
                      <li key={index}>{line}</li>
                    ))}
                  </ul>
                </SectionCard>

                <div className="grid gap-4 md:grid-cols-3">
                  <SectionCard title="Elevator Pitch">
                    <p>{pitchDeck?.elevatorPitch || "Elevator pitch will appear here."}</p>
                  </SectionCard>
                  <SectionCard title="One-Line Description">
                    <p>{pitchDeck?.oneLineDescription || "One-line description will appear here."}</p>
                  </SectionCard>
                  <SectionCard title="Executive Summary">
                    <p>{pitchDeck?.executiveSummary || "Executive summary will appear here."}</p>
                  </SectionCard>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button type="button" className="button button-primary" onClick={downloadPitchDeck}>
                    Export JSON
                  </button>
                  <button type="button" className="button button-outline" onClick={downloadPitchDeckPDF} disabled={!pitchDeck || loading}>
                    Export PDF
                  </button>
                  <button type="button" className="button button-outline" disabled>
                    Export PPT
                  </button>
                </div>
                {pdfExportError && (
                  <p className="mt-3 text-sm text-red-300">{pdfExportError}</p>
                )}
              </div>
            </div>
          </section>
        );
        break;
      default:
        return null;
    }

    return (
      <>
        {currentStageIndex > 0 && (
          <div className="mb-6 flex justify-start">
            <button type="button" className="button button-secondary" onClick={handleGoBack}>
              Back to previous stage
            </button>
          </div>
        )}
        {stageContent}
      </>
    );
  }

  return (
    <div className="space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6 rounded-[28px] border border-white/10 bg-[#0d0d0d]/95 p-8 shadow-glow">
          <div className="space-y-3">
            <span className="text-sm uppercase tracking-[0.3em] text-accent">InnovatorOS</span>
            <h1 className="text-4xl font-semibold text-white sm:text-5xl">AI-powered innovation operations for student founders.</h1>
            <p className="max-w-2xl text-lg leading-8 text-muted">
              Discover, validate, architect, and present breakthrough ideas through a unified workflow designed for premium execution.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-[20px] border border-white/10 bg-white/5 p-5 text-sm text-muted">
              <p className="font-semibold text-white">Instant discovery</p>
              Surface opportunity signals with one query.
            </div>
            <div className="rounded-[20px] border border-white/10 bg-white/5 p-5 text-sm text-muted">
              <p className="font-semibold text-white">Validated roadmap</p>
              Move from insight to execution with confidence.
            </div>
            <div className="rounded-[20px] border border-white/10 bg-white/5 p-5 text-sm text-muted">
              <p className="font-semibold text-white">Pitch-ready output</p>
              Generate story-driven pitch content in minutes.
            </div>
          </div>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-[#0d0d0d]/95 p-8 shadow-glow">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-accent">Workflow</p>
              <h2 className="mt-3 text-3xl font-semibold text-white">Current stage tracker</h2>
            </div>
            <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white">
              {currentStep.subtitle}
            </div>
          </div>
          <div className="mt-8 space-y-4">
            {FLOW_STEPS.map((step, index) => (
              <button
                key={step.key}
                type="button"
                disabled={index > currentStageIndex}
                onClick={() => index <= currentStageIndex && openCompletedStage(step.key)}
                className={`w-full text-left transition ${
                  index === currentStageIndex
                    ? "border-accent bg-[#152a10]"
                    : index < currentStageIndex
                    ? "border-white/10 bg-white/5 hover:border-accent"
                    : "border-white/5 bg-[#090909] cursor-not-allowed"
                } rounded-[20px] border px-5 py-4 ${index > currentStageIndex ? "opacity-70" : ""}`}
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/5 text-base font-semibold text-white">
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-base font-semibold text-white">{step.title}</p>
                    <p className="text-sm text-muted">{step.subtitle}</p>
                  </div>
                </div>
                <span className="text-sm text-muted">{index === currentStageIndex ? "Active" : index < currentStageIndex ? "Completed" : "Upcoming"}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <main className="space-y-6">
        <DashboardHeader
          title={`Now: ${currentStep.title}`}
          subtitle={currentStageText}
          meta="Current Stage"
        />
        <div>{renderStageContent()}</div>
        <div className="flex justify-end">
          <Link to="/" className="button button-outline">
            Back to Home
          </Link>
        </div>
      </main>
    </div>
  );
}
