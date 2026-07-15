export type Project = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  role: string;
  technologies: string[];
  contributions: string[];
  evidenceLabel: string;
  preview: {
    variant: "orchestration" | "command" | "ai" | "care";
    caption: string;
  };
  contribution: {
    verified: string[];
    likely: string[];
    needsConfirmation: string[];
  };
  caseStudy: Array<{
    kicker: string;
    title: string;
    body: string[];
  }>;
};

export const projects: Project[] = [
  {
    slug: "cell-and-gene-therapy-platform",
    name: "Cell and Gene Therapy Platform",
    category: "Healthcare Operations Platform",
    summary:
      "A full-stack orchestration platform for patient-specific therapy workflows spanning enrollment, collection, manufacturing, QA, logistics, and follow-up.",
    role:
      "Independent product designer and full-stack engineer across frontend, Python backend, PostgreSQL schema, workflow architecture, and feature implementation.",
    technologies: [
      "Next.js",
      "TypeScript",
      "FastAPI",
      "PostgreSQL",
      "SQLAlchemy",
      "Zod",
      "Zustand"
    ],
    contributions: [
      "Modelled multi-role therapy operations as a configurable workflow system.",
      "Designed the platform shell, patient detail experience, workflow dialogs, and operational handoffs."
    ],
    evidenceLabel: "Verified by prompt ownership statement and repository structure",
    preview: {
      variant: "orchestration",
      caption: "Workflow timeline, patient state, and operational handoffs"
    },
    contribution: {
      verified: [
        "Prompt states independent ownership of product design, frontend, backend, PostgreSQL database, platform architecture, and feature implementation.",
        "Repository contains FastAPI routers for patients, workflow, apheresis, manufacturing, shipments, QA, audit, documents, calendar, notifications, escalations, slot booking, therapy, chat, and ambient scribe.",
        "PostgreSQL schema defines roles, organizations, patients, orders, milestones, workflow steps, apheresis, manufacturing, QA, shipments, documents, notifications, escalations, audit logs, and calendar events."
      ],
      likely: [
        "Workflow engine and interface architecture for multi-stakeholder therapy operations.",
        "Safety-minded engineering through audit immutability, duplicate checks, role scopes, validation, and database constraints."
      ],
      needsConfirmation: [
        "Final public project name.",
        "Which operational roles and terms can be shown publicly.",
        "Whether AI chat and ambient scribe features are safe to showcase in screenshots."
      ]
    },
    caseStudy: [
      {
        kicker: "Overview",
        title: "A platform for therapy operations that cannot be reduced to a checklist",
        body: [
          "The product models patient-specific cell and gene therapy operations as a multi-role platform rather than a collection of disconnected forms.",
          "The system coordinates patient enrollment, order setup, apheresis collection, manufacturing, QA disposition, logistics, document handling, escalations, and follow-up through structured workflows."
        ]
      },
      {
        kicker: "Architecture",
        title: "Workflow state, clinical operations, and auditability share the same backbone",
        body: [
          "The backend uses FastAPI with async SQLAlchemy and PostgreSQL. The schema includes typed enums, relational constraints, workflow step definitions, patient order state, operational records, and append-only audit logs.",
          "The frontend uses a reusable workflow dialog and patient-detail architecture so operational actions can be launched from dashboards, tasks, patient pages, and workflow timelines without duplicating form logic."
        ]
      },
      {
        kicker: "Product Design",
        title: "Interface architecture for multiple stakeholders",
        body: [
          "The UI is organized around a platform shell, patient directory, patient detail workspace, timeline, action center, workflow modals, documents, calendar, and operational dashboards.",
          "The design challenge is less about visual decoration and more about making high-consequence handoffs legible: what happened, who owns the next step, what is blocked, and what requires review."
        ]
      }
    ]
  },
  {
    slug: "renal-os",
    name: "Renal OS",
    category: "Dialysis Command Center",
    summary:
      "A dialysis operations system connecting patient onboarding, scheduling, live machine telemetry, alerts, incidents, and staff workflows.",
    role:
      "Independent product and interface designer, frontend engineer, backend engineer, Directus data modeller, and feature integrator.",
    technologies: [
      "Next.js",
      "TypeScript",
      "FastAPI",
      "Directus",
      "Socket.IO",
      "Recharts",
      "Python"
    ],
    contributions: [
      "Built a role-aware command center for dialysis operations and patient management.",
      "Integrated live machine/session data, telemetry normalization, alerting, and incident workflows."
    ],
    evidenceLabel: "Verified by prompt ownership statement and repository structure",
    preview: {
      variant: "command",
      caption: "Command center, telemetry, alert queue, and patient workflows"
    },
    contribution: {
      verified: [
        "Prompt states independent ownership of design, frontend, backend, Directus backend, data modelling, and integration.",
        "Repository contains Next.js frontend, FastAPI backend, Directus clients, patient onboarding, scheduling, patient profiles, live machine provider, alerts, incidents, telemetry upload, lab extraction, and voice agents.",
        "Backend exposes firmware-facing machine/session endpoints and maps machine payloads to Directus fields."
      ],
      likely: [
        "Operational UX strategy for role-aware dialysis staff workflows.",
        "Real-time telemetry architecture across Directus, Socket.IO, polling fallback, and chart/alert consumers."
      ],
      needsConfirmation: [
        "Whether firmware integration details can be public.",
        "Whether LLM next-best-action features should be shown.",
        "Which screenshots can be safely redacted."
      ]
    },
    caseStudy: [
      {
        kicker: "Overview",
        title: "A dialysis operations layer for live clinical work",
        body: [
          "Renal OS brings patient onboarding, scheduling, active treatment monitoring, machine data, incidents, escalations, thresholds, and trends into one operational workspace.",
          "The product is designed for the reality of dialysis centers: many patients, recurring sessions, live machine signals, and staff roles that need different levels of visibility."
        ]
      },
      {
        kicker: "Systems",
        title: "From machine payloads to usable clinical signals",
        body: [
          "The backend normalizes machine/session payloads, writes them to Directus-backed collections, emits live updates through Socket.IO, and supports polling fallbacks in the frontend.",
          "The frontend maps raw telemetry into stateful views, charts, alert toasts, session monitors, patient workflows, and incident detail panels."
        ]
      },
      {
        kicker: "Product",
        title: "A command center rather than a dashboard",
        body: [
          "The interface is structured around a left-rail command center with patient management, scheduling, incidents, escalations, trends, thresholds, upload orchestration, and machine consoles.",
          "This turns disconnected operational tasks into a coherent workspace with navigation, ownership, and urgency built into the page structure."
        ]
      }
    ]
  },
  {
    slug: "rcm-genotrak-ai-rag",
    name: "RCM / GenoTrak AI + RAG",
    category: "AI Clinical Documentation System",
    summary:
      "An AI-assisted RCM and clinical documentation platform combining ambient voice capture with retrieval-backed guideline and coding intelligence.",
    role:
      "Contributor to ambient scribe workflows, RAG service development, and integration between the product backend and retrieval service.",
    technologies: [
      "Next.js",
      "FastAPI",
      "Node.js",
      "Express",
      "MongoDB Atlas Vector Search",
      "OpenAI Embeddings",
      "BGE Embeddings"
    ],
    contributions: [
      "Connected browser voice capture to backend transcription and structured agent workflows.",
      "Developed and integrated RAG retrieval for clinical, guideline, and coding context."
    ],
    evidenceLabel: "Verified by prompt contribution statement and repository modules",
    preview: {
      variant: "ai",
      caption: "Ambient scribe, query planning, retrieval, and agent context"
    },
    contribution: {
      verified: [
        "Prompt states contribution to ambient scribe, RAG system development, and integration between main product and vector service.",
        "Frontend contains voice recorder and voice client modules for ambient transcription and clinical-note workflows.",
        "Backend contains voice routes, transcription agents, RAG service integration, query planning, caching, and structured agent execution.",
        "Separate RAG service contains ingestion, embedding, MongoDB Atlas Vector Search, query routes, namespace routing, and Python enrichment workers."
      ],
      likely: [
        "Query planning for guideline and CPT retrieval.",
        "Clinical documentation UX around voice-first workflows.",
        "Hybrid retrieval strategy across multiple healthcare/coding document namespaces."
      ],
      needsConfirmation: [
        "Which AI providers and model names can be named publicly.",
        "Whether RCM-specific coding details should be generalized.",
        "Whether vector visualization outputs are safe to show."
      ]
    },
    caseStudy: [
      {
        kicker: "Overview",
        title: "AI support for documentation-heavy healthcare workflows",
        body: [
          "The product combines ambient voice capture, structured clinical note editing, CDI query workflows, and retrieval-backed evidence to reduce friction in documentation and coding workflows.",
          "The practical value is not a generic chatbot; it is contextual assistance where the system understands clinical notes, documentation gaps, coding context, and workflow-specific actions."
        ]
      },
      {
        kicker: "RAG",
        title: "Retrieval as infrastructure, not decoration",
        body: [
          "The RAG service ingests documents, extracts text, chunks content, enriches metadata, generates embeddings, stores vectors, and exposes a semantic query endpoint.",
          "The main backend builds targeted query plans, retrieves guideline and code context, normalizes responses, caches repeated lookups, and passes evidence into structured agent tasks."
        ]
      },
      {
        kicker: "Voice",
        title: "Ambient scribe as a workflow entry point",
        body: [
          "The frontend captures audio through browser media APIs and sends it to backend endpoints for transcription and interpretation.",
          "The backend turns transcript text into structured updates for CDI query responses or clinical note sections, preserving the product workflow instead of simply returning raw text."
        ]
      }
    ]
  },
  {
    slug: "microheal",
    name: "Microheal",
    category: "Digital Therapeutics Dashboard",
    summary:
      "A healthcare dashboard for patient profiles, recipes, diet plans, assessments, reports, appointments, and team workflows.",
    role:
      "Contributor to patient profile, recipes, diet plans, related frontend/backend/database work, and Directus CMS integration.",
    technologies: [
      "Next.js",
      "React Query",
      "Directus-style APIs",
      "TypeScript",
      "Zod",
      "Radix UI",
      "Axios"
    ],
    contributions: [
      "Built patient profile and diet-plan surfaces across multi-tab clinical workflows.",
      "Integrated recipe, ingredient, diet, patient, and group data through structured API layers."
    ],
    evidenceLabel: "Verified by prompt contribution statement and repository modules",
    preview: {
      variant: "care",
      caption: "Patient profile, recipes, plans, and DTX team workflows"
    },
    contribution: {
      verified: [
        "Prompt states contribution to patient profile, recipes, diet plans, related frontend/backend/database work, and Directus integration.",
        "Repository contains patient profile tabs, recipe API transformations, ingredient handling, diet plan creation, patient/group assignment, and Directus-style collection endpoints."
      ],
      likely: [
        "Role-aware dashboard UX for DTX teams and partner/reception/admin surfaces.",
        "Data transformation between backend collection records and UI-specific models."
      ],
      needsConfirmation: [
        "Whether Directus collections were authored or integrated against an existing schema.",
        "Whether auth/session handling was part of your contribution.",
        "Which screenshots can be safely redacted."
      ]
    },
    caseStudy: [
      {
        kicker: "Overview",
        title: "A first major healthcare product surface",
        body: [
          "Microheal is a healthcare dashboard covering patient profiles, clinical assessments, reports, appointments, recipes, diet plans, groups, and team workflows.",
          "The project demonstrates early full-stack product work in a real healthcare context with data-heavy screens and role-based routes."
        ]
      },
      {
        kicker: "Features",
        title: "Patient care data made navigable",
        body: [
          "The patient profile surface organizes overview, medical, appointments, documents, reports, activity, plans, progress, and interactions into a tabbed clinical workspace.",
          "Recipe and diet-plan flows connect ingredients, meals, patient groups, plan phases, guidelines, and patient assignments through reusable API layers."
        ]
      },
      {
        kicker: "Engineering",
        title: "Frontend models around backend collections",
        body: [
          "The application uses typed API wrappers, React Query hooks, schema validation, shared UI primitives, and Directus-style collection endpoints.",
          "The strongest portfolio framing is not raw novelty; it is the ability to turn complex backend healthcare records into usable product workflows."
        ]
      }
    ]
  }
];
