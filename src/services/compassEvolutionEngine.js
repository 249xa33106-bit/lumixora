/**
 * compassEvolutionEngine.js
 * Lumixora Compass™ — Central Student Intelligence & 4-Year Evolution Engine
 * 
 * Unifies all Lumixora portals into a structured, personalized, four-year student journey.
 * Connects Academics, Programming Academy, System Design, Projects, and Tier-1 Placement.
 */

export const STORAGE_COMPASS_PROFILE_KEY = 'lumixora_compass_student_profile';
export const STORAGE_COMPASS_MISSIONS_KEY = 'lumixora_compass_daily_missions';
export const STORAGE_COMPASS_SKILL_MASTERY_KEY = 'lumixora_compass_skill_mastery';

// ─── LOCAL STORAGE & STATE MANAGEMENT HELPERS (HOISTED FOR SAFE INITIALIZATION) ──
export function getStoredCompassProfile(user) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_COMPASS_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.targetRole) return parsed;
    }
  } catch (e) {}

  // Fallback defaults derived from user object
  return {
    year: user?.year || user?.yearOfStudy || 'Year 1',
    branch: user?.department || user?.branch || 'CSE',
    experienceLevel: 'basics', // 'none' | 'basics' | 'projects' | 'advanced'
    targetRole: 'ai_ml',
    dailyMinutes: 45,
    onboardingCompleted: false,
    startedAt: new Date().toISOString()
  };
}

export function saveStoredCompassProfile(profile) {
  if (typeof window === 'undefined' || !profile) return;
  try {
    localStorage.setItem(STORAGE_COMPASS_PROFILE_KEY, JSON.stringify(profile));
    window.dispatchEvent(new CustomEvent('lumixora_compass_profile_updated', { detail: profile }));
  } catch (e) {
    console.warn('Failed to save compass profile:', e);
  }
}

export function getStoredDailyMissions(profile) {
  if (typeof window === 'undefined') return (typeof generateDefaultDailyMissions === 'function' ? generateDefaultDailyMissions(profile) : []);
  try {
    const raw = localStorage.getItem(STORAGE_COMPASS_MISSIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}

  const defaults = typeof generateDefaultDailyMissions === 'function' ? generateDefaultDailyMissions(profile) : [];
  try {
    localStorage.setItem(STORAGE_COMPASS_MISSIONS_KEY, JSON.stringify(defaults));
  } catch (e) {}
  return defaults;
}

export function toggleStoredDailyMission(missionId) {
  if (typeof window === 'undefined') return [];
  try {
    const current = JSON.parse(localStorage.getItem(STORAGE_COMPASS_MISSIONS_KEY) || '[]');
    const updated = current.map(m => m.id === missionId ? { ...m, completed: !m.completed } : m);
    localStorage.setItem(STORAGE_COMPASS_MISSIONS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('lumixora_compass_missions_updated', { detail: updated }));
    return updated;
  } catch (e) {
    return [];
  }
}

export function getStoredSkillMastery() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_COMPASS_SKILL_MASTERY_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}

  // Initial defaults
  return {
    comp_thinking: 'mastered',
    c_programming: 'learning',
    python_fundamentals: 'learning',
    git_github: 'upcoming',
    math_for_cs: 'upcoming',
    comm_english: 'mastered'
  };
}

export function updateStoredSkillMastery(skillId, newStatus) {
  if (typeof window === 'undefined') return {};
  try {
    const current = getStoredSkillMastery();
    current[skillId] = newStatus; // 'mastered' | 'learning' | 'upcoming'
    localStorage.setItem(STORAGE_COMPASS_SKILL_MASTERY_KEY, JSON.stringify(current));
    window.dispatchEvent(new CustomEvent('lumixora_compass_skills_updated', { detail: current }));
    return current;
  } catch (e) {
    return {};
  }
}

// ─── 1. CAREER DNA & SPECIALIZATION PATHWAYS ─────────────────────────────────
export const CAREER_ROLES = [
  {
    id: 'ai_ml',
    title: 'AI / Machine Learning Engineer',
    category: 'Advanced Intelligence',
    description: 'Master neural networks, deep learning, PyTorch, LLM agents, and deploy production inference pipelines.',
    accentColor: '#8B5CF6',
    recommendedBranches: ['CSM', 'CSE', 'CSD', 'IT', 'ECE'],
    foundationLanguages: ['Python', 'C++', 'SQL'],
    startingSalaryRange: '₹12 LPA – ₹28 LPA',
    targetCompanies: ['Google DeepMind', 'Microsoft Azure AI', 'NVIDIA', 'OpenAI Ecosystem', 'Swiggy AI']
  },
  {
    id: 'fullstack',
    title: 'Full Stack Software Architect',
    category: 'Product Engineering',
    description: 'Design distributed web architectures, high-concurrency microservices, TypeScript, Next.js, and cloud backends.',
    accentColor: '#3B82F6',
    recommendedBranches: ['CSE', 'IT', 'CSM', 'CSD', 'ECE'],
    foundationLanguages: ['JavaScript', 'TypeScript', 'Python', 'SQL', 'Go'],
    startingSalaryRange: '₹10 LPA – ₹24 LPA',
    targetCompanies: ['Amazon', 'Cisco', 'Uber', 'Atlassian', 'Flipkart', 'Stripe']
  },
  {
    id: 'devops_cloud',
    title: 'Cloud & DevOps Platform Engineer',
    category: 'Infrastructure & SRE',
    description: 'Automate CI/CD pipelines, container orchestration with Kubernetes, Terraform IaC, AWS/GCP, and zero-downtime reliability.',
    accentColor: '#06B6D4',
    recommendedBranches: ['CSE', 'IT', 'ECE', 'EEE'],
    foundationLanguages: ['Go', 'Python', 'Bash', 'YAML'],
    startingSalaryRange: '₹9 LPA – ₹22 LPA',
    targetCompanies: ['Cisco Cloud', 'AWS', 'Red Hat', 'Salesforce', 'CrowdStrike']
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity & Ethical Hacker',
    category: 'Security & Defense',
    description: 'Defend enterprise infrastructure, perform penetration testing, reverse engineering, cryptographic audits, and DevSecOps.',
    accentColor: '#EF4444',
    recommendedBranches: ['CSE', 'IT', 'ECE', 'EEE'],
    foundationLanguages: ['C', 'Python', 'Bash', 'Rust'],
    startingSalaryRange: '₹10 LPA – ₹24 LPA',
    targetCompanies: ['Palo Alto Networks', 'Fortinet', 'Qualys', 'Cisco Security', 'Govt Defense']
  },
  {
    id: 'data_science',
    title: 'Data Scientist & Analytics Engineer',
    category: 'Data Intelligence',
    description: 'Transform complex big data into predictive intelligence, statistical modeling, feature engineering, and executive dashboards.',
    accentColor: '#F59E0B',
    recommendedBranches: ['CSD', 'CSM', 'CSE', 'IT', 'ECE'],
    foundationLanguages: ['Python', 'R', 'SQL'],
    startingSalaryRange: '₹9 LPA – ₹20 LPA',
    targetCompanies: ['Fractal Analytics', 'Mu Sigma', 'JPMorgan Chase', 'American Express']
  },
  {
    id: 'mobile_dev',
    title: 'Mobile Application Engineer',
    category: 'Client Platforms',
    description: 'Build native 60+ FPS iOS and Android applications using Flutter, React Native, Kotlin, and swift UI.',
    accentColor: '#10B981',
    recommendedBranches: ['CSE', 'IT', 'ECE'],
    foundationLanguages: ['Dart', 'Kotlin', 'TypeScript', 'Swift'],
    startingSalaryRange: '₹8 LPA – ₹18 LPA',
    targetCompanies: ['Cred', 'PhonePe', 'Zomato', 'Swiggy', 'Duolingo']
  },
  {
    id: 'embedded_robotics',
    title: 'Embedded Systems & Robotics (IoT)',
    category: 'Hardware & Edge Systems',
    description: 'Program microcontrollers (ARM, ESP32, STM32), real-time operating systems (RTOS), ROS2, and autonomous drone systems.',
    accentColor: '#EC4899',
    recommendedBranches: ['ECE', 'EEE', 'Mechanical', 'CSE'],
    foundationLanguages: ['C', 'C++', 'Python', 'Rust'],
    startingSalaryRange: '₹8 LPA – ₹20 LPA',
    targetCompanies: ['Texas Instruments', 'Qualcomm', 'Bosch', 'Tesla', 'Ather Energy']
  },
  {
    id: 'core_engineering',
    title: 'Core Systems & VLSI / CAD Specialist',
    category: 'Physical & Silicon Tech',
    description: 'ASIC/FPGA architecture, Verilog/VHDL logic design, MATLAB signal analysis, EV powertrain, and finite element modeling.',
    accentColor: '#6366F1',
    recommendedBranches: ['ECE', 'EEE', 'Mechanical', 'Civil'],
    foundationLanguages: ['Verilog', 'C++', 'MATLAB', 'Python'],
    startingSalaryRange: '₹8 LPA – ₹22 LPA',
    targetCompanies: ['Intel', 'NVIDIA Silicon', 'AMD', 'L&T', 'Tata Motors EV']
  },
  {
    id: 'discovery',
    title: '14-Day Career Discovery Program',
    category: 'Exploration & Guidance',
    description: 'For scholars in Year 1 or unsure of their path: experience hands-on micro-projects across Web, AI, Embedded, and Cloud before locking in.',
    accentColor: '#EAB308',
    recommendedBranches: ['All Branches'],
    foundationLanguages: ['Python', 'C'],
    startingSalaryRange: 'Discover your passion',
    targetCompanies: ['Top Product & Research Incubators']
  }
];

// ─── 2. SKILL GENOME™ PREREQUISITE GRAPH ────────────────────────────────────
export const SKILL_GENOME = [
  // Year 1: Foundations
  {
    id: 'comp_thinking',
    name: 'Computational Thinking & Algorithms',
    category: 'Foundation',
    phase: 'Year 1',
    semester: 1,
    prerequisites: [],
    estimatedHours: 18,
    importance: 'Mandatory',
    featureTool: 'boloclass',
    toolLabel: 'BoloClass Socratic Audio',
    description: 'Decompose problems into algorithmic steps, state diagrams, and flow control logic.'
  },
  {
    id: 'c_programming',
    name: 'C Programming & Memory Basics',
    category: 'Programming',
    phase: 'Year 1',
    semester: 1,
    prerequisites: ['comp_thinking'],
    estimatedHours: 35,
    importance: 'Mandatory',
    featureTool: 'coding-practice',
    toolLabel: 'Code Arena & Foundationverse',
    description: 'Variables, pointers, stack/heap allocation, dynamic memory management, and binary operations.'
  },
  {
    id: 'python_fundamentals',
    name: 'Python for Engineers & Automations',
    category: 'Programming',
    phase: 'Year 1',
    semester: 1,
    prerequisites: ['comp_thinking'],
    estimatedHours: 30,
    importance: 'Mandatory',
    featureTool: 'coding-practice',
    toolLabel: 'Code Arena & Foundationverse',
    description: 'Pythonic syntax, list comprehensions, standard libraries, scripting, and unit tests.'
  },
  {
    id: 'git_github',
    name: 'Git Version Control & Terminal Literacy',
    category: 'Engineering Tooling',
    phase: 'Year 1',
    semester: 2,
    prerequisites: ['c_programming'],
    estimatedHours: 15,
    importance: 'Essential',
    featureTool: 'code-cinema',
    toolLabel: 'CodeCinema 35mm Git Trees',
    description: 'Branching strategies, merge conflicts, pull requests, conventional commits, and Bash mastery.'
  },
  {
    id: 'math_for_cs',
    name: 'Discrete Mathematics & Linear Algebra',
    category: 'Theory',
    phase: 'Year 1',
    semester: 2,
    prerequisites: ['comp_thinking'],
    estimatedHours: 40,
    importance: 'Essential',
    featureTool: 'notes',
    toolLabel: 'NotesPlatform & KaTeX Viewer',
    description: 'Matrix algebra, eigen vectors, propositional calculus, graphs, and probability distributions.'
  },
  {
    id: 'comm_english',
    name: 'Professional Communication & GD',
    category: 'Soft Skills',
    phase: 'Year 1',
    semester: 2,
    prerequisites: [],
    estimatedHours: 20,
    importance: 'Essential',
    featureTool: 'speakverse',
    toolLabel: 'SpeakVerse AI Fluency',
    description: 'CEFR-graded professional speaking, articulation, campus group discussions, and technical pitches.'
  },

  // Year 2: Technical Acceleration & Builder
  {
    id: 'dsa_core',
    name: 'Data Structures (Arrays, Trees, Graphs)',
    category: 'Core Computer Science',
    phase: 'Year 2',
    semester: 3,
    prerequisites: ['c_programming', 'python_fundamentals'],
    estimatedHours: 75,
    importance: 'Mandatory',
    featureTool: 'coding-practice',
    toolLabel: 'Code Arena (Top 100 DSA)',
    description: 'Binary trees, heaps, BFS/DFS, graph shortest path, and dynamic programming mastery.'
  },
  {
    id: 'oop_design',
    name: 'Object-Oriented Design & Java/C++',
    category: 'Architecture',
    phase: 'Year 2',
    semester: 3,
    prerequisites: ['c_programming'],
    estimatedHours: 45,
    importance: 'Mandatory',
    featureTool: 'coding-practice',
    toolLabel: 'Code Arena Java Bootcamp',
    description: 'SOLID principles, polymorphism, design patterns (Factory, Singleton, Observer), and clean code.'
  },
  {
    id: 'relational_db',
    name: 'Database Engineering & Advanced SQL',
    category: 'Backend & Data',
    phase: 'Year 2',
    semester: 3,
    prerequisites: ['math_for_cs'],
    estimatedHours: 35,
    importance: 'Mandatory',
    featureTool: 'code-cinema',
    toolLabel: 'CodeCinema Relational Engines',
    description: 'ACID transactions, indexing, B-Trees, normalization, complex joins, and query optimization.'
  },
  {
    id: 'web_apis',
    name: 'Full Stack Web & REST API Architecture',
    category: 'Product Engineering',
    phase: 'Year 2',
    semester: 4,
    prerequisites: ['git_github', 'relational_db'],
    estimatedHours: 60,
    importance: 'Role-Specific',
    featureTool: 'projects',
    toolLabel: 'Buildverse Project Showcase',
    description: 'HTTP protocols, RESTful endpoints, JWT auth, WebSockets, Next.js, and state management.'
  },
  {
    id: 'ml_foundations',
    name: 'Applied Machine Learning & SciPy',
    category: 'AI & Data',
    phase: 'Year 2',
    semester: 4,
    prerequisites: ['python_fundamentals', 'math_for_cs'],
    estimatedHours: 65,
    importance: 'Role-Specific',
    featureTool: 'simulations',
    toolLabel: 'Simulation Portal & Code Arena',
    description: 'Supervised/unsupervised algorithms, gradient descent, loss functions, scikit-learn, and evaluation metrics.'
  },
  {
    id: 'os_networks',
    name: 'Operating Systems & Computer Networks',
    category: 'Core Computer Science',
    phase: 'Year 2',
    semester: 4,
    prerequisites: ['c_programming'],
    estimatedHours: 50,
    importance: 'Mandatory',
    featureTool: 'notes',
    toolLabel: 'NotesPlatform & Exam Predictor',
    description: 'Processes, threads, locks, deadlocks, virtual memory, TCP/IP, DNS, and socket programming.'
  },

  // Year 3: Specialist & Industry Capable
  {
    id: 'system_design_lld',
    name: 'Low-Level System Design (LLD)',
    category: 'Architecture',
    phase: 'Year 3',
    semester: 5,
    prerequisites: ['oop_design', 'dsa_core'],
    estimatedHours: 55,
    importance: 'Tier-1 Requirement',
    featureTool: 'interview',
    toolLabel: 'AI Mock Interview Room',
    description: 'Design Parking Lot, Rate Limiter, Splitwise, and Elevator System with clean UML and code.'
  },
  {
    id: 'system_design_hld',
    name: 'High-Level Distributed Systems (HLD)',
    category: 'Architecture',
    phase: 'Year 3',
    semester: 5,
    prerequisites: ['os_networks', 'relational_db'],
    estimatedHours: 60,
    importance: 'Tier-1 Requirement',
    featureTool: 'code-cinema',
    toolLabel: 'CodeCinema 35mm Distributed Stage',
    description: 'Load balancers, CDN, caching strategies, CAP theorem, database sharding, and message queues.'
  },
  {
    id: 'deep_learning_nlp',
    name: 'Deep Learning, PyTorch & LLM Architectures',
    category: 'Advanced AI',
    phase: 'Year 3',
    semester: 5,
    prerequisites: ['ml_foundations'],
    estimatedHours: 70,
    importance: 'Role-Specific',
    featureTool: 'projects',
    toolLabel: 'Buildverse AI Portfolio',
    description: 'Convolutional nets, Transformers, Attention mechanisms, fine-tuning LLMs, and RAG architectures.'
  },
  {
    id: 'cloud_containers',
    name: 'Docker, Kubernetes & Cloud Native Deployments',
    category: 'DevOps & Cloud',
    phase: 'Year 3',
    semester: 6,
    prerequisites: ['web_apis'],
    estimatedHours: 45,
    importance: 'Essential',
    featureTool: 'internships',
    toolLabel: 'Internship Portal & Proof-of-Skill',
    description: 'Docker multi-stage builds, Pods, Helm charts, CI/CD with GitHub Actions, and cloud hosting.'
  },
  {
    id: 'flagship_project',
    name: 'Industry Capstone Flagship Project',
    category: 'Practical Build',
    phase: 'Year 3',
    semester: 6,
    prerequisites: ['web_apis', 'git_github'],
    estimatedHours: 90,
    importance: 'Mandatory',
    featureTool: 'certificates',
    toolLabel: 'Proof-of-Skill Blockchain Badges',
    description: 'End-to-end production software with real users, payment gateways, CI/CD, and verified commits.'
  },

  // Year 4: Professional & Career Launch
  {
    id: 'ats_resume_tuning',
    name: 'ATS Keyword Resume Architecture',
    category: 'Placement',
    phase: 'Year 4',
    semester: 7,
    prerequisites: ['flagship_project'],
    estimatedHours: 15,
    importance: 'Mandatory',
    featureTool: 'resume',
    toolLabel: 'ATS Resume Creator & PDF Dossier',
    description: 'Format bullet points with action-result metrics, achieve 90+ ATS pass score, and tailor per job.'
  },
  {
    id: 'tier1_mock_rounds',
    name: 'Tier-1 Product Company Mock Interview Drills',
    category: 'Placement',
    phase: 'Year 4',
    semester: 7,
    prerequisites: ['system_design_lld', 'dsa_core'],
    estimatedHours: 40,
    importance: 'Mandatory',
    featureTool: 'interview',
    toolLabel: 'AI Mock Interview Room',
    description: 'Real-time live coding rounds, behavioral STAR stories, and senior architect feedback.'
  },
  {
    id: 'autonomous_radar',
    name: 'Autonomous Placement Commander Telemetry',
    category: 'Placement',
    phase: 'Year 4',
    semester: 8,
    prerequisites: ['tier1_mock_rounds', 'ats_resume_tuning'],
    estimatedHours: 25,
    importance: 'Mandatory',
    featureTool: 'ai-commander',
    toolLabel: 'Lumixora Placement Commander',
    description: 'Track campus drive eligibility, solve company-specific past papers, and accept offers.'
  }
];

// ─── 3. FOUNDATIONVERSE — PROGRAMMING ACADEMY CURRICULUM ────────────────────
export const FOUNDATIONVERSE_COURSES = [
  {
    id: 'c_mastery',
    language: 'C Language',
    icon: '💻',
    level: 'Absolute Beginner to Systems',
    totalLessons: 18,
    estimatedWeeks: 4,
    description: 'The foundation of all computing. Understand variables, control flow, pointers, memory models, and structs.',
    recommendedFor: ['Year 1 Scholars', 'Embedded / Robotics', 'Core CSE & ECE'],
    modules: [
      {
        id: 'c_mod_1',
        title: 'Module 1: Hello World, Variables & Types',
        cycleStep: 'Learn',
        description: 'Understand how source code translates to binary machine instructions.',
        featureLink: 'boloclass',
        codeSnippet: `#include <stdio.h>\n\nint main() {\n    printf("Welcome to Lumixora Foundationverse!\\n");\n    return 0;\n}`,
        practiceProblemId: 'c-basics-1'
      },
      {
        id: 'c_mod_2',
        title: 'Module 2: Pointers, Memory Addresses & References',
        cycleStep: 'Visualize',
        description: 'Watch stack memory allocation and address dereferencing unfold in 3D.',
        featureLink: 'code-cinema',
        codeSnippet: `int num = 42;\nint *ptr = &num;\nprintf("Value: %d | Address: %p\\n", *ptr, ptr);`,
        practiceProblemId: 'c-pointers-1'
      },
      {
        id: 'c_mod_3',
        title: 'Module 3: Dynamic Memory Allocation (malloc & free)',
        cycleStep: 'Write Code',
        description: 'Allocate heap memory dynamically and prevent memory leaks.',
        featureLink: 'coding-practice',
        codeSnippet: `int *arr = (int *)malloc(5 * sizeof(int));\n// Always remember to free!\nfree(arr);`,
        practiceProblemId: 'c-heap-alloc'
      },
      {
        id: 'c_mod_4',
        title: 'Module 4: Structs, Linked Lists & Build Lab',
        cycleStep: 'Build',
        description: 'Build an in-memory student database node using linked lists.',
        featureLink: 'projects',
        codeSnippet: `struct StudentNode {\n    char name[50];\n    float gpa;\n    struct StudentNode *next;\n};`,
        practiceProblemId: 'c-mini-project'
      }
    ]
  },
  {
    id: 'python_mastery',
    language: 'Python',
    icon: '🐍',
    level: 'Zero to Production & AI',
    totalLessons: 24,
    estimatedWeeks: 5,
    description: 'The lingua franca of Modern AI, Web backends, and Data Science. Fast, intuitive, and expressive.',
    recommendedFor: ['AI/ML Track', 'Data Science', 'Automation', 'Year 1 & 2'],
    modules: [
      {
        id: 'py_mod_1',
        title: 'Module 1: Python Fundamentals & Data Structures',
        cycleStep: 'Learn',
        description: 'Lists, dictionaries, sets, tuples, and clean pythonic syntax.',
        featureLink: 'boloclass',
        codeSnippet: `def compute_readiness(score, total):\n    return round((score / total) * 100, 2)\n\nprint(f"Readiness: {compute_readiness(88, 100)}%")`,
        practiceProblemId: 'py-basics'
      },
      {
        id: 'py_mod_2',
        title: 'Module 2: Object-Oriented Python & Decorators',
        cycleStep: 'Write Code',
        description: 'Dunder methods, class inheritance, generators, and function decorators.',
        featureLink: 'coding-practice',
        codeSnippet: `class Scholar:\n    def __init__(self, name, track):\n        self.name = name\n        self.track = track\n\n    def __repr__(self):\n        return f"Scholar({self.name}, {self.track})"`,
        practiceProblemId: 'py-classes'
      },
      {
        id: 'py_mod_3',
        title: 'Module 3: NumPy, Pandas & Vectorized Computation',
        cycleStep: 'Practice',
        description: 'Manipulate high-dimensional matrix arrays without slow Python loops.',
        featureLink: 'coding-practice',
        codeSnippet: `import numpy as np\narr = np.array([1, 2, 3, 4, 5])\nprint("Mean:", arr.mean())`,
        practiceProblemId: 'py-numpy-1'
      },
      {
        id: 'py_mod_4',
        title: 'Module 4: Machine Learning Pipeline from Scratch',
        cycleStep: 'Build',
        description: 'Build a placement salary predictor using linear regression and scikit-learn.',
        featureLink: 'projects',
        codeSnippet: `from sklearn.linear_model import LinearRegression\nmodel = LinearRegression()\n# Train and predict placement offer`,
        practiceProblemId: 'py-ml-project'
      }
    ]
  },
  {
    id: 'java_mastery',
    language: 'Java & OOP',
    icon: '☕',
    level: 'Core to Enterprise SDE',
    totalLessons: 22,
    estimatedWeeks: 6,
    description: 'Strict, robust, and enterprise-grade. Essential for Amazon, Google, and Tier-1 product campus interviews.',
    recommendedFor: ['Full Stack SDE', 'MNC Placement', 'High-Concurrence Systems'],
    modules: [
      {
        id: 'java_mod_1',
        title: 'Module 1: JVM Architecture & Bytecode Execution',
        cycleStep: 'Visualize',
        description: 'Understand how the Java Virtual Machine compiles and optimizes bytecodes.',
        featureLink: 'code-cinema',
        codeSnippet: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("JVM Ready.");\n    }\n}`,
        practiceProblemId: 'java-basics'
      },
      {
        id: 'java_mod_2',
        title: 'Module 2: Collections Framework & Generics',
        cycleStep: 'Write Code',
        description: 'Master ArrayList, HashMap, PriorityQueue, and TreeMap under the hood.',
        featureLink: 'coding-practice',
        codeSnippet: `Map<String, Integer> freq = new HashMap<>();\nfreq.put("DSA", 100);`,
        practiceProblemId: 'java-collections'
      },
      {
        id: 'java_mod_3',
        title: 'Module 3: Multithreading & Synchronization',
        cycleStep: 'Debug',
        description: 'Threads, race conditions, synchronized blocks, and ExecutorService.',
        featureLink: 'coding-practice',
        codeSnippet: `ExecutorService executor = Executors.newFixedThreadPool(4);\nexecutor.submit(() -> System.out.println("Worker thread running"));`,
        practiceProblemId: 'java-threads'
      }
    ]
  },
  {
    id: 'cpp_mastery',
    language: 'C++ & STL for DSA',
    icon: '⚡',
    level: 'High Speed Competitive Coding',
    totalLessons: 20,
    estimatedWeeks: 5,
    description: 'Blazing speed, Standard Template Library (STL), and competitive coding dominance.',
    recommendedFor: ['Competitive Coders', 'Game Engines', 'HFT Firms'],
    modules: [
      {
        id: 'cpp_mod_1',
        title: 'Module 1: Fast I/O, References & Modern C++17/20',
        cycleStep: 'Learn',
        description: 'Learn auto, smart pointers, lambda functions, and structured bindings.',
        featureLink: 'boloclass',
        codeSnippet: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios_base::sync_with_stdio(false);\n    cin.tie(NULL);\n    cout << "C++ Fast I/O Active\\n";\n}`,
        practiceProblemId: 'cpp-basics'
      },
      {
        id: 'cpp_mod_2',
        title: 'Module 2: STL Vectors, Maps, and Custom Comparators',
        cycleStep: 'Write Code',
        description: 'Write custom heap comparators and solve LeetCode Hard problems.',
        featureLink: 'coding-practice',
        codeSnippet: `auto cmp = [](pair<int,int> a, pair<int,int> b) {\n    return a.second > b.second;\n};\npriority_queue<pair<int,int>, vector<pair<int,int>>, decltype(cmp)> pq(cmp);`,
        practiceProblemId: 'cpp-stl-cmp'
      }
    ]
  },
  {
    id: 'javascript_mastery',
    language: 'JavaScript & TypeScript',
    icon: '🌐',
    level: 'Zero to Full-Stack Web',
    totalLessons: 20,
    estimatedWeeks: 4,
    description: 'Powers the entire web ecosystem. Async/await, event loop, TypeScript typing, and Next.js full stack.',
    recommendedFor: ['Full Stack Web', 'Frontend & Backend', 'Startup Builders'],
    modules: [
      {
        id: 'js_mod_1',
        title: 'Module 1: Event Loop, Promises & Asynchronous JS',
        cycleStep: 'Visualize',
        description: 'Watch the microtask queue, call stack, and Web APIs interact in CodeCinema.',
        featureLink: 'code-cinema',
        codeSnippet: `async function fetchPlacementTelemetry() {\n    const res = await fetch('/api/radar');\n    const data = await res.json();\n    return data.readiness;\n}`,
        practiceProblemId: 'js-async'
      },
      {
        id: 'js_mod_2',
        title: 'Module 2: TypeScript Generics & Type Safety',
        cycleStep: 'Write Code',
        description: 'Build enterprise-grade type-safe application contracts.',
        featureLink: 'coding-practice',
        codeSnippet: `interface ScholarCandidate<T> {\n    id: string;\n    skills: T[];\n    isReady: boolean;\n}`,
        practiceProblemId: 'ts-generics'
      }
    ]
  },
  {
    id: 'sql_mastery',
    language: 'SQL & Database Architecture',
    icon: '🗄️',
    level: 'Queries to Query Optimizers',
    totalLessons: 16,
    estimatedWeeks: 3,
    description: 'Data is the core of modern business. Window functions, indexing, CTEs, and PostgreSQL mastery.',
    recommendedFor: ['All Branches', 'SDE & Data Science', 'Backend Engineering'],
    modules: [
      {
        id: 'sql_mod_1',
        title: 'Module 1: Complex Joins, Aggregations & Grouping',
        cycleStep: 'Write Code',
        description: 'Write multi-table relational queries with GROUP BY and HAVING clauses.',
        featureLink: 'coding-practice',
        codeSnippet: `SELECT d.department, AVG(s.gpa) as avg_gpa\nFROM students s\nJOIN departments d ON s.dept_id = d.id\nGROUP BY d.department;`,
        practiceProblemId: 'sql-joins'
      },
      {
        id: 'sql_mod_2',
        title: 'Module 2: Window Functions (ROW_NUMBER, RANK, DENSE_RANK)',
        cycleStep: 'Practice',
        description: 'Calculate running totals, percentiles, and top-N ranking per department.',
        featureLink: 'coding-practice',
        codeSnippet: `SELECT student_name, score,\n       DENSE_RANK() OVER(PARTITION BY department ORDER BY score DESC) as rank\nFROM exam_results;`,
        practiceProblemId: 'sql-window'
      }
    ]
  }
];

// ─── 4. FOUR-YEAR SEMESTER EVOLUTION ROADMAP TEMPLATES ─────────────────────────
export function generateFourYearEvolutionRoadmap(profile) {
  const targetRole = CAREER_ROLES.find(r => r.id === profile?.targetRole) || CAREER_ROLES[0];
  const branch = profile?.branch || 'CSE';
  const hoursPerDay = ((profile?.dailyMinutes || 45) / 60).toFixed(1);

  return [
    {
      phaseName: 'Phase I: Explorer',
      year: 1,
      semesters: 'Semesters 1 & 2',
      badge: 'Foundation & Discovery',
      theme: 'Build your computational and analytical foundation',
      milestones: [
        'Master computational logic, memory layout, and C programming fundamentals',
        'Learn Python scripting, automations, and command-line Git version control',
        'Complete 2 to 3 mini-projects (CLI utilities, algorithmic calculators, simple games)',
        'Participate in the 14-day Career Discovery Program to confirm your career target',
        'Build English fluency and CEFR-graded public speaking on SpeakVerse AI'
      ],
      targetOutcomes: '2–3 Mini Projects · GitHub Account Setup · Core Mathematical Foundations',
      recommendedPortals: ['boloclass', 'coding-practice', 'notes', 'speakverse'],
      status: profile?.year === 'Year 1' ? 'in_progress' : (Number(profile?.year?.replace(/\D/g, '')) > 1 ? 'completed' : 'upcoming')
    },
    {
      phaseName: 'Phase II: Builder',
      year: 2,
      semesters: 'Semesters 3 & 4',
      badge: 'Technical Acceleration',
      theme: 'Develop deep technical competence, DSA, and development frameworks',
      milestones: [
        'Complete top 100 Data Structures & Algorithms challenges on Code Arena',
        'Master Object-Oriented Programming (OOP) in Java or C++ with SOLID principles',
        'Learn relational databases, ACID transactions, and advanced SQL querying',
        `Develop role-specific technologies for ${targetRole.title}`,
        'Participate in first 24-hour inter-college hackathon with squad teammates',
        'Maintain academic CGPA > 8.0 with NotesPlatform and Question Predictor'
      ],
      targetOutcomes: '3–5 Full Stack Projects · Active GitHub Activity · Hackathon Participation',
      recommendedPortals: ['coding-practice', 'code-cinema', 'projects', 'hackathons', 'doubts'],
      status: profile?.year === 'Year 2' ? 'in_progress' : (Number(profile?.year?.replace(/\D/g, '')) > 2 ? 'completed' : 'upcoming')
    },
    {
      phaseName: 'Phase III: Specialist',
      year: 3,
      semesters: 'Semesters 5 & 6',
      badge: 'Industry Capability',
      theme: 'Advanced specialization, system design, and competitive internship preparation',
      milestones: [
        'Build high-concurrency Low-Level (LLD) and High-Level (HLD) distributed system designs',
        'Architect an end-to-end industry-grade capstone project deployed on Cloud with CI/CD',
        'Earn Blockchain-verifiable Proof-of-Skill credentials for your professional portfolio',
        'Apply for summer internships via the Lumixora Internship Portal',
        'Perform live peer-to-peer coding sessions and open-source contributions'
      ],
      targetOutcomes: 'Flagship Capstone Project · Verified Credentials · Summer Internship Offer',
      recommendedPortals: ['interview', 'internships', 'certificates', 'ai-commander'],
      status: profile?.year === 'Year 3' ? 'in_progress' : (Number(profile?.year?.replace(/\D/g, '')) > 3 ? 'completed' : 'upcoming')
    },
    {
      phaseName: 'Phase IV: Professional',
      year: 4,
      semesters: 'Semesters 7 & 8',
      badge: 'Career Launch & Sovereign',
      theme: 'Placement mastery, Tier-1 company drives, and high-CTC offer conversion',
      milestones: [
        'Complete 15+ full-length AI Technical and HR Mock Interview simulations',
        'Optimize resume for 95+ ATS score matching target company job descriptions',
        'Solve 50+ company-specific previous placement papers and diagnostic drills',
        'Track daily campus recruitment drives through Lumixora Placement Commander',
        'Convert Tier-1 product offers and assist junior scholars as a certified mentor'
      ],
      targetOutcomes: 'Verified Skill Dossier · Tier-1 Product Placement (₹10L–₹24L+) · Career Launch',
      recommendedPortals: ['ai-commander', 'interview', 'resume', 'previous-papers'],
      status: profile?.year === 'Year 4' ? 'in_progress' : 'upcoming'
    }
  ];
}

// ─── 5. DAILY MISSIONS ENGINE ────────────────────────────────────────────────
export function generateDefaultDailyMissions(profile) {
  const targetRole = CAREER_ROLES.find(r => r.id === profile?.targetRole) || CAREER_ROLES[0];
  const yearNum = Number(profile?.year?.replace(/\D/g, '')) || 1;

  if (yearNum === 1) {
    return [
      {
        id: 'mission_1',
        title: 'Learn Pointers & Memory Visualization',
        description: 'Complete Module 2 of C Programming in Foundationverse with 3D memory breakdown.',
        category: 'Learning',
        timeEstimateMin: 20,
        xpReward: 30,
        portal: 'coding-practice',
        portalLabel: 'Foundationverse',
        completed: false
      },
      {
        id: 'mission_2',
        title: 'Solve 2 Code Arena Array Problems',
        description: 'Practice array traversal and element frequency counter on Judge0 compiler.',
        category: 'Practice',
        timeEstimateMin: 25,
        xpReward: 40,
        portal: 'coding-practice',
        portalLabel: 'Code Arena',
        completed: false
      },
      {
        id: 'mission_3',
        title: 'SpeakVerse 5-Minute Speech Drill',
        description: 'Practice CEFR professional self-introduction and receive live fluency feedback.',
        category: 'Communication',
        timeEstimateMin: 10,
        xpReward: 20,
        portal: 'speakverse',
        portalLabel: 'SpeakVerse AI',
        completed: false
      },
      {
        id: 'mission_4',
        title: 'Ask Lumina AI Mentor a Doubt',
        description: 'Discuss time complexity of linear vs binary search with your 3D photorealistic mentor.',
        category: 'Mentorship',
        timeEstimateMin: 15,
        xpReward: 25,
        portal: 'mentor',
        portalLabel: 'Lumina 3D Mentor',
        completed: false
      }
    ];
  } else if (yearNum === 2) {
    return [
      {
        id: 'mission_1',
        title: 'Binary Tree Level Order Traversal',
        description: 'Implement BFS traversal with Queue data structure on Code Arena.',
        category: 'DSA Mastery',
        timeEstimateMin: 30,
        xpReward: 50,
        portal: 'coding-practice',
        portalLabel: 'Code Arena',
        completed: false
      },
      {
        id: 'mission_2',
        title: 'CodeCinema: Redis In-Memory Caching',
        description: 'Watch the 35mm optical breakdown of how Redis stores key-value pairs in RAM.',
        category: 'Architecture',
        timeEstimateMin: 15,
        xpReward: 30,
        portal: 'code-cinema',
        portalLabel: 'CodeCinema',
        completed: false
      },
      {
        id: 'mission_3',
        title: 'Write SQL Window Query with RANK()',
        description: 'Solve the departmental top-earner challenge in database lab.',
        category: 'Database',
        timeEstimateMin: 20,
        xpReward: 35,
        portal: 'coding-practice',
        portalLabel: 'Foundationverse SQL',
        completed: false
      },
      {
        id: 'mission_4',
        title: 'Review Semester Exam Important Topics',
        description: 'Check ML question predictor for upcoming university mid-term exams.',
        category: 'Academics',
        timeEstimateMin: 15,
        xpReward: 20,
        portal: 'previous-papers',
        portalLabel: 'Papers Predictor',
        completed: false
      }
    ];
  } else {
    return [
      {
        id: 'mission_1',
        title: 'Low-Level Design: Rate Limiter',
        description: 'Design token-bucket rate limiter algorithm in Java/Python with unit tests.',
        category: 'System Design',
        timeEstimateMin: 35,
        xpReward: 60,
        portal: 'coding-practice',
        portalLabel: 'Code Arena LLD',
        completed: false
      },
      {
        id: 'mission_2',
        title: 'AI Mock Technical Interview Simulation',
        description: 'Conduct a 20-minute voice coding interview on Graph Shortest Path algorithms.',
        category: 'Interview Drill',
        timeEstimateMin: 25,
        xpReward: 50,
        portal: 'interview',
        portalLabel: 'AI Mock Room',
        completed: false
      },
      {
        id: 'mission_3',
        title: 'ATS Resume Keyword Scan',
        description: `Optimize bullet points for ${targetRole.title} and aim for >90 ATS score.`,
        category: 'Placement',
        timeEstimateMin: 15,
        xpReward: 25,
        portal: 'resume',
        portalLabel: 'Resume Creator',
        completed: false
      },
      {
        id: 'mission_4',
        title: 'Placement Commander Radar Sync',
        description: 'Verify your role readiness score for Google, Cisco, and Swiggy hiring tracks.',
        category: 'Telemetry',
        timeEstimateMin: 10,
        xpReward: 20,
        portal: 'ai-commander',
        portalLabel: 'Placement Commander',
        completed: false
      }
    ];
  }
}

// ─── 6. MULTI-DIMENSIONAL STUDENT READINESS INDEX ───────────────────────────
export function computeStudentReadinessProfile(profile, skillMastery = {}) {
  const targetRole = profile?.targetRole || 'fullstack';
  
  // Weights adjust dynamically based on chosen career pathway
  let weights = {
    dsa: 0.30,
    systemDesign: 0.20,
    projects: 0.25,
    resumeAts: 0.15,
    communication: 0.10
  };

  if (targetRole === 'ai_ml') {
    weights = { dsa: 0.25, systemDesign: 0.15, projects: 0.35, resumeAts: 0.15, communication: 0.10 };
  } else if (targetRole === 'devops_cloud') {
    weights = { dsa: 0.15, systemDesign: 0.30, projects: 0.30, resumeAts: 0.15, communication: 0.10 };
  } else if (targetRole === 'cybersecurity') {
    weights = { dsa: 0.20, systemDesign: 0.25, projects: 0.30, resumeAts: 0.15, communication: 0.10 };
  }

  // Calculate actual progress signals from mastery and mock records
  const masteredCount = Object.values(skillMastery).filter(s => s === 'mastered').length;
  const learningCount = Object.values(skillMastery).filter(s => s === 'learning').length;
  const totalTrackableSkills = 15;

  const dsaScore = Math.min(100, Math.round(((masteredCount * 1.5 + learningCount * 0.5) / totalTrackableSkills) * 100)) || 42;
  const systemDesignScore = Math.min(100, Math.round(dsaScore * 0.85)) || 35;
  const projectsScore = Math.min(100, (profile?.projectsCompleted || 2) * 25) || 50;
  const resumeAtsScore = profile?.atsScore || 78;
  const communicationScore = profile?.fluencyScore || 82;

  const overallReadiness = Math.round(
    dsaScore * weights.dsa +
    systemDesignScore * weights.systemDesign +
    projectsScore * weights.projects +
    resumeAtsScore * weights.resumeAts +
    communicationScore * weights.communication
  );

  return {
    overallReadiness,
    breakdown: [
      { label: 'DSA & Algorithmic Problem Solving', score: dsaScore, weight: Math.round(weights.dsa * 100) + '%' },
      { label: 'System Design & Architectural Patterns', score: systemDesignScore, weight: Math.round(weights.systemDesign * 100) + '%' },
      { label: 'Verified Production Projects & Commits', score: projectsScore, weight: Math.round(weights.projects * 100) + '%' },
      { label: 'ATS Resume Keyword & Formatting Alignment', score: resumeAtsScore, weight: Math.round(weights.resumeAts * 100) + '%' },
      { label: 'Technical & Behavioral Communication (CEFR)', score: communicationScore, weight: Math.round(weights.communication * 100) + '%' }
    ],
    stageLabel: overallReadiness >= 85 ? 'Placement Ready (Sovereign)' : (overallReadiness >= 65 ? 'Industry Capable (Specialist)' : (overallReadiness >= 40 ? 'Active Builder' : 'Foundation Explorer'))
  };
}


