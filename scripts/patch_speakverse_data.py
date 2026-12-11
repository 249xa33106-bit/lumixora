import re

with open('src/components/speakverse/SpeakVerseData.js', 'r', encoding='utf-8') as f:
    code = f.read()

target_start = code.find('export const PRACTICE_LABS = [')
if target_start == -1:
    print('Error: PRACTICE_LABS not found')
    exit(1)

# Find the end of PRACTICE_LABS array
target_end = code.find('// ─── 4.', target_start)
if target_end == -1:
    target_end = code.find('export const ', target_start + 50)

old_slice = code[target_start:target_end]

new_practice_labs = '''export const PRACTICE_LABS = [
  {
    id: "debate-arena",
    title: "Debate Arena",
    badge: "ARGUMENTS & REBUTTALS",
    icon: "Target",
    color: "#E11D48",
    bgGradient: "from-rose-500/10 to-pink-500/10",
    borderCol: "border-rose-200",
    desc: "Structured debates against an adversarial AI debater. Build point-by-point arguments, cite empirical data, and defend positions under aggressive cross-examination.",
    topics: [
      {
        topic: "Universal Basic Income: Necessary Human Safety Net or Economic Drag?",
        aiStance: "Opposition",
        userRole: "Proposer",
        rounds: 3,
        initialAiOpening: "Universal Basic Income disincentivizes productivity and triggers rapid hyperinflation. If governments print money for unconditional distribution, work ethics erode. How do you propose financing this without crashing fiscal reserves?"
      },
      {
        topic: "Remote Engineering vs. Mandatory Office Presence for Junior Developers",
        aiStance: "Advocate for Mandatory Office",
        userRole: "Advocate for Remote",
        rounds: 3,
        initialAiOpening: "Junior engineers learn through osmosis by observing senior architects across a desk. Remote setups isolate freshers and stall professional growth. Why do you believe remote work is superior for a fresh graduate?"
      },
      {
        topic: "Is Traditional 4-Year Engineering Degree Outdated in the AI Copilot Era?",
        aiStance: "Advocate for Degree (Foundations First)",
        userRole: "Advocate for Self-Directed / AI-First",
        rounds: 3,
        initialAiOpening: "AI tools write superficial code, but without 4 years of discrete mathematics, operating systems, and kernel architecture, developers cannot debug deep distributed failures. Why abandon structured university rigor?"
      },
      {
        topic: "Should AI-Generated Software Code & Art Hold Legal Copyright Protection?",
        aiStance: "Advocate for Human-Only Copyright",
        userRole: "Advocate for AI Co-Creator Rights",
        rounds: 3,
        initialAiOpening: "Copyright law was conceived exclusively to protect human emotional and intellectual investment. Granting legal authorship to probabilistic matrix multiplications devalues authentic human ingenuity. Defend your stance."
      },
      {
        topic: "High Equity Early-Stage Startups vs. High Fixed CTC at MNCs for Freshers",
        aiStance: "Advocate for Stable Tier-1 MNC CTC",
        userRole: "Advocate for Startup Equity",
        rounds: 3,
        initialAiOpening: "Over 90% of tech startups fail within 3 years, rendering equity options worthless while cost of living skyrockets. Freshers need liquid cashflow and brand pedigree first. Why risk your formative years on illiquid paper wealth?"
      }
    ]
  },
  {
    id: "speech-arena",
    title: "Speech Arena",
    badge: "VIRTUAL AUDIENCE",
    icon: "Users",
    color: "#7C3AED",
    bgGradient: "from-purple-500/10 to-indigo-500/10",
    borderCol: "border-purple-200",
    desc: "Deliver high-impact addresses before an interactive virtual audience with real-time feedback on pacing, cadence, filler words, and audience engagement.",
    scenarios: [
      {
        title: "College Tech Fest Presidential Address",
        duration: "120 seconds",
        audienceType: "1,200 Engineering Students & Faculty",
        prompt: "Welcome students from across the country to the annual technological symposium. Acknowledge visiting judges, celebrate innovation, and set an inspiring tone."
      },
      {
        title: "Alumni Meet Keynote on Innovation",
        duration: "90 seconds",
        audienceType: "Distinguished Alumni & Department HODs",
        prompt: "Address returning alumni on how current students are building AI products for social impact."
      },
      {
        title: "JAM (Just A Minute) Extempore: 'Failure as a Feature'",
        duration: "60 seconds",
        audienceType: "Recruitment Panel & Fast-Paced Evaluators",
        prompt: "Speak non-stop for 60 seconds on the topic 'Failure as a Feature, Not a Bug'. Zero pauses, maximum eloquence, and positive framing."
      },
      {
        title: "Global Hackathon Grand Finale Pitch",
        duration: "90 seconds",
        audienceType: "Silicon Valley Tech Investors & Jury",
        prompt: "Present your team's autonomous agent system in 90 seconds. Hook the judges in the first 10 seconds, demo the breakthrough, and conclude with explosive impact."
      },
      {
        title: "Farewell Address to Graduating Senior Batch",
        duration: "90 seconds",
        audienceType: "Graduating Seniors, Faculty & Juniors",
        prompt: "Deliver a heartfelt, witty, and uplifting farewell address thanking seniors for their mentorship, lab guidance, and campus legacy."
      }
    ]
  },
  {
    id: "gd-arena",
    title: "GD Arena (Group Discussion)",
    badge: "MULTI-PERSONA SIMULATOR",
    icon: "Brain",
    color: "#059669",
    bgGradient: "from-emerald-500/10 to-teal-500/10",
    borderCol: "border-emerald-200",
    desc: "Simulate corporate campus group discussions with 3 distinct AI participants: The Moderator (Prof. Raghav), The Data-Driven Peer (Ananya), and The Contrarian (Vikram).",
    participants: [
      { name: "Prof. Raghav (Moderator)", role: "Moderator", bias: "Balances speaking time and probes for structure" },
      { name: "Ananya", role: "Analytical Peer", bias: "Quotes statistics and industry case studies" },
      { name: "Vikram", role: "Contrarian Peer", bias: "Challenges assumptions and offers counter-examples" }
    ],
    sampleTopic: "Generative AI in IT: Mass Engineering Layoffs or Unprecedented Productivity Explosion?",
    topics: [
      {
        id: "gd-ai-jobs",
        title: "Generative AI in IT: Mass Engineering Layoffs or Unprecedented Productivity Explosion?",
        category: "Tech & Economy",
        difficulty: "High Yield",
        starterPrompt: "Intervene in the discussion. Acknowledge both automated repetitive code generation and the rising demand for systems architects, security reviewers, and domain AI orchestrators.",
        openingAi: "Ananya: According to Gartner, AI copilots increase developer speed by 40%. But Vikram will argue this cuts junior headcount by half. What is your stance?"
      },
      {
        id: "gd-moonlighting",
        title: "Moonlighting & Side Hustles: Developer Autonomy vs Corporate Breach of Loyalty?",
        category: "Workplace Ethics",
        difficulty: "Campus Favorite",
        starterPrompt: "Deliver a balanced argument discussing intellectual property, fatigue risk, versus personal growth and open-source contribution outside working hours.",
        openingAi: "Vikram: An engineer's after-hours time belongs to them. If deliverables are green, why should companies police side projects? Moderator: Let our candidate weigh in."
      },
      {
        id: "gd-ev-revolution",
        title: "Electric Vehicles in Developing Economies: True Environmental Savior or Grid Mirage?",
        category: "Sustainability & Industry",
        difficulty: "Analytical",
        starterPrompt: "Synthesize the trade-off between tailpipe emissions and battery mining, charging infrastructure costs, and fossil-heavy electrical grids.",
        openingAi: "Ananya: EV penetration reached 6% last quarter. But our coal dependence remains at 70%. Does transitioning vehicle fleets actually reduce carbon emissions?"
      },
      {
        id: "gd-exams-vs-code",
        title: "Should Universities Replace 3-Hour Rote Exams with Verifiable GitHub Portfolios?",
        category: "Education Reform",
        difficulty: "Trending",
        starterPrompt: "Propose how practical problem-solving, open-source pull requests, and peer reviews offer superior assessment signals over memorized theoretical answers.",
        openingAi: "Prof. Raghav: Theory ensures fundamentals like memory management and complexity notation. Can open-source PRs completely replace standardized theoretical examination?"
      },
      {
        id: "gd-social-media",
        title: "Social Media Algorithms: Digital Democratization vs Mental Health & Attention Crisis?",
        category: "Society & Ethics",
        difficulty: "Humanities & Tech",
        starterPrompt: "Frame the conversation around engagement-driven algorithmic amplification, cognitive fragmentation among students, and digital well-being guardrails.",
        openingAi: "Vikram: Social algorithms simply serve what humans desire. If users scroll for 5 hours, that is consumer choice, not algorithmic coercion."
      },
      {
        id: "gd-wfo-mandates",
        title: "Mandatory 70-Hour Work Weeks & In-Office Mandates: Key to Growth or Burnout Catalyst?",
        category: "Corporate Culture",
        difficulty: "Hot Debate",
        starterPrompt: "Articulate how sustainable productivity, psychological safety, and smart execution outshine brute-force hours in high-cognitive software engineering.",
        openingAi: "Ananya: Fast-growing startups frequently clock 60+ hour sprints to beat competitors. Is raw work duration essential for young engineers to build domain mastery?"
      }
    ]
  },
  {
    id: "corporate-arena",
    title: "Corporate Arena",
    badge: "WORKPLACE SIMULATION",
    icon: "Briefcase",
    color: "#2563EB",
    bgGradient: "from-blue-500/10 to-sky-500/10",
    borderCol: "border-blue-200",
    desc: "Practice executive standups, sprint retrospectives, client status negotiations, and high-pressure engineering incident debriefs with demanding corporate personas.",
    scenarios: [
      {
        title: "Sprint Retrospective: Unplanned Outage Post-Mortem",
        stakeholder: "Engineering Director",
        prompt: "Explain why our database migration failed during yesterday's maintenance window and walk through the 3 preventative guardrails enacted."
      },
      {
        title: "Client Scope Creep Negotiation",
        stakeholder: "US Corporate Client (Product Owner)",
        prompt: "Politely push back on new feature requests submitted 48 hours before milestone delivery without damaging client trust."
      },
      {
        title: "Disagreeing with Tech Lead: Microservices vs Modular Monolith",
        stakeholder: "Principal Architect",
        prompt: "Present a respectful, data-backed argument explaining why an early-stage service should begin as a clean modular monolith before premature microservice sharding."
      },
      {
        title: "Annual Salary Appraisal & Impact Demonstration",
        stakeholder: "Engineering Manager (VP of Engineering)",
        prompt: "Articulate your accomplishments over the past sprint cycle, tying your automated test suites and bug fixes directly to reduced server costs and team velocity."
      },
      {
        title: "Critical Bug Reported by Enterprise Client During Live Demo",
        stakeholder: "Chief Commercial Officer",
        prompt: "A null pointer exception crashed the live product demo in front of 50 enterprise buyers. Keep your composure, acknowledge smoothly, and restore executive confidence."
      }
    ]
  },
  {
    id: "pitch-arena",
    title: "Pitch Arena",
    badge: "STARTUP & INVESTOR",
    icon: "Flame",
    color: "#D97706",
    bgGradient: "from-amber-500/10 to-orange-500/10",
    borderCol: "border-amber-200",
    desc: "Shark Tank startup simulation. Pitch your innovative product to skeptical venture capitalist AI investors who drill into unit economics, customer acquisition costs, and defensible moats.",
    investorPersonas: [
      { name: "Siddharth (Fintech VC)", focus: "CAC, LTV, Unit Economics, Burn Rate" },
      { name: "Meera (DeepTech Angel)", focus: "Patent moat, Technical architecture, Retention" }
    ],
    pitchPrompt: "Pitch your startup in 2 minutes. State your hook, customer pain, product solution, early traction, and funding ask."
  },
  {
    id: "conversation-arena",
    title: "Conversation Arena",
    badge: "NATURAL SPONTANEOUS AI",
    icon: "MessageCircle",
    color: "#4F46E5",
    bgGradient: "from-indigo-500/10 to-blue-500/10",
    borderCol: "border-indigo-200",
    desc: "Spontaneous, natural conversation with an adaptive AI friend. Talk about your day, travel dreams, technology, favorite books, or philosophy without judgment.",
    modes: ["Casual Coffee Chat", "Mentor Life Coaching", "Creative Brainstorming"]
  }
];

'''

code = code[:target_start] + new_practice_labs + code[target_end:]

with open('src/components/speakverse/SpeakVerseData.js', 'w', encoding='utf-8') as f:
    f.write(code)

print('Successfully patched SpeakVerseData.js!')
