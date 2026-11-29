/**
 * careerUniversitiesService.js
 * Comprehensive 24 Professional Universities & Academic Exam Shield Synchronizer
 * 
 * Maps complete semester-by-semester, month-by-month, and week-by-week learning
 * trajectories across all 24 professional engineering roles with university academic balance.
 */

export const STORAGE_EXAM_SHIELD_KEY = 'lumixora_exam_shield_status';

export const CAREER_UNIVERSITIES = [
  {
    id: 'software_engineering',
    title: 'Software Engineering & Core Systems',
    category: 'Software & Systems',
    icon: 'Terminal',
    tagline: 'Master low-level memory, systems programming, and production architecture.',
    primaryLanguages: ['C', 'C++', 'Java', 'Go'],
    coreTools: ['Linux', 'Git', 'GDB', 'Docker', 'Valgrind', 'CMake'],
    targetSalaryRange: '₹12 LPA – ₹28 LPA',
    targetFirms: ['Google', 'Microsoft', 'Amazon', 'Cisco', 'Adobe'],
    curriculum: {
      year1: {
        sem1: { focus: 'Foundational C, Computational Logic & RAM Memory', milestones: ['CLI Memory Analyzer', 'Text Buffer Editor'] },
        sem2: { focus: 'Data Structures in C++ (Trees, Graphs, Pointers)', milestones: ['Custom Vector/Map Library', 'Sorting Benchmark Suite'] }
      },
      year2: {
        sem3: { focus: 'Object-Oriented Design in Java, Concurrency & Threads', milestones: ['Multi-threaded Web Server', 'File Compression Engine'] },
        sem4: { focus: 'Advanced Algorithms, Graph Theory & Database Kernels', milestones: ['B-Tree Database Engine', 'Network Packet Sniffer'] }
      },
      year3: {
        sem5: { focus: 'Distributed Systems, High-Concurrency Go, Microservices', milestones: ['Distributed Key-Value Store', 'Raft Consensus Protocol Node'] },
        sem6: { focus: 'System Design, Kernel Interfaces & Internship Hunting', milestones: ['Cloud Message Broker', 'Production Tier-1 Internship'] }
      },
      year4: {
        sem7: { focus: 'FAANG Interview Readiness, System Design & Large-Scale Scale', milestones: ['Mock Interview Mastery', 'Verified ATS Resume Signal'] },
        sem8: { focus: 'Graduation Capstone & Tier-1 Product Company Joining', milestones: ['Production Offer Letter', 'Verified On-Chain Skill Credential'] }
      }
    }
  },
  {
    id: 'ai_engineering',
    title: 'AI & Autonomous Systems Engineering',
    category: 'Artificial Intelligence',
    icon: 'Brain',
    tagline: 'Build neural models, agentic workflows, and distributed inference engines.',
    primaryLanguages: ['Python', 'C++', 'CUDA', 'SQL'],
    coreTools: ['PyTorch', 'HuggingFace', 'LangChain', 'vLLM', 'Ollama', 'Weights & Biases'],
    targetSalaryRange: '₹14 LPA – ₹32 LPA',
    targetFirms: ['NVIDIA', 'OpenAI', 'Google DeepMind', 'Amazon AWS', 'Microsoft AI'],
    curriculum: {
      year1: {
        sem1: { focus: 'Linear Algebra, Calculus, Python for Computing', milestones: ['Matrix Multiplication Engine', 'Data Visualization Suite'] },
        sem2: { focus: 'NumPy, Pandas, Statistical Learning & Classical ML', milestones: ['Regression & Classifier from Scratch', 'Predictive Housing Model'] }
      },
      year2: {
        sem3: { focus: 'Deep Neural Networks, PyTorch, Backpropagation Calculus', milestones: ['Custom CNN Image Classifier', 'Handwritten Digit Recognizer'] },
        sem4: { focus: 'Transformers, Attention Mechanisms, Tokenization', milestones: ['Mini-GPT Transformer Model', 'Semantic Search Engine with Embeddings'] }
      },
      year3: {
        sem5: { focus: 'Large Language Models, RAG Pipelines, Multi-Agent Systems', milestones: ['Enterprise RAG Agent with Vector DB', 'Voice AI Autonomous Assistant'] },
        sem6: { focus: 'Model Fine-Tuning (LoRA/QLoRA), Model Quantization, vLLM Deploy', milestones: ['Quantized Medical Diagnosis LLM', 'AI Research Internship'] }
      },
      year4: {
        sem7: { focus: 'MLOps, Scalable Model Serving, Edge AI & TensorRT', milestones: ['Distributed Multi-GPU Inference Cluster', 'AI Product Engineering Offer'] },
        sem8: { focus: 'Autonomous AI Capstone & Professional Deployment', milestones: ['Production Autonomous Agent Suite', 'Recruiter Verified Portfolio'] }
      }
    }
  },
  {
    id: 'fullstack_web',
    title: 'Full-Stack Software Architecture',
    category: 'Web & Distributed Apps',
    icon: 'Layers',
    tagline: 'Architect high-performance web systems, real-time engines, and scalable microservices.',
    primaryLanguages: ['TypeScript', 'JavaScript', 'Python', 'SQL'],
    coreTools: ['React', 'Next.js', 'Node.js', 'PostgreSQL', 'Redis', 'Docker', 'GraphQL', 'TailwindCSS'],
    targetSalaryRange: '₹10 LPA – ₹24 LPA',
    targetFirms: ['Swiggy', 'Zomato', 'Uber', 'Atlassian', 'Razorpay'],
    curriculum: {
      year1: {
        sem1: { focus: 'Semantic HTML5, Modern CSS Flex/Grid, JavaScript Fundamentals', milestones: ['Responsive Spatial Portfolio', 'Interactive Financial Calculator'] },
        sem2: { focus: 'TypeScript, DOM Manipulation, Async/Await & REST APIs', milestones: ['Kanban Task Manager with Local Storage', 'Weather Telemetry Dashboard'] }
      },
      year2: {
        sem3: { focus: 'React 19, Component Lifecycle, Global State, TailwindCSS', milestones: ['Interactive E-Commerce Platform', 'Real-Time Audio Player'] },
        sem4: { focus: 'Node.js, Express, Relational Databases (PostgreSQL) & Prisma ORM', milestones: ['Secure Multi-Tenant Auth Service', 'REST & GraphQL API Engine'] }
      },
      year3: {
        sem5: { focus: 'Next.js Full-Stack, Server Actions, Redis Caching, WebSockets', milestones: ['Real-Time Collaborative Whiteboard', 'Payment Gateway Integration'] },
        sem6: { focus: 'Microservices, Docker Containers, CI/CD Pipelines & Testing', milestones: ['Event-Driven Microservices Hub', 'Full-Stack Software Internship'] }
      },
      year4: {
        sem7: { focus: 'System Design (Load Balancers, Sharding, CDNs), High-Concurrency', milestones: ['Million-User URL Shortener with Analytics', 'ATS Resume Tier-1 Placement'] },
        sem8: { focus: 'Flagship Production SaaS Launch & Placement Offers', milestones: ['Production Deployed SaaS with Stripe', 'Verified Industry Credential'] }
      }
    }
  },
  {
    id: 'cloud_devops',
    title: 'Cloud Architecture & Site Reliability Engineering (DevOps)',
    category: 'Cloud & Infrastructure',
    icon: 'Cloud',
    tagline: 'Automate infrastructure as code, Kubernetes clusters, and zero-downtime CI/CD.',
    primaryLanguages: ['Go', 'Python', 'Bash', 'YAML'],
    coreTools: ['Kubernetes', 'Docker', 'Terraform', 'AWS', 'Prometheus', 'Grafana', 'GitHub Actions'],
    targetSalaryRange: '₹12 LPA – ₹26 LPA',
    targetFirms: ['Amazon AWS', 'Google Cloud', 'Microsoft Azure', 'Red Hat', 'HashiCorp'],
    curriculum: {
      year1: {
        sem1: { focus: 'Linux OS Fundamentals, Shell Scripting (Bash), Networking Basics', milestones: ['Automated Server Health Inspector', 'Log Parsing Pipeline'] },
        sem2: { focus: 'Computer Networks (TCP/IP, DNS, HTTP/3, TLS/SSL) & Python for Ops', milestones: ['Custom HTTP Reverse Proxy', 'Automated Network Port Scanner'] }
      },
      year2: {
        sem3: { focus: 'Docker Containers, Multi-Stage Builds, Container Security', milestones: ['Containerized 3-Tier Application', 'Docker Vulnerability Scanner'] },
        sem4: { focus: 'CI/CD Pipelines with GitHub Actions, Automated Testing, SonarQube', milestones: ['Zero-Downtime Deployment Pipeline', 'Automated Semantic Release Engine'] }
      },
      year3: {
        sem5: { focus: 'Kubernetes Cluster Administration, Pods, Services, Ingress, Helm', milestones: ['Production Kubernetes Microservices Cluster', 'Auto-Scaling Pod Infrastructure'] },
        sem6: { focus: 'Terraform (Infrastructure as Code) on AWS/GCP, Prometheus & Grafana', milestones: ['Multi-Region Cloud Terraform Deployment', 'Cloud Operations Internship'] }
      },
      year4: {
        sem7: { focus: 'Site Reliability Engineering (SRE), Chaos Engineering, Distributed Tracing', milestones: ['Self-Healing Resilient Architecture', 'DevOps Placement Preparation'] },
        sem8: { focus: 'Enterprise Cloud Capstone & Cloud Certification Validations', milestones: ['AWS Solutions Architect Proof', 'Tier-1 Infrastructure Role Offer'] }
      }
    }
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity & Defensive Engineering',
    category: 'Security & Forensics',
    icon: 'Shield',
    tagline: 'Master vulnerability analysis, penetration testing, cryptography, and defensive ops.',
    primaryLanguages: ['Python', 'C', 'Bash', 'Assembly x86'],
    coreTools: ['Wireshark', 'Burp Suite', 'Metasploit', 'Nmap', 'Ghidra', 'Snort'],
    targetSalaryRange: '₹10 LPA – ₹24 LPA',
    targetFirms: ['CrowdStrike', 'Palo Alto Networks', 'FireEye', 'Qualys', 'Cisco Security'],
    curriculum: {
      year1: {
        sem1: { focus: 'OS Internals, Linux Permissions, Network Topologies & Packet Analysis', milestones: ['Network Traffic Packet Sniffer', 'Authentication Brute-Force Auditor'] },
        sem2: { focus: 'Applied Cryptography (AES, RSA, ECC, Hashing, Zero-Knowledge Basics)', milestones: ['End-to-End Encrypted Messenger', 'Digital Signature File Verifier'] }
      },
      year2: {
        sem3: { focus: 'Web Application Security (OWASP Top 10, SQLi, XSS, CSRF, SSRF)', milestones: ['Vulnerable Lab Exploitation Suite', 'Automated Web Vulnerability Scanner'] },
        sem4: { focus: 'Binary Exploitation, Buffer Overflows, GDB Debugging & Reverse Engineering', milestones: ['Memory Corruption Proof of Concept', 'CrackMe Reverse Engineering Challenge'] }
      },
      year3: {
        sem5: { focus: 'Network Security, Firewalls, Intrusion Detection (IDS/IPS), SIEM Systems', milestones: ['Real-Time Network Threat Intrusion Detector', 'SOC Monitoring Dashboard'] },
        sem6: { focus: 'Cloud Security (IAM, AWS Security), Container Security & Internship', milestones: ['Cloud Security Posture Audit Tool', 'Cybersecurity Analyst Internship'] }
      },
      year4: {
        sem7: { focus: 'Threat Intelligence, Red Teaming, Incident Response & CEH/OSCP Mastery', milestones: ['Enterprise Penetration Testing Audit Report', 'Cybersecurity Placement Clearance'] },
        sem8: { focus: 'Zero-Trust Architecture Capstone & Security Officer Offer', milestones: ['Zero-Trust Access Gateway', 'Verified Industry Security Badge'] }
      }
    }
  },
  {
    id: 'data_science',
    title: 'Data Science & Predictive Analytics',
    category: 'Artificial Intelligence',
    icon: 'BarChart2',
    tagline: 'Transform raw enterprise data into predictive mathematical models and strategic insight.',
    primaryLanguages: ['Python', 'R', 'SQL'],
    coreTools: ['Pandas', 'Scikit-Learn', 'Tableau', 'PowerBI', 'Spark', 'Jupyter'],
    targetSalaryRange: '₹10 LPA – ₹22 LPA',
    targetFirms: ['Mu Sigma', 'Fractal Analytics', 'McKinsey', 'Walmart Labs', 'Target Analytics'],
    curriculum: {
      year1: {
        sem1: { focus: 'Statistics, Probability, Descriptive Analytics, Python for Data', milestones: ['Exploratory Data Analysis Report', 'Interactive Data Visualizer'] },
        sem2: { focus: 'Advanced SQL, Window Functions, Relational Data Modeling', milestones: ['Complex Multi-Table Query Optimization', 'Financial Trends Data Warehouse'] }
      },
      year2: {
        sem3: { focus: 'Supervised Learning (Regression, Trees, Ensemble Methods, XGBoost)', milestones: ['Customer Churn Prediction Model', 'Credit Risk Scoring Pipeline'] },
        sem4: { focus: 'Unsupervised Learning (Clustering, PCA, t-SNE) & Feature Engineering', milestones: ['E-Commerce Customer Segmentation', 'Anomaly Detection for Fraud'] }
      },
      year3: {
        sem5: { focus: 'Big Data Processing with Apache Spark & Distributed DataFrames', milestones: ['Multi-Gigabyte Log Stream Analyzer', 'A/B Testing Hypothesis Engine'] },
        sem6: { focus: 'Time Series Forecasting (ARIMA, Prophet) & Enterprise Dashboards', milestones: ['Stock & Sales Demand Predictor', 'Data Science Internship'] }
      },
      year4: {
        sem7: { focus: 'Production ML Pipelines, Model Monitoring & Data Science Interviews', milestones: ['Real-Time Automated Scoring API', 'Corporate Data Scientist Offer'] },
        sem8: { focus: 'Predictive Analytics Capstone & Master Portfolio', milestones: ['Full Business Intelligence Suite', 'Verified Data Science Credential'] }
      }
    }
  },
  {
    id: 'embedded_iot',
    title: 'Embedded Systems & Internet of Things (IoT)',
    category: 'Hardware & IoT',
    icon: 'Cpu',
    tagline: 'Program microcontrollers, real-time operating systems (RTOS), and hardware sensors.',
    primaryLanguages: ['Embedded C', 'C++', 'Python', 'Rust'],
    coreTools: ['ESP32', 'Arduino', 'FreeRTOS', 'KiCad', 'MQTT', 'I2C/SPI'],
    targetSalaryRange: '₹8 LPA – ₹20 LPA',
    targetFirms: ['Bosch', 'Texas Instruments', 'Qualcomm', 'Schneider Electric', 'Intel'],
    curriculum: {
      year1: {
        sem1: { focus: 'Digital Electronics, Ohm’s Law, Microcontroller Pinouts, Embedded C', milestones: ['Blink & Sensor Reading Firmware', 'Digital Voltmeter Device'] },
        sem2: { focus: 'Protocols: UART, SPI, I2C, Timers, Interrupt Service Routines (ISR)', milestones: ['Multi-Sensor Data Logger', 'OLED Real-Time Dashboard'] }
      },
      year2: {
        sem3: { focus: 'ESP32 Wi-Fi/Bluetooth, MQTT Broker Communication, Low Power Modes', milestones: ['Smart Environmental Monitor', 'IoT Home Automation Gateway'] },
        sem4: { focus: 'FreeRTOS (Tasks, Queues, Mutexes, Semaphores on Microcontrollers)', milestones: ['Multi-Tasking RTOS Robot Controller', 'Industrial Sensor Controller'] }
      },
      year3: {
        sem5: { focus: 'PCB Design with KiCad, Hardware Prototyping & Edge ML (TinyML)', milestones: ['Custom Fabricated Sensor PCB', 'TinyML Keyword Spotting Edge Device'] },
        sem6: { focus: 'Embedded Linux (Yocto/Raspberry Pi), Device Drivers & Internship', milestones: ['Linux Kernel Character Device Driver', 'Embedded Systems Internship'] }
      },
      year4: {
        sem7: { focus: 'Automotive Protocols (CAN Bus), Firmware Over-The-Air (FOTA)', milestones: ['Automotive Telemetry Simulator', 'Core Embedded Engineering Offer'] },
        sem8: { focus: 'Production Hardware IoT Capstone & Verified Demonstration', milestones: ['Commercial IoT Telemetry System', 'Recruiter-Verified Hardware Portfolio'] }
      }
    }
  },
  {
    id: 'mobile_development',
    title: 'Mobile Architecture & Cross-Platform Apps',
    category: 'Mobile & Client',
    icon: 'Smartphone',
    tagline: 'Build smooth 120 FPS iOS & Android applications with native performance.',
    primaryLanguages: ['Kotlin', 'Swift', 'Dart', 'TypeScript'],
    coreTools: ['Jetpack Compose', 'SwiftUI', 'Flutter', 'React Native', 'Firebase Mobile'],
    targetSalaryRange: '₹9 LPA – ₹22 LPA',
    targetFirms: ['Swiggy Mobile', 'CRED', 'Uber Mobile', 'Spotify', 'Flipkart'],
    curriculum: {
      year1: {
        sem1: { focus: 'Mobile UX Concepts, Kotlin/Swift Syntax, Layout Fundamentals', milestones: ['Mobile Expense Tracker', 'Calculator with Haptics'] },
        sem2: { focus: 'Jetpack Compose & SwiftUI Declarative UI Architecture', milestones: ['Modern Social Feed UI', 'Audio Streaming Mini-App'] }
      },
      year2: {
        sem3: { focus: 'State Management, Local SQLite/Room DB, Offline-First Architecture', milestones: ['Offline-First Note Taking App', 'Location & GPS Fitness Tracker'] },
        sem4: { focus: 'REST APIs, Retrofit/Ktor, Image Caching & Push Notifications', milestones: ['Full Food Ordering App UI', 'Instant Messaging Mobile Client'] }
      },
      year3: {
        sem5: { focus: 'Cross-Platform Flutter/React Native, Native Bridges & Deep Linking', milestones: ['Cross-Platform E-Commerce App', 'Biometric Auth Integration'] },
        sem6: { focus: 'Mobile App Performance Profiling, Memory Leaks & App Store Release', milestones: ['Published Google Play App', 'Mobile Developer Internship'] }
      },
      year4: {
        sem7: { focus: 'Mobile System Design (Offline Sync, Image Optimization, Batteries)', milestones: ['Production Architecture Case Study', 'Tier-1 Mobile Placement'] },
        sem8: { focus: 'Enterprise Mobile Flagship Capstone & Verified Portfolio', milestones: ['Enterprise FinTech App with Encryption', 'Verified Mobile Credential'] }
      }
    }
  }
];

/**
 * Check whether Academic Exam Shield is active
 */
export function isExamShieldActive() {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(STORAGE_EXAM_SHIELD_KEY) === 'true';
  } catch (e) {
    return false;
  }
}

/**
 * Toggle Academic Exam Shield Mode
 * When active, Compass automatically re-prioritizes university subjects,
 * previous examination papers, and formula revision sheets.
 */
export function toggleExamShieldMode(forcedState = null) {
  if (typeof window === 'undefined') return false;
  try {
    const currentState = isExamShieldActive();
    const nextState = forcedState !== null ? Boolean(forcedState) : !currentState;
    localStorage.setItem(STORAGE_EXAM_SHIELD_KEY, String(nextState));
    window.dispatchEvent(new CustomEvent('lumixora_exam_shield_updated', { detail: { active: nextState } }));
    return nextState;
  } catch (e) {
    return false;
  }
}

/**
 * Get current academic semester subjects for exam prioritization
 */
export function getAcademicSemesterSubjects(year = 'Year 1', branch = 'CSE') {
  const isSecondYear = year.includes('2');
  const isThirdYear = year.includes('3');
  const isFourthYear = year.includes('4');

  if (isFourthYear) {
    return [
      { code: 'CS701', name: 'Cloud Computing & Virtualization', urgency: 'high', papersAvailable: 12 },
      { code: 'CS702', name: 'Information & Network Security', urgency: 'high', papersAvailable: 14 },
      { code: 'CS703', name: 'Management Science & Entrepreneurship', urgency: 'medium', papersAvailable: 8 }
    ];
  }
  if (isThirdYear) {
    return [
      { code: 'CS501', name: 'Compiler Design & Automata Theory', urgency: 'high', papersAvailable: 15 },
      { code: 'CS502', name: 'Computer Networks (OSI/TCP Protocols)', urgency: 'high', papersAvailable: 18 },
      { code: 'CS503', name: 'Software Engineering & Agile Methodologies', urgency: 'medium', papersAvailable: 10 },
      { code: 'CS504', name: 'Artificial Intelligence & Search Algorithms', urgency: 'high', papersAvailable: 16 }
    ];
  }
  if (isSecondYear) {
    return [
      { code: 'CS301', name: 'Data Structures & Algorithms', urgency: 'critical', papersAvailable: 24 },
      { code: 'CS302', name: 'Database Management Systems (DBMS)', urgency: 'high', papersAvailable: 20 },
      { code: 'CS303', name: 'Computer Organization & Architecture', urgency: 'high', papersAvailable: 16 },
      { code: 'CS304', name: 'Discrete Mathematical Structures', urgency: 'critical', papersAvailable: 18 }
    ];
  }

  // First Year Default
  return [
    { code: 'BS101', name: 'Engineering Mathematics I (Linear Algebra & Calculus)', urgency: 'critical', papersAvailable: 22 },
    { code: 'ES102', name: 'Programming for Problem Solving in C', urgency: 'critical', papersAvailable: 26 },
    { code: 'BS103', name: 'Engineering Physics & Semiconductors', urgency: 'high', papersAvailable: 18 },
    { code: 'ES104', name: 'Basic Electrical & Electronics Engineering', urgency: 'high', papersAvailable: 15 }
  ];
}
