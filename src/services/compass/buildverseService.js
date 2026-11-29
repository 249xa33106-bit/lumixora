/**
 * buildverseService.js
 * Guided Project-Based Engineering Blueprints Suite
 * 
 * Provides progressive multi-level engineering project blueprints with:
 * - Real-world problem statements & architecture specs
 * - Implementation milestone checklists
 * - Automated test verification
 * - Seamless conversion into ATS-optimized portfolio credentials
 */

export const STORAGE_BUILDVERSE_PROJECTS_KEY = 'lumixora_buildverse_student_projects';

export const BUILDVERSE_PROJECT_TIERS = [
  {
    tierId: 'foundation',
    tierTitle: 'Level 1: Foundations (Mini-Projects)',
    targetYear: 'Year 1 (Explorer)',
    description: 'Learn the fundamentals of I/O, algorithmic logic, and clean code by building working tools from scratch.',
    projects: [
      {
        id: 'p1_cli_calc',
        title: 'Precision CLI Math & Unit Evaluation Engine',
        category: 'Systems & Algorithms',
        techStack: ['C', 'C++', 'Make', 'Git'],
        estimatedHours: 8,
        difficulty: 'Beginner',
        problemStatement: 'Build a command-line calculator that parses arithmetic strings, respects operator precedence (PEMDAS) using Dijkstra’s Shunting-yard algorithm, and detects division by zero.',
        architectureDiagram: 'Input String -> Lexer Tokenizer -> Shunting-Yard AST -> Stack Evaluator -> Result Buffer',
        milestones: [
          { id: 'm1', title: 'Tokenize string into operators (+, -, *, /) and operands', completed: true },
          { id: 'm2', title: 'Implement Postfix (Reverse Polish Notation) stack converter', completed: true },
          { id: 'm3', title: 'Evaluate RPN expression with float precision and error guards', completed: false },
          { id: 'm4', title: 'Write unit tests in Makefile and publish to GitHub repository', completed: false }
        ],
        resumeBullet: 'Engineered a C-based command-line arithmetic evaluator using Dijkstra’s Shunting-Yard algorithm; handled arbitrary expression tokenization with 100% test coverage.',
        verifiedBadge: 'CLI Systems Builder 🛡️'
      },
      {
        id: 'p2_weather_dashboard',
        title: 'Telemetry Weather & Air Quality Dashboard',
        category: 'Web & API Integration',
        techStack: ['JavaScript', 'HTML5', 'CSS3', 'OpenWeather API'],
        estimatedHours: 12,
        difficulty: 'Beginner',
        problemStatement: 'Develop a responsive, zero-dependency web interface that consumes RESTful weather and air quality APIs, visualizes multi-day forecasts, and caches user geolocation in localStorage.',
        architectureDiagram: 'Browser Geolocation -> Fetch Async Request -> OpenWeather REST API -> JSON Normalizer -> Dynamic DOM Render',
        milestones: [
          { id: 'm1', title: 'Design responsive CSS grid layout with light/dark theme', completed: true },
          { id: 'm2', title: 'Implement asynchronous fetch wrapper with timeout & error boundary', completed: false },
          { id: 'm3', title: 'Store favorite cities in localStorage with instant rehydration', completed: false },
          { id: 'm4', title: 'Deploy live site to Cloudflare Pages or Vercel with GitHub CI', completed: false }
        ],
        resumeBullet: 'Constructed a responsive weather telemetry portal integrating REST endpoints and browser local storage; reduced API round-trips via intelligent client-side caching.',
        verifiedBadge: 'Web API Specialist 🌐'
      }
    ]
  },
  {
    id: 'intermediate',
    tierId: 'builder',
    tierTitle: 'Level 2: Systems & Full-Stack Applications',
    targetYear: 'Year 2 (Builder)',
    description: 'Bridge front-end and back-end by designing relational databases, secure authentication, and REST APIs.',
    projects: [
      {
        id: 'p3_task_kanban',
        title: 'Multi-Tenant Collaborative Kanban & Task Management API',
        category: 'Full-Stack & Cloud',
        techStack: ['TypeScript', 'Node.js', 'PostgreSQL', 'Prisma', 'JWT Auth'],
        estimatedHours: 24,
        difficulty: 'Intermediate',
        problemStatement: 'Design and deploy a multi-user project board backend featuring secure JWT authentication, role-based access control (Admin, Member, Viewer), and optimized relational database queries.',
        architectureDiagram: 'React Client -> Express Router -> Auth Middleware (JWT/Bcrypt) -> Prisma ORM -> PostgreSQL Database Pool',
        milestones: [
          { id: 'm1', title: 'Design PostgreSQL schema with 3NF normalization and foreign keys', completed: false },
          { id: 'm2', title: 'Implement Bcrypt password hashing & JWT token refresh flows', completed: false },
          { id: 'm3', title: 'Create REST endpoints for drag-and-drop column state mutations', completed: false },
          { id: 'm4', title: 'Dockerize application with Docker Compose for database & server', completed: false }
        ],
        resumeBullet: 'Architected a multi-tenant Kanban backend in TypeScript and PostgreSQL; secured 15+ endpoints with JWT authentication and optimized complex relational joins via Prisma.',
        verifiedBadge: 'Full-Stack Developer 🚀'
      }
    ]
  },
  {
    id: 'advanced',
    tierId: 'specialist',
    tierTitle: 'Level 3: Distributed Systems & AI Integration',
    targetYear: 'Year 3 (Specialist)',
    description: 'Solve real-world scale challenges with asynchronous messaging, real-time WebSockets, and Retrieval-Augmented Generation (RAG).',
    projects: [
      {
        id: 'p4_enterprise_rag',
        title: 'Autonomous Enterprise Document RAG Agent with Vector Search',
        category: 'Artificial Intelligence & Systems',
        techStack: ['Python', 'FastAPI', 'LangChain', 'ChromaDB', 'Ollama / Gemini API'],
        estimatedHours: 35,
        difficulty: 'Advanced',
        problemStatement: 'Build a production-grade Retrieval-Augmented Generation pipeline that ingests PDF corporate policies, extracts semantic chunk embeddings, indexes them in a vector database, and grounds LLM responses with source citations.',
        architectureDiagram: 'PDF Documents -> PyPDF / Chunking Engine -> Embedding Model -> ChromaDB Vector Store -> Top-K Semantic Similarity Search -> Prompt Augmentation -> LLM Inference',
        milestones: [
          { id: 'm1', title: 'Build intelligent chunking pipeline with recursive text splitter', completed: false },
          { id: 'm2', title: 'Generate high-dimensional embeddings and index in vector database', completed: false },
          { id: 'm3', title: 'Implement cosine similarity retrieval with dynamic threshold filter', completed: false },
          { id: 'm4', title: 'Stream responses with source document verification and latency metrics', completed: false }
        ],
        resumeBullet: 'Developed an autonomous Enterprise RAG Agent in Python and FastAPI; indexed 500+ document pages in ChromaDB vector store, achieving sub-200ms semantic retrieval with verified source grounding.',
        verifiedBadge: 'AI Systems Architect 🧠'
      }
    ]
  },
  {
    id: 'flagship',
    tierId: 'professional',
    tierTitle: 'Level 4: Flagship Production Systems',
    targetYear: 'Year 4 (Professional / Tier-1 Ready)',
    description: 'Build portfolio-defining capstone applications that prove senior engineering capability to Tier-1 recruiters.',
    projects: [
      {
        id: 'p5_distributed_rate_limiter',
        title: 'High-Throughput Distributed Rate Limiter & Reverse Proxy',
        category: 'Distributed Systems & Cloud',
        techStack: ['Go', 'Redis', 'Docker', 'Prometheus', 'Grafana'],
        estimatedHours: 45,
        difficulty: 'Expert',
        problemStatement: 'Architect a distributed sliding-window log rate limiter capable of handling 50,000 requests/sec across microservices, mitigating DDoS attacks and protecting backend servers.',
        architectureDiagram: 'Client Traffic -> High-Performance Reverse Proxy (Go) -> Sliding Window Log (Redis Cluster) -> Allow / 429 Throttle -> Microservices Pool -> Prometheus Telemetry',
        milestones: [
          { id: 'm1', title: 'Implement sliding window log algorithm using Redis transactions', completed: false },
          { id: 'm2', title: 'Build high-concurrency Go proxy utilizing Goroutine worker pools', completed: false },
          { id: 'm3', title: 'Stress test using k6/Apache Bench at 50,000 req/sec benchmark', completed: false },
          { id: 'm4', title: 'Expose Prometheus metrics for P99 latency and throttle counts', completed: false }
        ],
        resumeBullet: 'Built a production distributed rate limiter in Go and Redis handling 50,000+ req/sec with P99 latency under 2ms; protected microservice APIs via sliding window log throttling.',
        verifiedBadge: 'Senior Systems Engineer 🏆'
      }
    ]
  }
];

/**
 * Get stored projects or initialize from templates
 */
export function getStoredBuildverseProjects() {
  if (typeof window === 'undefined') return BUILDVERSE_PROJECT_TIERS;
  try {
    const raw = localStorage.getItem(STORAGE_BUILDVERSE_PROJECTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return BUILDVERSE_PROJECT_TIERS;
}

/**
 * Toggle a project milestone completion state
 */
export function toggleProjectMilestone(projectId, milestoneId) {
  if (typeof window === 'undefined') return;
  try {
    const tiers = getStoredBuildverseProjects();
    tiers.forEach(tier => {
      tier.projects.forEach(p => {
        if (p.id === projectId) {
          const m = p.milestones.find(item => item.id === milestoneId);
          if (m) m.completed = !m.completed;
        }
      });
    });
    localStorage.setItem(STORAGE_BUILDVERSE_PROJECTS_KEY, JSON.stringify(tiers));
    window.dispatchEvent(new CustomEvent('lumixora_buildverse_updated', { detail: tiers }));
  } catch (e) {}
}
