export type ZoneId =
  | "central-plaza"
  | "agri-spatial-tower"
  | "insurtech-cloud-vault"
  | "ai-sim-lab"
  | "career-comms-hub";

export type ProductionRing = "Primary Core" | "Production" | "Applied R&D";

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  cloud: "AWS" | "Azure";
  badgeCode: string;
}

export interface TechRadarItem {
  name: string;
  category: "Application & API" | "Data & Optimization" | "Distributed & Cloud" | "AI Tooling & QA";
  ring: ProductionRing;
  usage: string;
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  domain: string;
  summary: string;
  highlights: string[];
  tags: string[];
}

export interface LoadTestRow {
  run: string;
  requests: string;
  throughput: string;
  errorRate: string;
  p95Latency: string;
}

export interface CaseStudy {
  id: string;
  zoneId: "agri-spatial-tower" | "insurtech-cloud-vault";
  badge: string;
  title: string;
  subtitle: string;
  summaryMetric: string;
  tags: string[];
  overview: {
    problem: string;
    context: string;
    outcomes: string[];
  };
  architecture: {
    summary: string;
    diagramLines: string[];
    components: { name: string; detail: string }[];
  };
  challenges: {
    summary: string;
    items: { challenge: string; resolution: string; impact: string }[];
    loadTestResults?: {
      caption: string;
      rows: LoadTestRow[];
      note: string;
    };
  };
}

export interface PersonalProject {
  id: string;
  name: string;
  tagline: string;
  category: string;
  visibility: "public" | "showcase";
  visibilityLabel: string;
  repoUrl?: string;
  tags: string[];
  metrics: string[];
  overview: string;
  architecture: string;
  keyChallenges: string[];
}

export interface MapZoneConfig {
  id: ZoneId;
  name: string;
  shortName: string;
  eyebrow: string;
  subtitle: string;
  accent: string;
  /** Grid coordinates (40px tiles) */
  footprint: { col: number; row: number; cols: number; rows: number };
  /** Walkable entrance pad tile where the player arrives */
  entrance: { col: number; row: number };
  /** True if the building footprint blocks player movement */
  solid: boolean;
}

export interface PortfolioData {
  profile: {
    displayName: string;
    nativeName: string;
    role: string;
    shortRole: string;
    experienceYears: string;
    location: string;
    statusBadge: string;
    headline: string;
    headlineAccent: string;
    summary: string;
    rdNote: string;
    principles: string[];
    education: string;
    portraitPath: string;
    /**
     * Drop your finalized PDF CV into /public/cv/phillip-le-cv.pdf and set this
     * to "/cv/phillip-le-cv.pdf" to switch the Download PDF button from
     * print-optimized Classic CV export to direct file download.
     */
    cvPdfPath: string | null;
    contact: {
      email: string;
      github: string;
      linkedin: string;
    };
  };
  certifications: Certification[];
  techRadar: TechRadarItem[];
  experience: ExperienceItem[];
  caseStudies: CaseStudy[];
  projects: PersonalProject[];
  zones: MapZoneConfig[];
}

export const WORLD_CONFIG = {
  tileSize: 40,
  cols: 45,
  rows: 29,
  width: 45 * 40,
  height: 29 * 40,
  spawnTile: { col: 22, row: 17 },
} as const;

export const portfolioData: PortfolioData = {
  profile: {
    displayName: "Phillip Le",
    nativeName: "Lê Thanh Phương",
    role: "Full-stack Software Engineer & Technical Lead",
    shortRole: "Tech Lead / Full-stack",
    experienceYears: "~6 YoE",
    location: "Ho Chi Minh City, Vietnam",
    statusBadge: "Systems · Multi-Cloud · AI Tooling",
    headline: "Engineering reliable systems",
    headlineAccent: "from spatial cores to cloud scale.",
    summary:
      "Full-stack Software Engineer and Technical Lead with ~6 years of production experience across enterprise AgriTech, InsurTech, data platforms, and developer tooling. I build end-to-end across TypeScript (Next.js, NestJS, Angular, React Native), Java Spring Boot, Python FastAPI, and multi-cloud infrastructure (PostgreSQL/PostGIS, MongoDB, Docker, Kubernetes, AWS, Azure).",
    rdNote:
      "Beyond enterprise delivery, I actively engineer AI agent harness toolkits and cross-stack static analysis MCP servers—applying deterministic guardrails, failure taxonomies, and measurable evaluation loops to software delivery.",
    principles: [
      "Deterministic over ad-hoc",
      "Observable under load",
      "Clean boundaries, fast delivery",
      "Multi-cloud pragmatism",
    ],
    education: "B.Eng. in Software Engineering · Thu Dau Mot University",
    portraitPath: "/images/portrait.jpeg",
    cvPdfPath: "/cv/phillip-le-cv.pdf",
    contact: {
      email: "phuong011999vn@gmail.com",
      github: "https://github.com/thanhphuong080199",
      linkedin: "https://www.linkedin.com/in/thanh-phuong-le-354811282/",
    },
  },

  certifications: [
    {
      id: "aws-saa",
      name: "AWS Certified Solutions Architect – Associate",
      issuer: "Amazon Web Services",
      cloud: "AWS",
      badgeCode: "AWS SAA",
    },
    {
      id: "azure-cosmos",
      name: "Microsoft Certified: Azure Cosmos DB Developer",
      issuer: "Microsoft",
      cloud: "Azure",
      badgeCode: "DP-420",
    },
  ],

  techRadar: [
    // Application & API
    {
      name: "TypeScript (End-to-End)",
      category: "Application & API",
      ring: "Primary Core",
      usage: "Shared contracts, domain engines, NestJS services, Next.js & React Native apps.",
    },
    {
      name: "NestJS",
      category: "Application & API",
      ring: "Primary Core",
      usage: "Enterprise microservices, CQRS workflows, and LP-solver recommendation APIs.",
    },
    {
      name: "Next.js & React",
      category: "Application & API",
      ring: "Primary Core",
      usage: "Multi-region enterprise web platforms, micro-frontends, and interactive dashboards.",
    },
    {
      name: "Java Spring Boot",
      category: "Application & API",
      ring: "Primary Core",
      usage: "High-concurrency insurance APIs, rating integrations, and Actuator-instrumented services.",
    },
    {
      name: "Python FastAPI",
      category: "Application & API",
      ring: "Production",
      usage: "Agronomic decision/copilot services, quantitative data pipelines, and read APIs.",
    },
    {
      name: "Angular & React Native",
      category: "Application & API",
      ring: "Production",
      usage: "Enterprise test-management portals and offline-first mobile applications.",
    },

    // Data & Optimization
    {
      name: "PostgreSQL + PostGIS",
      category: "Data & Optimization",
      ring: "Primary Core",
      usage: "Spatial boundary indexing, hierarchical location services, and transactional schemas.",
    },
    {
      name: "MongoDB & Azure Cosmos DB",
      category: "Data & Optimization",
      ring: "Primary Core",
      usage: "High-throughput quote documents, multi-region catalogs, and index query tuning.",
    },
    {
      name: "javascript-lp-solver",
      category: "Data & Optimization",
      ring: "Production",
      usage: "Constrained linear programming for deterministic crop-nutrient-product optimization.",
    },
    {
      name: "Redis & Elasticsearch",
      category: "Data & Optimization",
      ring: "Production",
      usage: "Feature-flag caching, hot-path latency relief, and search indexing.",
    },

    // Distributed & Cloud
    {
      name: "Docker & Kubernetes",
      category: "Distributed & Cloud",
      ring: "Primary Core",
      usage: "Helm chart hardening, probe isolation on management ports, and zero-downtime rollouts.",
    },
    {
      name: "AWS & Azure Multi-Cloud",
      category: "Distributed & Cloud",
      ring: "Primary Core",
      usage: "Certified multi-cloud architecture (AWS SAA + Azure Cosmos DB) across regulated domains.",
    },
    {
      name: "Kafka, SQS & CQRS",
      category: "Distributed & Cloud",
      ring: "Production",
      usage: "Asynchronous event pipelines, decoupled write/read models, and partner integrations.",
    },
    {
      name: "Nx & Module Federation",
      category: "Distributed & Cloud",
      ring: "Production",
      usage: "Independent micro-frontend deployment and monorepo build orchestration.",
    },

    // AI Tooling & QA
    {
      name: "AI Harness Engineering",
      category: "AI Tooling & QA",
      ring: "Applied R&D",
      usage: "Failure taxonomies, deterministic guardrails, and confounder-aware evaluation loops.",
    },
    {
      name: "MCP & Static Analysis",
      category: "AI Tooling & QA",
      ring: "Applied R&D",
      usage: "Cross-stack Java/OpenAPI/TypeScript AST blast-radius analysis via tree-sitter & ts-morph.",
    },
    {
      name: "CI/CD, Playwright & Pytest",
      category: "AI Tooling & QA",
      ring: "Primary Core",
      usage: "Automated release gates, load-test verification, and deterministic regression suites.",
    },
  ],

  experience: [
    {
      id: "insurtech-platform-return",
      period: "May 2026 – Present",
      role: "Senior Full-stack & Platform Engineer",
      domain: "Enterprise Multi-Tenant Insurance Marketplace (Returned)",
      summary:
        "Returned to drive high-concurrency API performance recovery, Kubernetes cluster stability, and internal AI developer tooling for the white-label embedded insurance platform.",
      highlights: [
        "Resolved a Tomcat synchronous callback deadlock and optimized quote-path caching/MongoDB indexing, scaling from 13.13 req/s (57.7% errors, 71s p95) to 59.9–89.4 req/s across 138,553 requests at 0% errors (529ms p95).",
        "Isolated Kubernetes startup, readiness, and liveness probes onto a dedicated Spring Boot Actuator management port (:9090) in shared Helm charts—achieving 0 / 40 pod restarts under peak Azure UAT load even at 200/200 active Tomcat threads.",
        "Co-developed an internal Claude Code plugin with human approval gates and an Argo CD Kubernetes log-triage skill automating first-pass incident investigation across engineering teams.",
      ],
      tags: ["Java Spring Boot", "NestJS", "Kubernetes", "Helm", "Argo CD", "MongoDB", "AWS", "Azure", "AI Tooling"],
    },
    {
      id: "agritech-lead",
      period: "Nov 2024 – May 2026",
      role: "Full-stack Software Engineer & Technical Lead",
      domain: "Enterprise AgriTech Data & Decision Platform",
      summary:
        "Architected geospatial and agronomic recommendation services powering field decision-support workflows across multi-region, multilingual deployments.",
      highlights: [
        "Designed and built a PostGIS Location Service for hierarchical administrative lookups, field geometry indexing, and regional agronomic profile resolution.",
        "Engineered a Crop-Nutrient-Product (CNP) Recommendation Engine in NestJS using javascript-lp-solver to solve constrained formulation optimization deterministically.",
        "Delivered end-to-end capabilities across Next.js, NestJS, Python FastAPI, PostgreSQL/PostGIS, MongoDB, and Azure cloud infrastructure.",
      ],
      tags: ["TypeScript", "Next.js", "NestJS", "Python FastAPI", "PostGIS", "LP Solver", "Azure"],
    },
    {
      id: "insurtech-platform",
      period: "Jul 2023 – Nov 2024",
      role: "Full-stack Engineer",
      domain: "Enterprise Multi-Tenant Insurance Marketplace (Phase 1)",
      summary:
        "Engineered core micro-frontends, distributed microservices, and enterprise security workflows for a white-label insurance marketplace embedded at partner points of sale.",
      highlights: [
        "Designed and implemented a modular micro-frontend architecture using Nx and Module Federation (Angular & React) for independent partner-portal delivery.",
        "Built scalable NestJS and Java Spring Boot microservices applying CQRS patterns, JWT authentication, and enterprise SSO integrations (Azure AD, Salesforce SSO).",
        "Delivered multilingual, multi-region capabilities backed by Cosmos DB, MongoDB, Redis, and Elasticsearch across AWS and Azure cloud environments.",
      ],
      tags: ["Nx", "Module Federation", "NestJS", "Java Spring Boot", "CQRS", "Cosmos DB", "AWS", "Azure"],
    },
    {
      id: "testcase-lead",
      period: "Jan 2023 – Jul 2023",
      role: "Technical Lead / Full-stack Engineer",
      domain: "Enterprise Test-Case Management Platform",
      summary:
        "Led technical architecture and delivery for an enterprise test orchestration platform unifying manual runs, automated CI suites, and executive reporting.",
      highlights: [
        "Drove technical discovery, domain modeling, and architecture reviews alongside product owners and business analysts.",
        "Mentored engineers and delivered Node.js/Express APIs, PostgreSQL schemas, Redis caching, Angular interfaces, and integration test suites on Azure.",
      ],
      tags: ["Node.js", "PostgreSQL", "Redis", "Angular", "Azure", "Tech Leadership"],
    },
    {
      id: "foundational-systems",
      period: "Apr 2021 – Dec 2022",
      role: "Full-stack Software Engineer",
      domain: "Bancassurance, Data Warehouse, Loyalty & Sports Platforms",
      summary:
        "Built and operated backend services, APIs, and full-stack applications across regulated insurance, enterprise data warehousing, loyalty, and sports management systems.",
      highlights: [
        "Developed Java Spring Boot microservices for policy purchasing, claims workflows, and plan administration with React/React Native clients and PostgreSQL.",
        "Built Node.js/Angular analytics and loyalty portals integrating Apache Spark, Hive, Kafka, and Superset; operated production workloads on AWS/EKS and Azure with CI/CD and observability.",
      ],
      tags: ["Java", "Spring Boot", "Node.js", "PostgreSQL", "AWS", "Kubernetes", "CI/CD"],
    },
  ],

  caseStudies: [
    {
      id: "agri-spatial",
      zoneId: "agri-spatial-tower",
      badge: "Enterprise Case Study 01 · AgriTech",
      title: "Geospatial Location Engine & LP-Solver Recommendation Core",
      subtitle: "Deterministic spatial intelligence and constrained linear programming for multi-region field agronomy.",
      summaryMetric: "PostGIS Spatial Indexing · Real-Time LP Optimization · Multi-Region Azure",
      tags: ["PostgreSQL", "PostGIS", "NestJS", "javascript-lp-solver", "Next.js", "Python FastAPI", "MongoDB", "Azure"],
      overview: {
        problem:
          "Field agronomists across multiple countries needed accurate, sub-second geographic profile resolution and tailored Crop-Nutrient-Product (CNP) plans. Legacy rule trees grew brittle whenever regional product catalogs, soil profiles, or formulation limits changed.",
        context:
          "Operated within a multi-region, multilingual enterprise AgriTech suite spanning field data capture, advisor web portals, and AI-assisted copilot workflows.",
        outcomes: [
          "Replaced fragile nested conditional heuristics with a deterministic linear-programming solver whose recommendations are mathematically auditable.",
          "Unified spatial boundary resolution in PostgreSQL + PostGIS, enabling accurate hierarchical lookups across regional territories.",
          "Decoupled territory catalogs and localization rules into configuration so new regions onboard without forking domain code.",
        ],
      },
      architecture: {
        summary:
          "A clean domain-separated architecture pairing a PostGIS spatial service with a NestJS optimization engine and Python FastAPI intelligence layer.",
        diagramLines: [
          "[ Next.js Advisor UI ] ──▶ [ API Gateway / Auth ]",
          "                                │",
          "        ┌───────────────────────┼───────────────────────┐",
          "        ▼                       ▼                       ▼",
          "[ PostGIS Location Svc ]  [ NestJS CNP Solver ]  [ FastAPI Copilot Svc ]",
          "  • Spatial GIST indexes   • javascript-lp-solver  • Agronomic context",
          "  • Admin boundary lookup  • Nutrient constraints  • Multilingual synthesis",
          "        │                       │                       │",
          "        ▼                       ▼                       ▼",
          "  [ PostgreSQL/PostGIS ]   [ Catalog / MongoDB ]   [ Azure Cloud / Redis ]",
        ],
        components: [
          {
            name: "PostGIS Location Service",
            detail:
              "Stores normalized administrative polygons and field coordinates with GIST spatial indexes for deterministic point-in-polygon resolution and territory mapping.",
          },
          {
            name: "CNP Linear Programming Core",
            detail:
              "NestJS service modeling nutrient requirements (N-P-K and secondary targets), regional product availability, and dosage caps as LP constraints via javascript-lp-solver.",
          },
          {
            name: "Multi-Region Delivery Layer",
            detail:
              "Next.js interfaces, Python FastAPI auxiliary services, and MongoDB document stores deployed on Azure with strict localization and integration verification.",
          },
        ],
      },
      challenges: {
        summary:
          "Translating real-world agronomy into clean mathematical constraints while maintaining predictable latency and multi-region maintainability.",
        items: [
          {
            challenge: "Infeasible LP constraints on edge-case regional catalogs",
            resolution:
              "Introduced slack variables, penalty weights, and deterministic fallback bounds so partial catalog gaps still produce safe, explainable plans instead of solver failures.",
            impact: "Guaranteed reliable recommendation output across incomplete regional inventories.",
          },
          {
            challenge: "Complex hierarchical spatial boundaries across regions",
            resolution:
              "Normalized multi-level spatial geometries in PostGIS with indexed containment queries and explicit boundary validation.",
            impact: "Eliminated mismatched regional recommendations and enabled sub-second coordinate lookups.",
          },
          {
            challenge: "Cross-service contract drift across TypeScript and Python teams",
            resolution:
              "Enforced explicit API schemas, automated integration verification, and shared domain terminology across NestJS, Next.js, and FastAPI services.",
            impact: "Reduced production integration regressions during multi-region releases.",
          },
        ],
      },
    },
    {
      id: "insurtech-cloud",
      zoneId: "insurtech-cloud-vault",
      badge: "Enterprise Case Study 02 · InsurTech & Cloud",
      title: "High-Concurrency Quote API Recovery & Kubernetes Probe Isolation",
      subtitle: "Eliminating synchronous thread deadlocks and cascading pod restarts on an enterprise insurance marketplace.",
      summaryMetric: "138,553 Reqs @ 0% Errors · p95 71s → 529ms · 0 / 40 K8s Pod Restarts",
      tags: ["Java Spring Boot", "NestJS", "CQRS", "MongoDB", "Kubernetes", "Helm", "AWS", "Azure"],
      overview: {
        problem:
          "During partner load tests on a multi-tenant white-label insurance marketplace, the quote API stalled at 13.13 req/s across ~9,000 requests with a 57.7% failure rate and 71s p95 latency—while UAT Kubernetes clusters suffered 8 JVM restarts across 2 pods in 21 minutes.",
        context:
          "Multi-partner embedded insurance platform running Java Spring Boot and NestJS microservices, Nx Module Federation micro-frontends, and enterprise SSO across AWS and Azure.",
        outcomes: [
          "Drove quote API failures from 57.7% down to 0% across 138,553 load-test requests while lifting throughput 4.5×–6.8× (13.13 → 59.92 and 89.41 req/s).",
          "Slashed p95 quote latency from 71s to 529ms at ~60 req/s (and 5.74s at ~89 req/s peak stress with 0% errors).",
          "Verified 0 / 40 pod restarts and 0 evictions under peak Azure UAT load—even while the gateway saturated all 200/200 default Tomcat http-nio threads—by isolating K8s probes onto Actuator port :9090.",
        ],
      },
      architecture: {
        summary:
          "Two targeted structural fixes: breaking an internal synchronous callback deadlock on the quote hot path, and isolating Kubernetes health probes onto a dedicated Spring Boot Actuator management port (:9090).",
        diagramLines: [
          "BEFORE (Deadlock + Shared Port):",
          "  Partner ──▶ [ Quote API (Tomcat Pool) ] ──▶ [ Rating Svc ]",
          "                     ▲  ▲                           │",
          "  K8s Liveness ──────┘  └─── Callback (BLOCKED!) ◀──┘",
          "",
          "AFTER (Direct Payload + Actuator :9090 Isolation):",
          "  Partner ──▶ [ Quote API :8080 ] ──(payload)──▶ [ Rating Svc ]",
          "                 │  └─ Cached Feature Flags + Indexed MongoDB",
          "  K8s Probes ─▶ [ Spring Actuator :9090 (Isolated Thread Pool) ]",
        ],
        components: [
          {
            name: "Deadlock-Free Rating Invocation",
            detail:
              "Passed calculation context directly to the rating engine, removing the synchronous re-entrant callback that starved Tomcat worker threads.",
          },
          {
            name: "Hot-Path Latency Relief",
            detail:
              "Cached remote feature-flag evaluations, removed redundant checks, added a missing MongoDB index eliminating collection scans, and added per-stage timing logs.",
          },
          {
            name: "Dedicated K8s Actuator Port (:9090)",
            detail:
              "Updated shared Helm deployment charts, gateway health routes, and CI automation so startup, readiness, and liveness probes execute on Spring Boot Actuator :9090—keeping all 40 pods alive even at 200/200 active request threads.",
          },
        ],
      },
      challenges: {
        summary:
          "Separating compound failure modes under real load so each bottleneck was diagnosed with evidence rather than guesswork.",
        items: [
          {
            challenge: "57.7% quote timeouts & 71s p95 at just 13.13 req/s (~9,000 samples)",
            resolution:
              "Traced thread dumps to Tomcat pool starvation from a synchronous callback cycle with the rating service, then refactored to pass inputs directly.",
            impact: "Eliminated timeouts immediately without altering actuarial rating logic.",
          },
          {
            challenge: "Residual ~22s latency even after removing the deadlock",
            resolution:
              "Instrumented stage-by-stage timings, uncovering repeated remote feature-flag lookups and an unindexed MongoDB query scanning the full collection.",
            impact: "Brought p95 down to 529ms at 59.92 req/s (4.5× throughput) with 0% error rate.",
          },
          {
            challenge: "8 JVM restarts across 2 pods in 21 minutes during UAT load",
            resolution:
              "Moved K8s probes off the application port to dedicated Spring Boot Actuator port :9090 inside the shared Helm chart.",
            impact: "UAT verification passed with 0 / 40 pod restarts and 0 evictions under heavy load, even when 200/200 http-nio threads were busy (1,018 peak-window calls, 100% HTTP 200).",
          },
        ],
        loadTestResults: {
          caption: "Verified Quote API Load-Test Progression",
          rows: [
            { run: "Baseline", requests: "9,000", throughput: "13.13 req/s", errorRate: "57.7%", p95Latency: "71 s" },
            { run: "Retest A", requests: "57,553", throughput: "59.92 req/s", errorRate: "0%", p95Latency: "529 ms" },
            { run: "Retest B", requests: "81,000", throughput: "89.41 req/s", errorRate: "0%", p95Latency: "5.74 s" },
          ],
          note: "Throughput scaled 4.5× (Retest A) to 6.8× (Retest B) over Baseline with zero failures across 138,553 post-fix requests. Separate Azure UAT probe test confirmed 0 / 40 pod restarts on management port :9090.",
        },
      },
    },
  ],

  projects: [
    {
      id: "harness-improvement-loop",
      name: "Harness Improvement Loop",
      tagline: "Evidence-driven AI coding harness evolution without prompt bloat.",
      category: "AI Harness Engineering · Open Source",
      visibility: "public",
      visibilityLabel: "Public Repo",
      repoUrl: "https://github.com/thanhphuong080199/harness-improvement-loop",
      tags: ["Python 3.9+ Stdlib", "Zero Dependencies", "Claude Code", "Codex", "Gemini", "74 Tests"],
      metrics: ["392 B (~98 tok) L1 overhead", "74/74 deterministic tests", "13-family failure taxonomy"],
      overview:
        "A lightweight, evidence-driven loop that evolves repository AI harnesses from real agent failures, human corrections, and resource waste—preventing teams from fixing the same coding-agent failure twice without bloating instructions.",
      architecture:
        "Zero-dependency Python stdlib CLI and cross-agent plugin (Claude Code, Codex, Gemini) implementing Observe → Taxonomy Classification → Bounded Intervention → Confounder-Aware Impact Evaluation, with secret redaction and worktree-safe storage.",
      keyChallenges: [
        "Keeping L1 startup context strictly bounded at 392 bytes (~98 tokens) so the harness never degrades agent reasoning.",
        "Preventing silent self-modification regressions through repeat-failure guards, rollback journaling, and explicit harmful/partially-effective verdict tracking.",
      ],
    },
    {
      id: "javats-impact-mcp",
      name: "JavaTS Impact MCP",
      tagline: "Cross-stack blast-radius analysis from Spring Boot Java to TypeScript frontends.",
      category: "Static Analysis & MCP Server · Open Source",
      visibility: "public",
      visibilityLabel: "Public Repo",
      repoUrl: "https://github.com/thanhphuong080199/javats-impact-mcp",
      tags: ["TypeScript", "MCP SDK", "web-tree-sitter WASM", "ts-morph", "OpenAPI", "node:sqlite"],
      metrics: ["7 read-only MCP tools", "Zero native C++ builds", "High vs. heuristic confidence scoring"],
      overview:
        "Read-only Model Context Protocol server answering a classic enterprise full-stack question: 'If I rename this Java enum, entity column, or DTO field, what breaks in the TypeScript frontend?'",
      architecture:
        "Indexes Java/Spring Boot via web-tree-sitter (WASM), bridges DTO fields through OpenAPI (swagger-parser), and resolves TypeScript consumers via ts-morph into a local node:sqlite graph queried by 7 read-only MCP tools.",
      keyChallenges: [
        "Distinguishing provable type-checked client references (high confidence) from raw fetch/axios URL string matches (heuristic confidence) with explicit migration checklists.",
        "Eliminating C++ compiler friction across macOS/Windows/Linux by running tree-sitter in WASM and persisting via built-in node:sqlite.",
      ],
    },
    {
      id: "deterministic-2d-sim-engine",
      name: "Deterministic 2D Physics Engine",
      tagline: "120 Hz reproducible 2D simulation core with event-synced WAV audio & H.264 streaming.",
      category: "Simulation & Graphics Engineering · Architecture Showcase",
      visibility: "showcase",
      visibilityLabel: "Clean Core Mirror Pending",
      tags: ["TypeScript", "Node 24", "Rapier 2D WASM", "Skia Canvas", "FFmpeg", "SQLite"],
      metrics: ["120 Hz deterministic Rapier WASM", "48 kHz event-synced WAV", "Backpressure-aware RGBA streaming"],
      overview:
        "A deterministic procedural simulation and rendering runtime built in TypeScript. Models rigid-body collisions and analytic ray optics with bit-reproducible event manifests, synthesized audio tied to exact physics ticks, and zero-buffer frame streaming.",
      architecture:
        "Subprocess simulation engines behind a versioned contract emit compact tick snapshots and collision events; a Skia Canvas renderer streams RGBA frames under backpressure directly into FFmpeg alongside a 48 kHz procedural WAV track.",
      keyChallenges: [
        "Decoupling simulation determinism from video encoding so parameter sweeps run at 100× real time before rendering a single frame.",
        "Preventing memory spikes on long 60 FPS vertical renders via single-frame RGBA streaming and explicit backpressure control.",
      ],
    },
    {
      id: "vn-market-copilot",
      name: "VN Market Copilot",
      tagline: "Full-stack quantitative research & walk-forward backtesting platform for Vietnam equities.",
      category: "Quantitative Systems & Full-Stack · Architecture Showcase",
      visibility: "showcase",
      visibilityLabel: "Clean Core Mirror Pending",
      tags: ["Python 3.12", "FastAPI", "Pandas", "Supabase Postgres", "React 19", "Gemini"],
      metrics: ["T+2 & HOSE/HNX/UPCOM price bands", "Leak-free walk-forward sweeps", "5-stage OHLCV quality gate"],
      overview:
        "An end-to-end quantitative research platform combining daily market ingestion, strict data-quality gating, realistic Vietnamese exchange backtesting, RSS news sentiment synthesis, and an interactive equity-curve dashboard.",
      architecture:
        "Scheduled GitHub Actions ingest OHLCV, point-in-time fundamentals, and RSS feeds through a 5-check quality promoter into Supabase Postgres; a pure Python backtesting engine runs resumable JSONL parameter sweeps served via FastAPI to a React 19 + Lightweight Charts UI.",
      keyChallenges: [
        "Preventing lookahead bias and overfitting via point-in-time fundamental gating, strict train/test walk-forward splits, and automated overfit warnings.",
        "Modeling real local market mechanics (T+2 settlement, HOSE 7% / HNX 10% / UPCOM 15% daily limits, board lots) inside the simulated broker.",
      ],
    },
  ],

  zones: [
    {
      id: "central-plaza",
      name: "Central Plaza",
      shortName: "Plaza",
      eyebrow: "Zone 01 · Spawn & Stack Radar",
      subtitle: "Core Stack & Production Usage Matrix",
      accent: "#c8f284",
      footprint: { col: 20, row: 12, cols: 5, rows: 4 },
      entrance: { col: 22, row: 17 },
      solid: true,
    },
    {
      id: "agri-spatial-tower",
      name: "Agri-Spatial Tower",
      shortName: "Agri-Spatial",
      eyebrow: "Zone 02 · Enterprise Case Study",
      subtitle: "PostGIS Spatial Radar & LP-Solver Core",
      accent: "#6ee7b7",
      footprint: { col: 5, row: 4, cols: 8, rows: 6 },
      entrance: { col: 9, row: 11 },
      solid: true,
    },
    {
      id: "insurtech-cloud-vault",
      name: "InsurTech & Cloud Vault",
      shortName: "Cloud Vault",
      eyebrow: "Zone 03 · Enterprise Case Study",
      subtitle: "High-Concurrency APIs & K8s Resilience",
      accent: "#38bdf8",
      footprint: { col: 32, row: 4, cols: 8, rows: 6 },
      entrance: { col: 35, row: 11 },
      solid: true,
    },
    {
      id: "ai-sim-lab",
      name: "AI & Simulation Lab",
      shortName: "AI & Sim Lab",
      eyebrow: "Zone 04 · Personal R&D & Sandbox",
      subtitle: "4 Selected Systems + Live 2D Physics Toy",
      accent: "#c084fc",
      footprint: { col: 5, row: 19, cols: 8, rows: 6 },
      entrance: { col: 9, row: 17 },
      solid: true,
    },
    {
      id: "career-comms-hub",
      name: "Career & Comms Hub",
      shortName: "Career Hub",
      eyebrow: "Zone 05 · Timeline & Contact",
      subtitle: "~6 YoE Wall, Cloud Certs & CV Export",
      accent: "#fbbf24",
      footprint: { col: 32, row: 19, cols: 8, rows: 6 },
      entrance: { col: 35, row: 17 },
      solid: true,
    },
  ],
};
