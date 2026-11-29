// Comprehensive Market Intelligence, Company Tracks, and Interview Questions for Career Roadmaps

export const CAREER_MARKET_INTEL = {
  'it-placements': {
    fresherCTC: '₹14.5L – ₹35.0L PA',
    midCTC: '₹35.0L – ₹65.0L PA',
    globalUSD: '$120,000 – $185,000 / yr',
    hiringVelocity: 96, // out of 100
    topCompanies: ['Google', 'Microsoft', 'Amazon', 'Uber', 'CRED', 'Flipkart', 'DE Shaw', 'Razorpay'],
    coreDomains: ['DSA & Optimization', 'System Design (LLD/HLD)', 'Core OS & Networks', 'DBMS & SQL', 'Concurrency'],
    interviewStages: [
      { round: 'Round 1: Online Technical Assessment (OA)', desc: '2 Hard/Medium LeetCode algorithmic problems + 10 CS core MCQs in 90 mins.' },
      { round: 'Round 2: Data Structures & Algorithms', desc: 'Live problem solving on trees, graphs, dynamic programming, and space/time tradeoffs.' },
      { round: 'Round 3: Low-Level Design (LLD)', desc: 'Object-Oriented Design (e.g. Design Parking Lot, Elevator, Cache Eviction, Rate Limiter).' },
      { round: 'Round 4: High-Level System Design (HLD)', desc: 'Scalable distributed architectures, sharding, caching, message queues, and fault tolerance.' },
      { round: 'Round 5: Cultural Fit & Bar Raiser', desc: 'STAR method behavioral evaluation, leadership principles, conflict resolution.' }
    ],
    radarDimensions: [
      { dimension: 'DSA & Algorithms', target: 95, currentOffset: 0.9 },
      { dimension: 'System Design', target: 85, currentOffset: 0.8 },
      { dimension: 'Core CS (OS/CN/DB)', target: 90, currentOffset: 0.85 },
      { dimension: 'Code Cleanliness & OOP', target: 90, currentOffset: 0.88 },
      { dimension: 'Concurrency & Threads', target: 80, currentOffset: 0.75 },
      { dimension: 'Behavioral & STAR', target: 85, currentOffset: 0.82 }
    ],
    interviewQuestions: [
      { company: 'Google', question: 'Implement an LRU Cache with O(1) get and put operations with thread safety.', difficulty: 'Hard', topic: 'Data Structures' },
      { company: 'Amazon', question: 'Find median in a running stream of integers using two heaps.', difficulty: 'Hard', topic: 'Heaps' },
      { company: 'Microsoft', question: 'Detect and remove a loop in a Singly Linked List without using extra memory.', difficulty: 'Medium', topic: 'Linked List' },
      { company: 'Uber', question: 'Design a distributed rate limiter supporting 100,000 requests per second across regional clusters.', difficulty: 'Hard', topic: 'System Design' },
      { company: 'Flipkart', question: 'Trapping Rain Water: calculate how much water it can trap after raining.', difficulty: 'Hard', topic: 'Two Pointers' }
    ]
  },
  'full-stack': {
    fresherCTC: '₹12.0L – ₹28.0L PA',
    midCTC: '₹30.0L – ₹55.0L PA',
    globalUSD: '$110,000 – $170,000 / yr',
    hiringVelocity: 94,
    topCompanies: ['Atlassian', 'Canva', 'Stripe', 'Zomato', 'Swiggy', 'Groww', 'Zepto', 'Vercel'],
    coreDomains: ['React & Next.js', 'Node.js & Go', 'PostgreSQL & Redis', 'Microservices & REST/GraphQL', 'CI/CD & Docker'],
    interviewStages: [
      { round: 'Round 1: Machine Coding / UI Challenge', desc: 'Build an interactive search-as-you-type component with debounce and virtualization in 90 mins.' },
      { round: 'Round 2: Frontend Core & Performance', desc: 'JavaScript event loop, closures, browser rendering pipeline, memory leaks, and SSR vs CSR.' },
      { round: 'Round 3: Backend API Architecture', desc: 'Database schema design, indexing, transaction isolation, JWT auth, and connection pooling.' },
      { round: 'Round 4: Full Stack System Design', desc: 'Real-time collaborative document editing (WebSockets/CRDTs) or scalable e-commerce cart.' }
    ],
    radarDimensions: [
      { dimension: 'Frontend & UI Performance', target: 95, currentOffset: 0.92 },
      { dimension: 'Backend API Design', target: 90, currentOffset: 0.88 },
      { dimension: 'Database & Caching', target: 85, currentOffset: 0.82 },
      { dimension: 'DevOps & Deployment', target: 80, currentOffset: 0.78 },
      { dimension: 'State Management & Async', target: 90, currentOffset: 0.86 },
      { dimension: 'Testing & Security', target: 85, currentOffset: 0.80 }
    ],
    interviewQuestions: [
      { company: 'Atlassian', question: 'Implement a custom virtualized list component in React that renders 1,000,000 rows without DOM lag.', difficulty: 'Hard', topic: 'Frontend' },
      { company: 'Stripe', question: 'Design an idempotent payment webhook receiver handling duplicate and out-of-order payloads.', difficulty: 'Hard', topic: 'Backend' },
      { company: 'Zomato', question: 'Optimize a slow SQL query scanning 50 million orders using composite indexes and partitioning.', difficulty: 'Medium', topic: 'Databases' },
      { company: 'Canva', question: 'Build an undo/redo state manager for canvas operations using Command Pattern and Immer.', difficulty: 'Hard', topic: 'Architecture' }
    ]
  },
  'ai-ml': {
    fresherCTC: '₹18.0L – ₹42.0L PA',
    midCTC: '₹45.0L – ₹90.0L PA',
    globalUSD: '$140,000 – $220,000 / yr',
    hiringVelocity: 98,
    topCompanies: ['OpenAI', 'Google DeepMind', 'Anthropic', 'NVIDIA', 'Cohere', 'Meta AI', 'Microsoft Research', 'Wadhwani AI'],
    coreDomains: ['PyTorch & JAX', 'Transformers & Attention', 'Fine-Tuning & LoRA', 'Vector Databases & RAG', 'MLOps & Triton/vLLM'],
    interviewStages: [
      { round: 'Round 1: Math & ML Foundations', desc: 'Linear algebra, calculus (backprop derivation), probability, and bias-variance tradeoff.' },
      { round: 'Round 2: Deep Learning & PyTorch Live Coding', desc: 'Implement multi-head self-attention or custom loss functions from scratch without torch.nn.' },
      { round: 'Round 3: Large Language Model Systems (LLMOps)', desc: 'KV-caching, quantization (AWQ/GPTQ), continuous batching, and high-throughput serving with vLLM.' },
      { round: 'Round 4: Machine Learning System Design', desc: 'Design a personalized real-time video recommendation system serving 500M daily active users.' }
    ],
    radarDimensions: [
      { dimension: 'Math & Linear Algebra', target: 95, currentOffset: 0.90 },
      { dimension: 'PyTorch & Deep Learning', target: 95, currentOffset: 0.92 },
      { dimension: 'LLM Architectures & RAG', target: 92, currentOffset: 0.88 },
      { dimension: 'MLOps & Inference Serving', target: 88, currentOffset: 0.84 },
      { dimension: 'Data Wrangling & Feature Eng', target: 85, currentOffset: 0.82 },
      { dimension: 'Evaluation & Benchmarks', target: 90, currentOffset: 0.86 }
    ],
    interviewQuestions: [
      { company: 'Google DeepMind', question: 'Derive and code multi-head Scaled Dot-Product Attention from scratch in PyTorch with causal masking.', difficulty: 'Hard', topic: 'Transformers' },
      { company: 'NVIDIA', question: 'Explain how FlashAttention avoids HBM memory bottlenecks using GPU SRAM tiling.', difficulty: 'Hard', topic: 'GPU Systems' },
      { company: 'Anthropic', question: 'How would you detect and prevent hallucinations in a multi-step agentic RAG pipeline?', difficulty: 'Medium', topic: 'GenAI' },
      { company: 'Meta AI', question: 'Implement custom Top-P (nucleus) and Top-K sampling with temperature scaling.', difficulty: 'Medium', topic: 'Sampling' }
    ]
  },
  'cloud-devops': {
    fresherCTC: '₹14.0L – ₹30.0L PA',
    midCTC: '₹32.0L – ₹60.0L PA',
    globalUSD: '$125,000 – $180,000 / yr',
    hiringVelocity: 93,
    topCompanies: ['AWS', 'Cloudflare', 'Microsoft Azure', 'Datadog', 'HashiCorp', 'Red Hat', 'Salesforce'],
    coreDomains: ['Kubernetes & Containers', 'Terraform (IaC)', 'CI/CD Pipelines', 'Linux eBPF & Networking', 'Prometheus & Observability'],
    interviewStages: [
      { round: 'Round 1: Linux Internals & Networking', desc: 'Processes, namespaces, cgroups, file descriptors, iptables, TCP 3-way handshake, and DNS resolution.' },
      { round: 'Round 2: Kubernetes Troubleshooting Scenario', desc: 'Debug CrashLoopBackOff, OOMKilled, ingress controller routing issues, and volume mounts live.' },
      { round: 'Round 3: Infrastructure as Code (IaC)', desc: 'Design resilient multi-region AWS infrastructure using modular Terraform with state locking.' },
      { round: 'Round 4: Chaos Engineering & SRE Design', desc: 'SLI/SLO definition, error budgets, automated rollbacks, and zero-downtime blue/green deployments.' }
    ],
    radarDimensions: [
      { dimension: 'Linux & Systems', target: 95, currentOffset: 0.92 },
      { dimension: 'Kubernetes & Containers', target: 95, currentOffset: 0.90 },
      { dimension: 'Terraform & IaC', target: 90, currentOffset: 0.86 },
      { dimension: 'CI/CD & GitOps', target: 88, currentOffset: 0.85 },
      { dimension: 'Observability & Metrics', target: 85, currentOffset: 0.82 },
      { dimension: 'Cloud Security & IAM', target: 90, currentOffset: 0.88 }
    ],
    interviewQuestions: [
      { company: 'Cloudflare', question: 'How does Linux eBPF allow in-kernel packet filtering without modifying kernel source code?', difficulty: 'Hard', topic: 'Linux' },
      { company: 'AWS', question: 'Design a blue-green zero-downtime deployment pipeline for a high-concurrency microservice on EKS.', difficulty: 'Medium', topic: 'Kubernetes' },
      { company: 'Datadog', question: 'How would you handle a cascading thundering herd problem when cache servers reboot simultaneously?', difficulty: 'Hard', topic: 'SRE' }
    ]
  },
  'cybersecurity': {
    fresherCTC: '₹12.5L – ₹28.0L PA',
    midCTC: '₹30.0L – ₹60.0L PA',
    globalUSD: '$120,000 – $190,000 / yr',
    hiringVelocity: 92,
    topCompanies: ['CrowdStrike', 'Palo Alto Networks', 'Zscaler', 'Fortinet', 'Mandiant', 'Cisco'],
    coreDomains: ['Threat Modeling', 'Web App Pentesting (OWASP Top 10)', 'Zero Trust & Identity', 'Reverse Engineering', 'SIEM & SOC'],
    interviewStages: [
      { round: 'Round 1: Network & OS Security', desc: 'Buffer overflows, TCP/IP attacks, ARP spoofing, TLS/SSL handshakes, and public-key cryptography.' },
      { round: 'Round 2: Web Application Security Assessment', desc: 'Identify and exploit SQL Injection, XSS, SSRF, IDOR, and CSRF vulnerabilities in a live lab.' },
      { round: 'Round 3: Cloud & Active Directory Security', desc: 'Privilege escalation, Kerberoasting, AWS IAM policy misconfigurations, and container breakout.' }
    ],
    radarDimensions: [
      { dimension: 'Network Security', target: 92, currentOffset: 0.88 },
      { dimension: 'Web Penetration Testing', target: 95, currentOffset: 0.92 },
      { dimension: 'Cryptography & PKI', target: 88, currentOffset: 0.84 },
      { dimension: 'Cloud Security & IAM', target: 90, currentOffset: 0.86 },
      { dimension: 'Incident Response & SIEM', target: 85, currentOffset: 0.80 },
      { dimension: 'Reverse Engineering', target: 80, currentOffset: 0.75 }
    ],
    interviewQuestions: [
      { company: 'CrowdStrike', question: 'Explain how Server-Side Request Forgery (SSRF) can be leveraged to extract AWS EC2 IAM metadata.', difficulty: 'Hard', topic: 'Cloud Security' },
      { company: 'Palo Alto Networks', question: 'Differentiate between symmetric and asymmetric encryption handshakes in TLS 1.3 vs TLS 1.2.', difficulty: 'Medium', topic: 'Cryptography' }
    ]
  }
};

export const COMPANY_HIRING_TRACKS = [
  {
    id: 'faang-track',
    name: 'Tier-1 Big Tech & FAANG SDE Track',
    badge: '🏆 Global Standard',
    targetCTC: '₹22L – ₹48L PA',
    companies: ['Google', 'Microsoft', 'Amazon', 'Meta', 'Apple'],
    focusTopics: ['Hard LeetCode DP & Graphs', 'High-Level Scalability (HLD)', 'Low-Level Design Patterns', 'Concurrency & Locks'],
    roadmapRef: 'it-placements',
    difficulty: 'Extreme',
    color: 'from-blue-500/20 via-purple-500/20 to-pink-500/20 border-blue-500/40'
  },
  {
    id: 'quant-track',
    name: 'High-Frequency & Quant Systems Track',
    badge: '⚡ Ultra High CTC',
    targetCTC: '₹60L – ₹1.2 Cr+ PA',
    companies: ['Jane Street', 'Citadel', 'Jump Trading', 'DE Shaw', 'Graviton', 'Tower Research'],
    focusTopics: ['Modern C++20 / OCaml', 'Kernel Bypass & Solarflare', 'Nanosecond Concurrency', 'Stochastic Probability'],
    roadmapRef: 'it-placements',
    difficulty: 'Legendary',
    color: 'from-amber-500/20 via-orange-500/20 to-red-500/20 border-amber-500/40'
  },
  {
    id: 'ai-labs-track',
    name: 'Frontier AI & LLM Systems Track',
    badge: '🧠 Frontier GenAI',
    targetCTC: '₹25L – ₹55L PA',
    companies: ['OpenAI', 'DeepMind', 'Anthropic', 'NVIDIA', 'Cohere', 'Meta AI'],
    focusTopics: ['PyTorch Attention Kernels', 'Distributed Multi-GPU (FSDP/Megatron)', 'KV-Cache & vLLM Serving', 'RLHF & Alignment'],
    roadmapRef: 'ai-ml',
    difficulty: 'Extreme',
    color: 'from-emerald-500/20 via-teal-500/20 to-cyan-500/20 border-emerald-500/40'
  },
  {
    id: 'unicorn-track',
    name: 'High-Growth Tech Unicorn Track',
    badge: '🚀 Speed & Scale',
    targetCTC: '₹18L – ₹35L PA',
    companies: ['CRED', 'Zepto', 'Swiggy', 'Zomato', 'Razorpay', 'Groww'],
    focusTopics: ['Microservices in Go/Java', 'Postgres Sharding & Redis Locks', 'Kafka Event Streaming', 'Next.js Frontend'],
    roadmapRef: 'full-stack',
    difficulty: 'High',
    color: 'from-violet-500/20 via-indigo-500/20 to-blue-500/20 border-violet-500/40'
  }
];
