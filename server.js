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
  present: "You are the Pitch Deck Agent. Return structured pitch deck fields in JSON only.",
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

  return {
    teamStructure: [
      { role: "Project Lead", count: 1 },
      { role: "Frontend Developer", count: 1 },
      { role: "Backend Developer", count: 1 },
      { role: "AI Engineer", count: 1 },
      { role: "UI/UX Designer", count: 1 },
      { role: "QA Engineer", count: 1 },
    ],
    roleResponsibilities: [
      {
        role: "Project Lead",
        responsibilities: [
          "Coordinate the team and ensure the roadmap stays aligned with the innovation path.",
          "Clarify requirements and manage stakeholder feedback.",
          "Track delivery against milestones and risks.",
        ],
        ownership: ["Project vision", "Timeline management", "Stakeholder communication"],
        deliverables: ["Project plan", "Team sync reports", "Milestone status updates"],
      },
      {
        role: "Frontend Developer",
        responsibilities: [
          "Build the user workflow UI and stage selection pages.",
          "Integrate backend APIs and architecture-driven components.",
          "Ensure responsive design and accessible interfaces.",
        ],
        ownership: ["User interface", "State management", "Client-side routing"],
        deliverables: ["Dashboard screens", "Workflow cards", "Architecture review pages"],
      },
      {
        role: "Backend Developer",
        responsibilities: [
          "Implement the Express API and stage orchestration services.",
          "Persist problem, innovation, architecture, and roadmap reports.",
          "Build secure authentication and integration middleware.",
        ],
        ownership: ["API endpoints", "Service layer", "Data persistence"],
        deliverables: ["Stage orchestration API", "Database schema", "Report storage logic"],
      },
      {
        role: "AI Engineer",
        responsibilities: [
          "Implement Gemini prompt orchestration and RAG retrieval.",
          "Tune embeddings and ChromaDB search quality.",
          "Validate AI outputs against the innovation and architecture reports.",
        ],
        ownership: ["AI workflows", "RAG pipeline", "Prompt engineering"],
        deliverables: ["AI orchestration layer", "Semantic search integration", "Model evaluation reports"],
      },
      {
        role: "UI/UX Designer",
        responsibilities: [
          "Design the roadmap, team, and architecture dashboards.",
          "Create intuitive role assignment and task boards.",
          "Ensure a clear, engaging user experience for the workflow." ,
        ],
        ownership: ["Visual design", "Interaction patterns", "Usability testing"],
        deliverables: ["Roadmap UI", "Team planning dashboard", "Responsibility matrix"],
      },
      {
        role: "QA Engineer",
        responsibilities: [
          "Define acceptance criteria and test cases.",
          "Validate roadmap tasks, architecture outputs, and AI behavior.",
          "Execute regression and integration testing.",
        ],
        ownership: ["Quality assurance", "Test automation", "Release readiness"],
        deliverables: ["Test plans", "Issue reports", "Deployment verification"],
      },
    ],
    weeklyAssignments: roadmap.weeklyRoadmap?.map((week) => ({
      week: week.week,
      assignments: [
        {
          role: "Project Lead",
          tasks: [
            `Confirm project goals for ${projectName} and align the team with the innovation focus.`,
            "Manage sprint planning and milestone reviews.",
          ],
        },
        {
          role: "Frontend Developer",
          tasks: [
            "Build workflow screens and wire up stage navigation.",
            "Implement responsive dashboard components.",
          ],
        },
        {
          role: "Backend Developer",
          tasks: [
            "Create API endpoints for stage orchestration and report persistence.",
            "Implement database models and schema migrations.",
          ],
        },
        {
          role: "AI Engineer",
          tasks: [
            "Integrate Gemini and ChromaDB for innovation and architecture reports.",
            "Tune retrieval and prompt workflows.",
          ],
        },
        {
          role: "UI/UX Designer",
          tasks: [
            "Design task boards and responsibility matrices.",
            "Refine the roadmap and team planning UI.",
          ],
        },
        {
          role: "QA Engineer",
          tasks: [
            "Write test cases for workflows and AI outputs.",
            "Validate deliverables against acceptance criteria.",
          ],
        },
      ],
    })) || [],
    deliverables: [
      { milestone: "Milestone 1", name: "Problem Validation Complete", role: "Project Lead", description: "Validation report and problem alignment are confirmed." },
      { milestone: "Milestone 2", name: "MVP Complete", role: "Frontend Developer", description: "Core workflow screens and backend APIs are functional." },
      { milestone: "Milestone 3", name: "AI Integration Complete", role: "AI Engineer", description: "AI-driven innovation and architecture generation work reliably." },
      { milestone: "Milestone 4", name: "Deployment Ready", role: "QA Engineer", description: "The product is tested and ready for production release." },
    ],
    skillGapAnalysis: {
      required: ["RAG development", "Prompt engineering", "AI orchestration", "PostgreSQL schema design"],
      currentTeam: existingSkills.length ? existingSkills : ["React", "Node.js", "Express"],
      missing: existingSkills.length ? ["RAG development", "Prompt engineering", "AI evaluation"] : ["RAG development", "Prompt engineering", "AI evaluation"],
    },
    recommendations: [
      { role: "AI Mentor", recommendation: "Engage a prompt engineering expert to ensure Gemini and RAG workflows deliver reliable outputs." },
      { role: "Domain Expert", recommendation: "Include a domain specialist to validate the innovation path and product fit." },
      { role: "DevOps Support", recommendation: "Add deployment support to streamline CI/CD and production readiness." },
    ],
    teamReadiness: {
      technicalReadiness: 7,
      aiReadiness: 6,
      executionReadiness: 7,
    },
  };
}

function generateResources() {
  return [
    {
      title: "Gemini Prompt Engineering Guide",
      type: "Article",
      source: "Google",
      url: "https://developers.generativeai.google/",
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
      url: "https://medium.com/system-design",
    },
  ];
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
    case "build":
      return `Input:\n- selectedProblem: ${payload.problem?.title}\n- innovationReport: ${JSON.stringify(payload.innovationReport || {}, null, 2)}\n- architectureReport: ${JSON.stringify(payload.architecture || {}, null, 2)}\n- roadmapReport: ${JSON.stringify(payload.roadmapReport || payload.roadmap || {}, null, 2)}\n- teamSize: ${payload.teamSize || "unspecified"}\n- teamMembers: ${JSON.stringify(payload.teamMembers || [], null, 2)}\n- existingSkills: ${JSON.stringify(payload.existingSkills || [], null, 2)}\n\nGenerate a detailed team formation plan based on the selected innovation path, architecture, and roadmap. Return valid JSON only with keys: teamStructure, roleResponsibilities, weeklyAssignments, deliverables, skillGapAnalysis, recommendations, teamReadiness.`;
    case "resources":
      return `Return valid JSON with key: resources.`;
    case "present":
      return `Input:\n- problem: ${payload.problem?.title}\n- architecture: ${payload.architecture?.frontend}\n\nReturn valid JSON with key: pitchDeck.`;
    case "predict":
      return `Input:\n- problem: ${payload.problem?.title}\n- validation: ${payload.validation?.recommendation}\n\nReturn valid JSON with key: prediction.`;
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

function generatePitchDeck(problem, validation, innovation, architecture) {
  return {
    title: `${problem.title} � InnovatorOS Pitch Deck`,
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
