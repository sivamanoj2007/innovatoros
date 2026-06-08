import "dotenv/config";
import express from "express";
import cors from "cors";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ChromaClient } from "chromadb";

const app = express();
app.use(cors());
app.use(express.json());

const port = parseInt(process.env.PORT || "4000", 10);
const geminiApiKey = process.env.GEMINI_API_KEY;
const geminiModel = process.env.GEMINI_MODEL || "gemini-1.5";
const embeddingModel = process.env.GEMINI_EMBEDDING_MODEL || "textembedding-gecko-001";

const chromaConfig = {
  host: process.env.CHROMA_HOST || "127.0.0.1",
  port: parseInt(process.env.CHROMA_PORT || "8000", 10),
  ssl: String(process.env.CHROMA_SSL || "false").toLowerCase() === "true",
  tenant: process.env.CHROMA_TENANT || "default",
  database: process.env.CHROMA_DATABASE || "default",
};
const chromaCollectionName = process.env.CHROMA_COLLECTION_NAME || "innovatoros_problem_discovery";
const chromaClient = new ChromaClient(chromaConfig);
let chromaCollection = null;
let chromaReady = false;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const datasetsDir = path.join(__dirname, "datasets");

async function loadDiscoveryDocs() {
  try {
    const files = await fs.readdir(datasetsDir);
    const docs = [];
    for (const file of files.filter((name) => name.endsWith(".json"))) {
      const raw = await fs.readFile(path.join(datasetsDir, file), "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        docs.push(...parsed.filter((item) => item?.id && item?.text && item?.metadata));
      }
    }
    return docs;
  } catch (error) {
    console.warn("Failed to load discovery datasets:", error?.message || error);
    return [];
  }
}

async function embedTexts(inputs) {
  if (!geminiApiKey || inputs.length === 0) {
    return [];
  }

  const response = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${geminiApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: embeddingModel,
      input: inputs,
    }),
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(`Embedding API error: ${JSON.stringify(result)}`);
  }

  return result.data?.map((item) => item.embedding) || [];
}

async function ensureChromaKnowledgeBase() {
  if (!geminiApiKey) {
    console.warn("Skipping Chroma initialization because GEMINI_API_KEY is not configured.");
    return;
  }

  const docs = await loadDiscoveryDocs();
  if (!docs.length) {
    console.warn("No discovery documents available for Chroma ingestion.");
    return;
  }

  try {
    chromaCollection = await chromaClient.getOrCreateCollection({ name: chromaCollectionName });
    const ids = docs.map((doc) => doc.id);
    const embeddings = await embedTexts(docs.map((doc) => doc.text));
    if (embeddings.length !== docs.length) {
      throw new Error("Mismatch between knowledge base documents and embeddings count.");
    }

    await chromaCollection.upsert({
      ids,
      embeddings,
      metadatas: docs.map((doc) => doc.metadata),
      documents: docs.map((doc) => doc.text),
    });

    chromaReady = true;
    console.log(`ChromaDB collection '${chromaCollectionName}' initialized on ${chromaConfig.host}:${chromaConfig.port}`);
  } catch (error) {
    console.warn("ChromaDB initialization failed:", error?.message || error);
    chromaReady = false;
    chromaCollection = null;
  }
}

async function retrieveRelevantDocs(query, nResults = 5) {
  if (!chromaReady || !chromaCollection || !geminiApiKey) {
    return [];
  }

  try {
    const embeddings = await embedTexts([query]);
    if (!embeddings.length) {
      return [];
    }

    const result = await chromaCollection.query({
      queryEmbeddings: [embeddings[0]],
      nResults,
      include: ["documents", "metadatas", "distances"],
    });

    return result.ids.map((id, index) => {
      const score = result.distances?.[index] ?? null;
      const similarity = typeof score === "number" ? `${Math.round((1 - Math.min(1, Math.max(0, score))) * 100)}%` : null;
      return {
        id,
        score,
        similarity,
        document: result.documents?.[index] ?? "",
        metadata: result.metadatas?.[index] ?? {},
      };
    });
  } catch (error) {
    console.warn("ChromaDB query failed:", error?.message || error);
    return [];
  }
}

function formatRetrievalContext(retrievedDocs) {
  if (!retrievedDocs || retrievedDocs.length === 0) {
    return "No relevant documents were retrieved from the knowledge base.";
  }

  return retrievedDocs
    .map((doc, index) => {
      const title = doc.metadata.title || doc.id;
      const domain = doc.metadata.domain || "Unknown domain";
      const source = doc.metadata.source || "Unknown source";
      const sourceType = doc.metadata.sourceType || doc.metadata.source_type || "Unknown type";
      return `Result ${index + 1}: ${title} (${domain}, ${sourceType})\nSource: ${source}\nProblem context: ${doc.document}`;
    })
    .join("\n\n");
}

const AGENT_SYSTEM_PROMPTS = {
  discover: "You are the Problem Discovery Agent. Generate high-impact problem statements from user interests, skills, and domain context. Return valid JSON only.",
  understand: "You are the Problem Intelligence Agent. Return structured intelligence for the selected problem in JSON only.",
  validate: "You are the Validation Agent. Return structured validation metrics in JSON only.",
  analyze: "You are the Solution Landscape Agent. Return structured solution comparison details in JSON only.",
  innovate: "You are the Innovation Agent. Return structured innovation opportunities in JSON only.",
  architect: "You are the Architecture Agent. Return structured architecture recommendations in JSON only.",
  plan: "You are the Roadmap Agent. Return structured roadmap information in JSON only.",
  build: "You are the Team Formation Agent. Return structured team roles and tasks in JSON only.",
  resources: "You are the Resource Recommendation Agent. Return structured resources in JSON only.",
  present: "You are the Pitch Deck Agent. Generate a complete hackathon-ready and investor-ready deck. Return valid JSON only.",
  predict: "You are the Project Success Predictor. Return structured success prediction metrics in JSON only.",
};

function normalizeDomain(query) {
  const hints = [
    { pattern: /health|medical|clinic|hospital/i, domain: "Healthcare" },
    { pattern: /agri|farm|crop|agriculture/i, domain: "Agriculture" },
    { pattern: /edu|school|college|student/i, domain: "Education" },
    { pattern: /transport|mobility|traffic|commute/i, domain: "Smart Mobility" },
    { pattern: /energy|power|solar|battery/i, domain: "Clean Energy" },
  ];

  const match = hints.find((hint) => hint.pattern.test(query));
  return match ? match.domain : "Technology";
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
  ];
}

function generateIntelligence(problem) {
  return {
    overview: `The ${problem.title} highlights a meaningful challenge in ${problem.domain.toLowerCase()} that is driven by fragmented workflows and limited access to contextual support. This problem shows potential for practical innovation in systems that bridge people, data, and process.`,
    stakeholders: [
      "Students and learners",
      "Faculty and academic staff",
      "Campus administrators and operations teams",
      "Community partners and service providers",
    ],
    currentChallenges: [
      `Users struggle with fragmented systems and a lack of centralized guidance in ${problem.domain.toLowerCase()}.`,
      "Existing tools are often rigid, siloed, or fail to surface actionable insights in real time.",
      "Stakeholders face inconsistent communication, poor visibility into progress, and unclear next steps.",
    ],
    impactAnalysis: `Improving this problem can deliver business, social, and operational value. It can reduce wasted time, improve user satisfaction, increase adoption, and support better decision-making across teams working in ${problem.domain.toLowerCase()}.`,
    existingSolutionLimitations: [
      "Current solutions do not adapt quickly enough to changing user needs or contextual signals.",
      "Many approaches focus on narrow features instead of holistic problem workflows.",
      "Solutions rarely combine stakeholder coordination, predictive guidance, and actionable follow-through in one experience.",
    ],
    innovationOpportunities: [
      "Build a unified intelligence layer that connects user needs with automated guidance.",
      "Introduce predictive insights to anticipate needs and reduce friction.",
      "Create collaboration tools that surface stakeholder actions and next steps transparently.",
    ],
    recommendedNextStep: `Use this intelligence report to validate the problem with real user demand, feasibility signals, and competitive gaps. Then move into the Validation Agent to calculate demand, feasibility, and recommendation metrics.`,
  };
}

function normalizeScore(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(10, Math.max(0, Number(value)));
}

function hasKeywords(text, keywords) {
  if (!text) return 0;
  const normalized = String(text).toLowerCase();
  return keywords.reduce((count, term) => count + (normalized.includes(term) ? 1 : 0), 0);
}

function countItems(value) {
  return Array.isArray(value) ? value.length : 0;
}

function deriveValidationReport(problem, intelligence = {}) {
  const stakeholders = countItems(intelligence.stakeholders);
  const currentChallenges = countItems(intelligence.currentChallenges || intelligence.challenges);
  const innovationOpportunities = countItems(intelligence.innovationOpportunities);
  const existingLimitations = countItems(intelligence.existingSolutionLimitations || intelligence.challenges);
  const impactText = `${intelligence.impactAnalysis || ""} ${intelligence.overview || ""} ${intelligence.summary || ""}`;

  const marketSignals = hasKeywords(impactText, ["trend", "growth", "market", "demand", "long-term", "industry", "relevant"]);
  const urgencySignals = hasKeywords(impactText, ["urgent", "critical", "priority", "high demand", "pain", "pressure"]);
  const dataSignals = hasKeywords(impactText, ["data", "analytics", "integration", "platform", "access", "available"]);
  const competitionSignals = hasKeywords(impactText, ["existing", "competitor", "startup", "solution", "research"]);

  const demandScore = normalizeScore(3 + stakeholders * 1.0 + urgencySignals * 1.4 + marketSignals * 0.9);
  const difficulty = String(problem?.difficulty || "").toLowerCase();
  const complexityBase = difficulty.includes("high") ? 3 : difficulty.includes("medium") ? 6 : 8;
  const feasibilityScore = normalizeScore(complexityBase + Math.min(2.5, dataSignals * 0.8) - Math.min(2, existingLimitations * 0.4));
  const competitionScore = normalizeScore(1 + competitionSignals * 1.2 + existingLimitations * 0.9 + Math.max(0, currentChallenges - 2) * 0.5);
  const marketRelevance = normalizeScore(4 + marketSignals * 1.2 + urgencySignals * 0.8 + (impactText.length > 120 ? 1 : 0));
  const innovationPotential = normalizeScore(3 + innovationOpportunities * 1.4 + existingLimitations * 0.6 + (stakeholders >= 3 ? 0.8 : 0));

  const roundedScores = {
    demandScore: Number(demandScore.toFixed(1)),
    feasibilityScore: Number(feasibilityScore.toFixed(1)),
    competitionScore: Number(competitionScore.toFixed(1)),
    marketRelevance: Number(marketRelevance.toFixed(1)),
    innovationPotential: Number(innovationPotential.toFixed(1)),
  };

  let recommendation = "Needs More Research";
  if (
    roundedScores.demandScore >= 8 &&
    roundedScores.feasibilityScore >= 6.5 &&
    roundedScores.marketRelevance >= 7 &&
    roundedScores.innovationPotential >= 7 &&
    roundedScores.competitionScore <= 8
  ) {
    recommendation = "Highly Recommended";
  } else if (
    roundedScores.demandScore >= 6 &&
    roundedScores.feasibilityScore >= 5 &&
    roundedScores.marketRelevance >= 6 &&
    roundedScores.innovationPotential >= 6
  ) {
    recommendation = "Recommended";
  } else if (roundedScores.demandScore >= 4 || roundedScores.innovationPotential >= 5) {
    recommendation = "Needs More Research";
  } else {
    recommendation = "Not Recommended";
  }

  const risks = [];
  if (roundedScores.competitionScore >= 8) {
    risks.push("Strong competition from existing products and research solutions.");
  }
  if (roundedScores.feasibilityScore < 5) {
    risks.push("Technical complexity or limited data availability may delay development.");
  }
  if (roundedScores.marketRelevance < 6) {
    risks.push("The idea may not align with current industry trends or long-term demand.");
  }
  if (roundedScores.demandScore < 5) {
    risks.push("User urgency and adoption signals are not yet strong enough.");
  }
  if (!risks.length) {
    risks.push("Monitor user demand and technical assumptions as the project progresses.");
  }

  const opportunities = [];
  if (roundedScores.demandScore >= 7) {
    opportunities.push("Strong stakeholder demand supports early adoption opportunities.");
  }
  if (roundedScores.innovationPotential >= 7) {
    opportunities.push("There is clear room for differentiation through new workflows and features.");
  }
  if (roundedScores.feasibilityScore >= 6) {
    opportunities.push("The technical path appears achievable with current tools and resources.");
  }
  if (roundedScores.competitionScore <= 6) {
    opportunities.push("Moderate competition enables a stronger positioning opportunity.");
  }
  if (!opportunities.length) {
    opportunities.push("Refine the problem statement to highlight the most defensible value proposition.");
  }

  return {
    ...roundedScores,
    recommendation,
    summary: `This validation report scores the problem across demand, feasibility, competition, market relevance, and innovation potential using the selected problem and intelligence signals as evidence.`,
    risks,
    opportunities,
  };
}

function generateValidation(problem, intelligenceReport) {
  return deriveValidationReport(problem, intelligenceReport);
}

function generateSolutionLandscape(problem, intelligence = {}, validation = {}) {
  return {
    solutions: [
      {
        id: "solution-1",
        name: `Smart ${problem.domain} Coordination Platform`,
        description: `A platform that connects stakeholders, workflows, and data sources to reduce friction in ${problem.domain.toLowerCase()} projects.`,
        technologyStack: "React, Node.js, PostgreSQL, AI orchestration",
        advantages: "Consolidates communication, analytics, and task management in a single workspace.",
        limitations: "May require stronger integration and onboarding support for legacy systems.",
      },
      {
        id: "solution-2",
        name: `Predictive ${problem.domain} Insights Engine`,
        description: `An engine that uses behavior and context signals to predict the next best action for users and teams.`,
        technologyStack: "Python, Flask, scikit-learn, REST APIs",
        advantages: "Surfaces proactive guidance and prioritizes high-impact actions.",
        limitations: "Relies on clean input data and may need time to train useful models.",
      },
      {
        id: "solution-3",
        name: `Collaborative ${problem.domain} Workflow Hub`,
        description: `A shared workspace for task coordination, transparency, and stakeholder alignment.`,
        technologyStack: "Next.js, GraphQL, MongoDB, WebSockets",
        advantages: "Improves collaboration and visibility across distributed teams.",
        limitations: "Can be complex to onboard without strong user guidance.",
      },
    ],
    comparison: [
      {
        aspect: "Technology Stack",
        optionA: "React, Node.js, PostgreSQL, AI",
        optionB: "Python, Flask, ML, REST APIs",
        optionC: "Next.js, GraphQL, MongoDB, WebSockets",
      },
      {
        aspect: "Primary Strength",
        optionA: "Integrated coordination and analytics",
        optionB: "Predictive recommendations",
        optionC: "Collaborative workflow alignment",
      },
      {
        aspect: "Primary Limitation",
        optionA: "Integration effort with legacy workflows",
        optionB: "Data dependency for useful predictions",
        optionC: "Onboarding and moderation requirements",
      },
    ],
    commonGaps: [
      "Existing solutions often fragment workflow and fail to connect stakeholder actions end to end.",
      "Most products underutilize predictive guidance and real-time decision support.",
      "Collaboration tools rarely surface next-step execution clearly for all users.",
    ],
    improvementOpportunities: [
      "Build a lightweight onboarding flow that helps users adopt the platform quickly.",
      "Apply predictive insights to reduce operational friction and guide decisions.",
      "Create a unified view that connects problem context, stakeholder actions, and progress indicators.",
    ],
  };
}

function generateSolutions(problem) {
  return [
    {
      id: "solution-1",
      name: "Adaptive Workflow Dashboard",
      technology: "React, Node.js, PostgreSQL",
      advantages: "Fast decision support for users and mentors.",
      limitations: "May need refinement for manual data inputs.",
    },
    {
      id: "solution-2",
      name: "Smart Notification Engine",
      technology: "Python, Flask, OpenAI APIs",
      advantages: "Delivers personalized guidance to students in real time.",
      limitations: "Initial onboarding requires careful UX design.",
    },
    {
      id: "solution-3",
      name: "Insight Collaboration Hub",
      technology: "Next.js, GraphQL, MongoDB",
      advantages: "Connects problem solvers with domain expertise automatically.",
      limitations: "May need a strong moderation layer for shared content.",
    },
  ];
}

function generateInnovationReport(problem, solution, intelligence = {}, validation = {}, landscape = {}) {
  const opportunities = intelligence.innovationOpportunities || [
    "Build a unified intelligence layer that connects user needs with automated guidance.",
    "Introduce predictive insights to anticipate needs and reduce friction.",
    "Create collaboration tools that surface stakeholder actions and next steps transparently.",
  ];

  const differentiation = `This approach differs from existing solutions by combining the problem's intelligence signals with validation-backed opportunity gaps. It focuses on a holistic workflow experience rather than isolated feature sets, and prioritizes user guidance, real-time collaboration, and adaptive recommendations.`;

  const novelFeatures = [
    "Adaptive action prompts that surface the next best step based on user context.",
    "Multi-stakeholder alignment dashboards that keep teams synchronized across progress and decisions.",
    "Predictive gap alerts that highlight where existing solutions are missing critical workflow handoffs.",
  ];

  return {
    innovationOpportunities: opportunities.map((text, index) => ({
      id: `innovation-${index + 1}`,
      title: text,
      description: `Opportunity ${index + 1}: ${text}`,
    })),
    differentiationAnalysis: differentiation,
    novelFeatures,
    innovationScore: Number(Math.min(10, 5 + (validation?.innovationPotential || 5) * 0.5).toFixed(1)),
    innovationRoadmap: [
      { phase: "Phase 1", focus: "Define the strongest innovation path and build a minimum viable feature set." },
      { phase: "Phase 2", focus: "Prototype core differentiation features and validate with target users." },
      { phase: "Phase 3", focus: "Refine the product experience, integrate feedback, and prepare the architecture for scaling." },
    ],
    recommendedInnovationPath: landscape.improvementOpportunities?.[0] || "Prioritize a unified workflow experience that bridges data, stakeholder collaboration, and predictive guidance.",
  };
}

function generateInnovations(problem, solution) {
  return {
    frontend: "React, Tailwind CSS, Chakra UI",
    backend: "Node.js, Express, REST + GraphQL",
    database: "PostgreSQL with Redis cache",
    aiComponents: "Embedding service, prompt orchestration, inference workflows",
    apis: "Gemini, campus data connectors, authentication",
    deployment: "Docker, Vercel/Render, CI/CD pipeline",
    complexity: "Medium - modular and easy to iterate.",
  };
}

function generateRoadmap(problem, validation, landscape, innovation, architecture) {
  const projectName = problem?.title || "Selected project";
  const innovationFocus = innovation?.recommendedInnovationPath || innovation?.innovationOpportunities?.[0]?.title || "the selected innovation path";

  return {
    projectPhases: [
      { phase: "Phase 1", title: "Research & Setup", description: `Establish the product vision, confirm the selected innovation path, and prepare the architecture foundation for ${projectName}.` },
      { phase: "Phase 2", title: "Core Development", description: "Build the frontend workflow, backend APIs, and core data models to support the innovation plan." },
      { phase: "Phase 3", title: "AI Integration", description: "Implement the AI layer, RAG retrieval, and prompt orchestration that deliver the innovation experience." },
      { phase: "Phase 4", title: "Testing & Validation", description: "Validate system behavior, user flows, and AI outputs against the problem and validation reports." },
      { phase: "Phase 5", title: "Deployment", description: "Deploy the MVP, configure observability, and prepare for user feedback and iteration." },
    ],
    weeklyRoadmap: [
      { week: "Week 1", objectives: ["Validate the selected innovation path and architecture assumptions", "Set up project repos, dependencies, and auth"], deliverables: ["Project plan", "Auth and baseline frontend/backend setup"], expectedOutcomes: ["Clear scope", "Working scaffold"] },
      { week: "Week 2", objectives: ["Build the core workflow screens and backend stage APIs", "Model project and report entities in the database"], deliverables: ["Frontend stage flow", "Backend orchestration endpoints"], expectedOutcomes: ["End-to-end workflow prototype", "Persisted stage data"] },
      { week: "Week 3", objectives: ["Integrate the AI layer with Gemini and ChromaDB", "Implement semantic retrieval and architecture generation flows"], deliverables: ["RAG-enabled AI calls", "Architecture report generation"], expectedOutcomes: ["Intelligent roadmap support", "Innovative feature validation"] },
      { week: "Week 4", objectives: ["Build the detailed roadmap and milestone dashboard", "Test the innovation-driven architecture outputs"], deliverables: ["Roadmap agent output", "QA reports and user review"], expectedOutcomes: ["Actionable execution plan", "Validated roadmap relevancy"] },
      { week: "Week 5", objectives: ["Polish the UI/UX, analytics, and external integrations", "Prepare deployment scripts and monitoring"], deliverables: ["Production-ready frontend/backend", "Telemetry and notifications"], expectedOutcomes: ["Stable MVP", "Observability in place"] },
      { week: "Week 6", objectives: ["Deploy the product and gather early user feedback", "Plan follow-up sprints based on risk and performance metrics"], deliverables: ["Deployed application", "Feedback backlog"], expectedOutcomes: ["Live MVP", "Prioritized next steps" ] },
    ],
    milestones: [
      { id: "milestone-1", name: "Problem Validation Complete", description: "Validation report confirms demand, feasibility, and product positioning." },
      { id: "milestone-2", name: "MVP Complete", description: "Core workflow and architecture are implemented and functioning." },
      { id: "milestone-3", name: "AI Integration Complete", description: "The Innovation Agent and architecture outputs drive real system behavior." },
      { id: "milestone-4", name: "Deployment Ready", description: "The application is production-ready with monitoring, auth, and release tooling." },
    ],
    riskAreas: [
      { type: "Technical Risks", description: "AI accuracy, retrieval quality, and integration complexity may delay the roadmap." },
      { type: "Resource Risks", description: "Limited team bandwidth or lack of expertise in AI orchestration could slow progress." },
      { type: "Timeline Risks", description: "Scope creep or incomplete architecture details can push delivery beyond the 6-week plan." },
    ],
    successMetrics: [
      { metric: "Response Time", target: "< 300ms for core API endpoints" },
      { metric: "User Adoption", target: "70% of early testers complete the workflow." },
      { metric: "Accuracy", target: "80% relevance for architecture recommendations and innovation suggestions." },
      { metric: "Retrieval Quality", target: "High-quality RAG context for at least 90% of problem queries." },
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

function generateTeamPlan(problem, innovation, architecture, roadmap, teamSize = "N/A", teamMembers = [], existingSkills = []) {
  const projectName = problem?.title || "Selected project";
  const innovationFocus = innovation?.recommendedInnovationPath || innovation?.innovationOpportunities?.[0]?.title || "selected innovation path";
  const currentSkills = existingSkills.length ? existingSkills : ["React", "Node.js", "Express"];
  const requiredSkills = ["RAG development", "Prompt engineering", "AI orchestration", "Vector databases", "LLM evaluation"];
  const missingSkills = requiredSkills.filter((skill) => !currentSkills.includes(skill));

  const weeklyAssignments = roadmap.weeklyRoadmap?.map((week) => ({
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
    deliverables: roadmap.milestones?.map((milestone) => ({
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
    teamSummary: `A ${teamSize || "small"} execution team with strong coverage in frontend, backend, AI, design, and QA. Focus on aligning roadmap milestones with AI-driven deliverables and risk mitigation.`,
  };
}

function generateResources(payload) {
  const problem = payload?.selectedProblem || payload?.problem || {};
  const architecture = payload?.architectureReport || payload?.architecture || {};
  const roadmap = payload?.roadmapReport || payload?.roadmap || {};
  const teamPlan = payload?.teamPlan || {};
  const skillGap = payload?.skillGapAnalysis || teamPlan?.skillGapAnalysis || { required: [], current: [], missing: [] };
  const projectName = problem.title || "this project";
  const domain = problem.domain || "the selected domain";
  const missingSkills = Array.isArray(skillGap.missing) && skillGap.missing.length ? skillGap.missing : skillGap.required || [];

  const roleList = teamPlan.teamStructure?.map((item) => item.role) || ["Frontend Developer", "Backend Developer", "AI Engineer", "Project Lead"];
  const provider = architecture.aiLayer?.llmProvider || "Gemini";
  const vectorDb = architecture.aiLayer?.vectorDatabase || "ChromaDB";
  const frontendTech = architecture.techStack?.frontend || "React";
  const backendTech = architecture.techStack?.backend || "Node.js";

  const technologyResources = [
    {
      title: "React Official Documentation",
      type: "Documentation",
      source: "React",
      url: "https://react.dev/",
    },
    {
      title: "Node.js Runtime Guide",
      type: "Documentation",
      source: "Node.js",
      url: "https://nodejs.org/en/docs/",
    },
    {
      title: "Express.js API Reference",
      type: "Documentation",
      source: "Express",
      url: "https://expressjs.com/",
    },
    {
      title: `${vectorDb} Integration Guide`,
      type: "Guide",
      source: vectorDb,
      url: "https://www.trychroma.com/docs/",
    },
    {
      title: `${provider} API Developer Guide`,
      type: "Official Guide",
      source: provider,
      url: "https://developers.generativeai.google/",
    },
    {
      title: "RAG Development Best Practices",
      type: "Article",
      source: "AI Engineering",
      url: "https://www.assemblyai.com/blog/rag-retrieval-augmented-generation-guide/",
    },
  ];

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
          title: `${skill} Beginner Tutorial`,
          type: "Tutorial",
          source: "Video",
          url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skill + " tutorial")}`,
        },
        {
          title: `${skill} Project Implementation Guide`,
          type: "Guide",
          source: "Search",
          url: `https://www.google.com/search?q=${encodeURIComponent(skill + " integration guide")}`,
        },
      ],
    })),
    technologyResources,
    roleBasedResources: roleList.map((role) => ({
      role,
      learningMaterials: [
        {
          title: `${role} Foundations for ${projectName}`,
          type: "Learning Material",
          source: "Project Playbook",
          url: `https://www.google.com/search?q=${encodeURIComponent(role + " learning materials")}`,
        },
      ],
      referenceDocumentation: [
        {
          title: `${role} Reference Best Practices`,
          type: "Reference",
          source: "Docs",
          url: `https://www.google.com/search?q=${encodeURIComponent(role + " best practices")}`,
        },
      ],
      bestPractices: [
        `Focus on ${role === "AI Engineer" ? provider : role === "Frontend Developer" ? frontendTech : role === "Backend Developer" ? backendTech : "project delivery"} integration and iterative validation.`,
      ],
    })),
    githubRecommendations: [
      {
        name: "React",
        description: "Official React repository and examples for modern frontend architecture.",
        url: "https://github.com/facebook/react",
      },
      {
        name: "Express",
        description: "Express.js repository with middleware patterns and API examples.",
        url: "https://github.com/expressjs/express",
      },
      {
        name: vectorDb,
        description: `${vectorDb} open source examples for vector search and retrieval pipelines.`,
        url: "https://github.com/chroma-core/chroma",
      },
      {
        name: "LangGraph",
        description: "Graph orchestration and pipeline templates for AI workflows.",
        url: "https://github.com/langgraph/langgraph",
      },
      {
        name: "RAG Starter",
        description: "Starter template for retrieval-augmented generation architecture.",
        url: "https://github.com/microsoft/bobai",
      },
    ],
    implementationResources: [
      {
        title: "Architecture Reference Patterns",
        description: `Architecture references tailored to the ${domain} problem and the selected AI workflow.`,
        url: "https://www.cleveroad.com/blog/software-architecture-patterns",
      },
      {
        title: "API Design and Documentation Guide",
        description: "Best practices for designing the /api/flow endpoints and backend services.",
        url: "https://swagger.io/resources/articles/adopting-openapi/",
      },
      {
        title: "Deployment Guide for Node.js and React",
        description: "Deployment resources for hosting the InnovatorOS stack in production.",
        url: "https://vercel.com/docs",
      },
    ],
    executionResources: [
      {
        title: "Sprint Planning Templates",
        description: "Templates to accelerate sprint planning and team coordination.",
        url: "https://www.atlassian.com/agile/scrum/sprint-planning",
      },
      {
        title: "Team Collaboration Tools",
        description: "Recommended tools for task management, communication, and collaboration.",
        url: "https://www.atlassian.com/software/jira",
      },
      {
        title: "Hackathon Execution Checklist",
        description: "A practical checklist to keep the team aligned through the project timeline.",
        url: "https://blog.hackathon.com/hackathon-checklist/",
      },
    ],
  };
}

function buildAgentPrompt(stage, payload) {
  switch (stage) {
    case "discover":
      return `Input:\n- query: ${payload.query}\n- retrievalContext: ${payload.retrievalContext || "No retrieval context available."}\n\nUse the retrieved documents to ground your problem discovery results. If the retrieval context contains relevant problem signals, prioritize those details and avoid inventing unsupported claims.\n\nReturn valid JSON with keys: problems, sources, summary. Each problem should include title, description, domain, impactScore, difficulty, requiredSkills.`;
    case "understand":
      return `Input:\n- title: ${payload.problem?.title}\n- domain: ${payload.problem?.domain}\n- description: ${payload.problem?.description}\n- retrievalContext: ${payload.retrievalContext || "No retrieval context available."}\n\nUse the retrieved knowledge and the selected problem metadata to generate a structured intelligence report. Return valid JSON only with a single key: intelligence. intelligence must include:\n  overview, stakeholders, currentChallenges, impactAnalysis, existingSolutionLimitations, innovationOpportunities, recommendedNextStep.`;
    case "validate":
      return `Input:\n- title: ${payload.problem?.title}\n- domain: ${payload.problem?.domain}\n- description: ${payload.problem?.description}\n- intelligenceReport: ${JSON.stringify(payload.intelligenceReport || payload.intelligence || {}, null, 2)}\n\nAnalyze the selected problem and intelligence report to generate validation scores and a professional recommendation. Return valid JSON only with keys: demandScore, feasibilityScore, competitionScore, marketRelevance, innovationPotential, recommendation, summary, risks, opportunities.`;
    case "analyze":
      return `Input:\n- title: ${payload.problem?.title}\n- domain: ${payload.problem?.domain}\n- description: ${payload.problem?.description}\n- intelligenceReport: ${JSON.stringify(payload.intelligenceReport || payload.intelligence || {}, null, 2)}\n- validationReport: ${JSON.stringify(payload.validationReport || payload.validation || {}, null, 2)}\n\nGenerate a structured solution landscape report for the selected problem. Return valid JSON only with keys: solutions, comparison, commonGaps, improvementOpportunities. Each solution should include name, description, technologyStack, advantages, limitations.`;
    case "innovate":
      return `Input:\n- title: ${payload.problem?.title}\n- domain: ${payload.problem?.domain}\n- description: ${payload.problem?.description}\n- intelligenceReport: ${JSON.stringify(payload.intelligenceReport || payload.intelligence || {}, null, 2)}\n- validationReport: ${JSON.stringify(payload.validationReport || payload.validation || {}, null, 2)}\n- solutionLandscapeReport: ${JSON.stringify(payload.solutionLandscapeReport || payload.landscape || payload.solutionLandscape || {}, null, 2)}\n- selectedSolution: ${payload.solution?.name}\n\nUse the provided problem, intelligence, validation, and solution landscape information to generate an innovation report. Return valid JSON only with keys: innovationOpportunities, differentiationAnalysis, novelFeatures, innovationScore, innovationRoadmap, recommendedInnovationPath.`;
    case "architect":
      return `Input:\n- selectedProblem: ${payload.problem?.title}\n- intelligenceReport: ${JSON.stringify(payload.intelligenceReport || payload.intelligence || {}, null, 2)}\n- validationReport: ${JSON.stringify(payload.validationReport || payload.validation || {}, null, 2)}\n- solutionLandscapeReport: ${JSON.stringify(payload.solutionLandscapeReport || payload.landscape || payload.solutionLandscape || {}, null, 2)}\n- innovationReport: ${JSON.stringify(payload.innovationReport || {}, null, 2)}\n- recommendedInnovationPath: ${payload.recommendedInnovationPath || payload.innovationReport?.recommendedInnovationPath || "N/A"}\n- selectedInnovation: ${payload.innovation?.title || payload.innovation?.name || payload.innovation}\n\nGenerate a senior architect-level technical blueprint tailored to the selected innovation path. Return valid JSON only with keys: systemOverview, architectureDiagram, frontendArchitecture, backendArchitecture, databaseDesign, aiLayer, integrations, techStack, complexityAssessment, timeline, implementationStrategy.`;
    case "plan":
      return `Input:\n- selectedProblem: ${payload.problem?.title}\n- validationReport: ${JSON.stringify(payload.validationReport || payload.validation || {}, null, 2)}\n- solutionLandscapeReport: ${JSON.stringify(payload.solutionLandscapeReport || payload.landscape || payload.solutionLandscape || {}, null, 2)}\n- innovationReport: ${JSON.stringify(payload.innovationReport || {}, null, 2)}\n- architectureReport: ${JSON.stringify(payload.architecture || {}, null, 2)}\n\nGenerate a detailed execution roadmap tailored to the selected innovation path and architecture blueprint. Return valid JSON only with keys: projectPhases, weeklyRoadmap, milestones, riskAreas, successMetrics, executionStrategy.`;
    case "team":
    case "build":
      return `Input:\n- selectedProblem: ${payload.selectedProblem?.title || payload.problem?.title}\n- innovationReport: ${JSON.stringify(payload.innovationReport || payload.innovation || {}, null, 2)}\n- architectureReport: ${JSON.stringify(payload.architectureReport || payload.architecture || {}, null, 2)}\n- roadmapReport: ${JSON.stringify(payload.roadmapReport || payload.roadmap || {}, null, 2)}\n- teamSize: ${payload.teamSize || "unspecified"}\n- teamMembers: ${JSON.stringify(payload.teamMembers || [], null, 2)}\n- existingSkills: ${JSON.stringify(payload.existingSkills || [], null, 2)}\n\nUse the architecture report and roadmap report to generate a practical, hackathon-ready team plan. Include the recommended team structure, role responsibilities, weekly assignments, milestone deliverables mapping, skill gap analysis, mentor recommendations, readiness scores, and risk assessment. Return valid JSON only with keys: teamStructure, roleResponsibilities, weeklyAssignments, deliverables, skillGapAnalysis, mentorRecommendations, teamReadiness, riskAssessment.`;
    case "resources":
      return `Input:\n- selectedProblem: ${payload.selectedProblem?.title || payload.problem?.title}\n- architectureReport: ${JSON.stringify(payload.architectureReport || payload.architecture || {}, null, 2)}\n- roadmapReport: ${JSON.stringify(payload.roadmapReport || payload.roadmap || {}, null, 2)}\n- teamPlan: ${JSON.stringify(payload.teamPlan || payload.teamPlan || {}, null, 2)}\n- skillGapAnalysis: ${JSON.stringify(payload.skillGapAnalysis || payload.teamPlan?.skillGapAnalysis || {}, null, 2)}\n\nRecommend learning resources, technology guides, GitHub examples, implementation references, and execution toolkits tailored to the project, team plan, and skill gaps. Return valid JSON only with keys: learningResources, technologyResources, roleBasedResources, githubRecommendations, implementationResources, executionResources.`;
    case "present":
      return `Input:\n- selectedProblem: ${payload.problem?.title}\n- intelligenceReport: ${JSON.stringify(payload.intelligenceReport || payload.intelligence || {}, null, 2)}\n- validationReport: ${JSON.stringify(payload.validation || payload.validationReport || {}, null, 2)}\n- solutionLandscapeReport: ${JSON.stringify(payload.solutionLandscapeReport || payload.solutionLandscape || payload.landscape || {}, null, 2)}\n- innovationReport: ${JSON.stringify(payload.innovation || payload.innovationReport || {}, null, 2)}\n- architectureReport: ${JSON.stringify(payload.architecture || payload.architectureReport || {}, null, 2)}\n- roadmapReport: ${JSON.stringify(payload.roadmap || payload.roadmapReport || {}, null, 2)}\n- teamPlan: ${JSON.stringify(payload.teamPlan || {}, null, 2)}\n- resources: ${JSON.stringify(payload.resources || {}, null, 2)}\n- successPrediction: ${JSON.stringify(payload.prediction || payload.successPrediction || {}, null, 2)}\n\nGenerate a complete 10-slide pitch deck that is personalized to the selected project, innovation path, architecture, roadmap, team plan, resource recommendations, and success prediction. Return valid JSON only with a top-level key: slides. Each slide should include title and content array. Also include elevatorPitch, oneLineDescription, and executiveSummary keys for export-ready delivery.\n\nSlides should cover: Problem Statement, Current Challenges, Solution Overview, Innovation & Differentiation, Architecture, Roadmap, Team Plan, Resources & Execution Support, Success Prediction, Impact & Future Scope.`;
    case "predict":
      return `Input:\n- selectedProblem: ${payload.problem?.title}\n- validationReport: ${JSON.stringify(payload.validation || payload.validationReport || {}, null, 2)}\n- solutionLandscapeReport: ${JSON.stringify(payload.solutionLandscapeReport || payload.solutionLandscape || payload.landscape || {}, null, 2)}\n- innovationReport: ${JSON.stringify(payload.innovationReport || payload.innovation || {}, null, 2)}\n- architectureReport: ${JSON.stringify(payload.architectureReport || payload.architecture || {}, null, 2)}\n- roadmapReport: ${JSON.stringify(payload.roadmapReport || payload.roadmap || {}, null, 2)}\n- teamPlan: ${JSON.stringify(payload.teamPlan || {}, null, 2)}\n- resources: ${JSON.stringify(payload.resources || {}, null, 2)}\n\nEvaluate the full workflow context and derive a success prediction that is based on actual project data, not random values. Return valid JSON only with keys: innovationScore, feasibilityScore, marketRelevanceScore, executionReadinessScore, hackathonSuccess, startupPotential, riskAnalysis, successProbability, recommendations.\n\n- innovationScore: 0-10 based on uniqueness, differentiation, and novel features.\n- feasibilityScore: 0-10 based on technical complexity, team capability, and resource availability.\n- marketRelevanceScore: 0-10 based on demand, impact, and industry fit.\n- executionReadinessScore: 0-10 based on team readiness, architecture completeness, and roadmap quality.\n- hackathonSuccess.level and startupPotential.level must be one of Very High, High, Medium, Low.\n- riskAnalysis must include technicalRisks, marketRisks, teamRisks arrays.\n- recommendations must include concise, prioritized next steps.`;
    default:
      return `Return valid JSON object only.`;
  }
}

function parseJsonContent(text) {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const found = trimmed.match(/\{[\s\S]*\}/);
    if (found) {
      try {
        return JSON.parse(found[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function callGemini(stage, payload) {
  if (!geminiApiKey) {
    return null;
  }

  const systemPrompt = AGENT_SYSTEM_PROMPTS[stage] || "You are a structured response generator. Return only valid JSON.";
  const userPrompt = buildAgentPrompt(stage, payload);

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${geminiApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: geminiModel,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 1200,
    }),
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(`Gemini API error: ${JSON.stringify(result)}`);
  }

  const content = result.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("No Gemini response content.");
  }

  const parsed = parseJsonContent(content);
  if (!parsed) {
    throw new Error("Could not parse Gemini response as JSON.");
  }

  return parsed;
}

async function getStageResponse(stage, payload) {
  let retrievedDocs = [];
  if (stage === "discover" || stage === "understand") {
    const query =
      stage === "discover"
        ? payload.query || ""
        : payload.problem?.title || payload.problem?.description || "";
    retrievedDocs = await retrieveRelevantDocs(query);
    const retrievalContext = formatRetrievalContext(retrievedDocs);
    payload.retrievalContext = retrievalContext;
    payload.retrievedDocs = retrievedDocs;
  }

  const geminiResponse = await callGemini(stage, payload).catch((error) => {
    console.warn(`Gemini fallback for stage ${stage}:`, error?.message || error);
    return null;
  });

  if (geminiResponse) {
    if (stage === "discover" && retrievedDocs.length) {
      geminiResponse.sources = retrievedDocs.map((doc, index) => ({
        id: `rag-source-${index + 1}`,
        name: doc.metadata.title || `Retrieved document ${index + 1}`,
        description: doc.document,
        type: doc.metadata.sourceType || doc.metadata.source_type || "Retrieved Context",
        domain: doc.metadata.domain || "Unknown domain",
        similarity: doc.similarity,
      }));
    }
    return geminiResponse;
  }

  if (stage === "discover" && payload.retrievedDocs?.length) {
    return {
      problems: generateProblems(payload.query),
      sources: payload.retrievedDocs.map((doc, index) => ({
        id: `rag-source-${index + 1}`,
        name: doc.metadata.title || `Retrieved document ${index + 1}`,
        description: doc.document,
        type: doc.metadata.sourceType || doc.metadata.source_type || "Retrieved Context",
        domain: doc.metadata.domain || "Unknown domain",
        similarity: doc.similarity,
      })),
      summary: `Fallback discovery enriched by ${payload.retrievedDocs.length} retrieved knowledge-base documents from the RAG pipeline.`,
    };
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
      return { validation: generateValidation(payload.problem, payload.intelligenceReport || payload.intelligence) };
    case "analyze":
      return generateSolutionLandscape(payload.problem, payload.intelligenceReport || payload.intelligence, payload.validationReport || payload.validation);
    case "innovate":
      return { innovationReport: generateInnovationReport(
        payload.problem,
        payload.solution,
        payload.intelligenceReport || payload.intelligence,
        payload.validationReport || payload.validation,
        payload.solutionLandscapeReport || payload.landscape || payload.solutionLandscape
      ) };
    case "architect":
      return {
        architecture: generateArchitecture(
          payload.innovation,
          payload.problem,
          payload.intelligenceReport || payload.intelligence,
          payload.validationReport || payload.validation,
          payload.solutionLandscapeReport || payload.landscape || payload.solutionLandscape,
          payload.innovationReport
        ),
      };
    case "plan":
      return {
        roadmap: generateRoadmap(
          payload.problem,
          payload.validationReport || payload.validation,
          payload.solutionLandscapeReport || payload.landscape || payload.solutionLandscape,
          payload.innovationReport,
          payload.architecture
        ),
      };
    case "team":
    case "build":
      return {
        ...generateTeamPlan(
          payload.selectedProblem || payload.problem,
          payload.innovationReport || payload.innovation,
          payload.architectureReport || payload.architecture,
          payload.roadmapReport || payload.roadmap,
          payload.teamSize,
          payload.teamMembers,
          payload.existingSkills
        ),
      };
    case "resources":
      return { resources: generateResources(payload) };
    case "predict":
      return {
        prediction: generatePrediction(payload),
      };
    case "present":
      return {
        pitchDeck: generatePitchDeck(payload),
      };
    default:
      return {};
  }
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

  const slideContent = [
    {
      title: "Problem Statement",
      content: [
        problem.description || `A focused project targeting ${problem.domain || "a key domain"} challenges.`,
        intelligence.impactAnalysis || `This problem matters because it affects users, operations, and growth in ${problem.domain || "the target domain"}.`,
        `Why it matters: ${problem.title || "The selected challenge"} addresses a high-impact gap in current workflows and user experiences.`,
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
        innovation.recommendedInnovationPath || innovation.title || `A differentiated solution for ${problem.title || problem.domain || "the selected problem"}.`,
        innovation.summary || `The generated solution uses AI-driven workflows to connect users with intelligent guidance and execution support.`,
        `Key benefits include improved speed, clarity, and execution confidence for hackathon teams and early startups.`,
      ].filter(Boolean),
    },
    {
      title: "Innovation & Differentiation",
      content: [
        ...(Array.isArray(innovation.innovationOpportunities) ? innovation.innovationOpportunities : [innovation.innovationOpportunities]).filter(Boolean),
        innovation.differentiationAnalysis || `The project stands out by combining personalized AI decision support with a clear execution path.`,
        ...(Array.isArray(innovation.novelFeatures) ? innovation.novelFeatures : [innovation.novelFeatures]).filter(Boolean),
      ].slice(0, 6),
    },
    {
      title: "Architecture",
      content: [
        architecture.systemOverview || `A modular architecture designed to scale the core solution with frontend, backend, and AI layers.`,
        architecture.aiLayer ? `AI components include ${JSON.stringify(architecture.aiLayer)}` : "AI components are integrated to support decision automation and content generation.",
        architecture.techStack ? `Technology stack: ${JSON.stringify(architecture.techStack)}` : "Built on modern web and AI technologies for rapid delivery.",
      ].filter(Boolean),
    },
    {
      title: "Roadmap",
      content: [
        roadmap.projectPhases ? `Project phases: ${Array.isArray(roadmap.projectPhases) ? roadmap.projectPhases.join(" • ") : roadmap.projectPhases}` : "A phased roadmap structures the work into clear milestones.",
        roadmap.milestones ? `Milestones: ${Array.isArray(roadmap.milestones) ? roadmap.milestones.join(" • ") : roadmap.milestones}` : "Milestones are aligned to sprint outcomes and demo readiness.",
        roadmap.executionStrategy || "The execution strategy focuses on fast prototyping, frequent validation, and risk mitigation.",
      ].filter(Boolean),
    },
    {
      title: "Team Plan",
      content: [
        teamPlan.teamStructure ? `Team structure: ${teamPlan.teamStructure.map((role) => role.role || role).join(" • ")}` : "A balanced team structure covers frontend, backend, AI, and delivery roles.",
        teamPlan.roleResponsibilities ? `Responsibilities: ${JSON.stringify(teamPlan.roleResponsibilities)}` : "Roles are defined around project milestones and delivery ownership.",
        teamPlan.teamReadiness ? `Readiness: ${JSON.stringify(teamPlan.teamReadiness)}` : "The team plan includes readiness checks and support mechanisms.",
      ].filter(Boolean),
    },
    {
      title: "Resources & Execution Support",
      content: [
        resources.learningResources ? `Learning resources including ${resources.learningResources.length} skills targets.` : "Recommended learning and technology resources support team readiness.",
        resources.technologyResources ? `Technology resources available: ${resources.technologyResources.length}.` : "Execution support includes architecture references and implementation guides.",
        resources.implementationResources ? `Implementation resources: ${resources.implementationResources.length}.` : "Resource recommendations are tailored to the project and team needs.",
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
        intelligence.impactAnalysis || `Expected impact: improved outcomes, reduced friction, and better decision-making for users.`,
        innovation.futureScope || `Future expansion includes broader domain coverage and deeper integration with workflows.`,
        `Long-term vision: build a scalable platform that empowers teams to make data-informed decisions quickly.`,
      ].filter(Boolean),
    },
  ];

  return {
    title: `${problem.title || "Project"} — InnovatorOS Pitch Deck`,
    elevatorPitch: `A polished pitch deck for ${problem.title || "the selected project"}, focusing on problem validation, innovation, execution, and success potential.`,
    oneLineDescription: `${problem.title || "The project"} uses AI-driven workflows to solve a validated problem with rapid hackathon execution and strong startup potential.`,
    executiveSummary: `This deck presents a validated problem, differentiated solution, scalable architecture, execution roadmap, team plan, resources, and success prediction for a strong hackathon and startup narrative.`,
    exportHints: {
      pdfReady: true,
      pptReady: true,
      slides: slideContent.length,
    },
    slides: slideContent,
  };
}

function generatePrediction(payload) {
  const problem = payload.problem || payload.selectedProblem || {};
  const validation = payload.validation || payload.validationReport || {};
  const solutionLandscape = payload.solutionLandscapeReport || payload.solutionLandscape || payload.landscape || {};
  const innovation = payload.innovation || payload.innovationReport || {};
  const architecture = payload.architecture || payload.architectureReport || {};
  const roadmap = payload.roadmap || payload.roadmapReport || {};
  const teamPlan = payload.teamPlan || {};
  const resources = payload.resources || {};

  const innovationDetail = [
    innovation.differentiationAnalysis,
    ...(Array.isArray(innovation.novelFeatures) ? innovation.novelFeatures : []),
    innovation.innovationOpportunities,
    innovation.summary,
  ]
    .filter(Boolean)
    .join(" ");

  const marketDetail = [
    validation.marketRelevance,
    validation.demandScore,
    validation.impactAnalysis,
    solutionLandscape.commonGaps,
    solutionLandscape.improvementOpportunities,
  ]
    .filter(Boolean)
    .join(" ");

  const executionDetail = [
    architecture.complexityAssessment,
    architecture.timeline,
    roadmap.projectPhases,
    roadmap.milestones,
    teamPlan.teamReadiness,
  ]
    .filter(Boolean)
    .join(" ");

  const hasCompetitiveRisk = hasKeywords(marketDetail, ["competitor", "competition", "crowded", "saturated"]);
  const hasTechnicalRisk = hasKeywords(executionDetail, ["complex", "uncertain", "integration", "dependency", "scalability"]);
  const hasTeamRisk = hasKeywords(teamPlan.teamSummary || teamPlan.riskAssessment?.teamRisks?.join(" ") || "", ["single", "limited", "missing", "overloaded", "skill gap", "experience"]);

  const noveltyScore = normalizeScore(4 + Math.min(4, countItems(innovation.novelFeatures)) * 0.8 + hasKeywords(innovationDetail, ["unique", "novel", "differentiated", "distinct"]));
  const differentiationScore = normalizeScore(4 + hasKeywords(innovationDetail, ["unique", "novel", "differentiated", "distinct"]) * 1.5 + Math.min(3, countItems(innovation.novelFeatures)) * 0.7);
  const innovationScore = normalizeScore((noveltyScore + differentiationScore + (typeof innovation.innovationScore === "number" ? innovation.innovationScore : 6)) / 3);

  const architectureScore = normalizeScore(
    5 + (architecture.systemOverview ? 1.5 : 0) + (architecture.techStack ? 1.2 : 0) + (architecture.integrations ? 0.8 : 0)
  );
  const roadmapScore = normalizeScore(
    4 + (Array.isArray(roadmap.projectPhases) ? Math.min(4, roadmap.projectPhases.length * 0.9) : 0) + (roadmap.milestones ? 1 : 0)
  );
  const teamReadiness = normalizeScore(
    (typeof teamPlan.teamReadiness === "number" ? teamPlan.teamReadiness : teamPlan.teamReadinessScore || 6) + (teamPlan.teamStructure?.length ? 0.5 : 0)
  );

  const feasibilityScore = normalizeScore(
    ((typeof validation.feasibilityScore === "number" ? validation.feasibilityScore : 5) * 0.65) + (teamReadiness * 0.2) + (architecture.integrations ? 0.6 : 0) + ((10 - Math.min(8, hasTechnicalRisk * 3)) * 0.15)
  );
  const marketRelevanceScore = normalizeScore(
    ((typeof validation.marketRelevance === "number" ? validation.marketRelevance : 5) * 0.7) + (typeof validation.demandScore === "number" ? validation.demandScore * 0.2 : 1) + (hasCompetitiveRisk ? -0.4 : 0.6)
  );
  const executionReadinessScore = normalizeScore(
    (teamReadiness * 0.35) + (architectureScore * 0.3) + (roadmapScore * 0.35)
  );

  const baseProbability = Math.round(
    (innovationScore * 0.18 + feasibilityScore * 0.25 + marketRelevanceScore * 0.27 + executionReadinessScore * 0.3) * 10
  );
  const successProbability = Math.max(5, Math.min(98, baseProbability + (hasTechnicalRisk ? -6 : 4) + (hasTeamRisk ? -5 : 3)));

  const hackathonLevel =
    executionReadinessScore >= 8 && feasibilityScore >= 7 && innovationScore >= 7
      ? "Very High"
      : executionReadinessScore >= 7 && feasibilityScore >= 6
      ? "High"
      : executionReadinessScore >= 5
      ? "Medium"
      : "Low";

  const startupLevel =
    marketRelevanceScore >= 8 && innovationScore >= 7 && feasibilityScore >= 6
      ? "Very High"
      : marketRelevanceScore >= 7 && innovationScore >= 6
      ? "High"
      : marketRelevanceScore >= 5
      ? "Medium"
      : "Low";

  const technicalRisks = [
    hasTechnicalRisk ? "Complex architecture or integration risk identified from the current technical blueprint." : null,
    architecture.techStack && !architecture.databaseDesign ? "Incomplete database design may slow delivery and introduce data risk." : null,
  ].filter(Boolean);

  const marketRisks = [
    hasCompetitiveRisk ? "Competitive pressure from established solutions may require strong differentiation." : null,
    (typeof validation.demandScore === "number" && validation.demandScore < 6) ? "Demand signals are moderate and may require deeper user validation." : null,
  ].filter(Boolean);

  const teamRisks = [
    hasTeamRisk ? "Team readiness or role coverage is not fully proven for the planned scope." : null,
    (!teamPlan.teamStructure?.length ? "Team structure is thin and may struggle to execute all roadmap milestones." : null),
  ].filter(Boolean);

  const recommendations = [
    executionReadinessScore < 7 ? "Clarify the roadmap milestones, dependencies, and execution checkpoints to boost readiness." : "Continue refining the plan through early prototype validation cycles.",
    feasibilityScore < 6 ? "Use the resource recommendations to close skill gaps on the team and validate critical technical components quickly." : "Keep the technical design aligned with your chosen architecture and confirm integrations early.",
    marketRelevanceScore < 7 ? "Validate the idea with target users and sharpen the value proposition based on real demand signals." : "Capture early feedback to confirm the differentiation and reduce market uncertainty.",
  ];

  return {
    innovationScore: Number(innovationScore.toFixed(1)),
    feasibilityScore: Number(feasibilityScore.toFixed(1)),
    marketRelevanceScore: Number(marketRelevanceScore.toFixed(1)),
    executionReadinessScore: Number(executionReadinessScore.toFixed(1)),
    hackathonSuccess: {
      level: hackathonLevel,
      explanation: `Based on execution readiness, team coverage, and technical feasibility, this project is ${hackathonLevel.toLowerCase()} for hackathon delivery.`,
    },
    startupPotential: {
      level: startupLevel,
      explanation: `Given market signals, innovation differentiation, and feasibility, the startup potential is ${startupLevel.toLowerCase()}.`,
    },
    riskAnalysis: {
      technicalRisks,
      marketRisks,
      teamRisks,
    },
    successProbability,
    recommendations,
  };
}

app.post("/api/flow", async (req, res) => {
  const { stage, payload } = req.body;
  if (!stage) {
    return res.status(400).json({ success: false, error: "Missing stage parameter." });
  }

  try {
    const data = await getStageResponse(stage, payload || {});
    return res.json({ success: true, data });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: "Failed to generate stage response." });
  }
});

await ensureChromaKnowledgeBase();

app.listen(port, () => {
  console.log(`InnovatorOS backend running on http://localhost:${port}`);
  console.log(`Gemini API ${geminiApiKey ? "enabled" : "disabled"}, using fallback sample data when necessary.`);
  console.log(`ChromaDB ${chromaReady ? "connected" : "not initialized"} on ${chromaConfig.host}:${chromaConfig.port}`);
});
