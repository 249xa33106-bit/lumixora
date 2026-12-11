import { BookOpen, Briefcase, Rocket, Compass } from 'lucide-react';

export const PATHWAYS = [
  { id: 'employment', label: 'Employment' },
  { id: 'entrepreneurship', label: 'Entrepreneurship' },
  { id: 'higher_ed', label: 'Higher Education' },
  { id: 'research', label: 'Research' },
  { id: 'exploratory', label: 'Exploratory' }
];

export const WORKFLOW_STAGES = [
  { id: 'learn', label: 'Learn', tab: 'learning-hub' },
  { id: 'apply', label: 'Apply', tab: 'coding-practice' },
  { id: 'validate', label: 'Validate', tab: 'test-portal' },
  { id: 'showcase', label: 'Showcase', tab: 'resume-creator' },
  { id: 'grow', label: 'Grow', tab: 'internship-portal' }
];

export const PORTAL_CATEGORIES = [
  {
    id: 'academics',
    label: 'Academics',
    subtitle: 'Learn at your own pace',
    icon: BookOpen,
    portals: [
      { id: 'notes-platform', name: 'Curated Notes Platform', desc: 'Study resources & unit PDFs' },
      { id: 'learning-hub', name: 'Learning Hub & Video Lectures', desc: '102 subjects & playlists' },
      { id: 'boloclass', name: 'BoloClass AI Voice Classroom', desc: 'Interactive voice learning' },
      { id: 'previous-papers', name: 'Previous Papers & AI Predictor', desc: 'Exam preparation & weightage' },
      { id: 'doubt-solving', name: 'AI Doubt Solver', desc: 'Step-by-step concept clarity' },
      { id: 'my-academics', name: 'My Academics & Attendance', desc: 'CGPA, subjects & schedule' },
      { id: 'simulation-portal', name: 'Interactive Simulations', desc: 'Visual lab experiments' },
      { id: 'courses', name: 'Courses & Diplomas', desc: 'Structured skill tracks' },
      { id: 'test-portal', name: 'Assessment & Test Portal', desc: 'Topic & full-length tests' },
      { id: 'task-manager', name: 'Study Task Manager', desc: 'Daily sprints & deadlines' },
      { id: 'speakverse', name: 'SpeakVerse Communication', desc: 'Fluency & presentation lab' }
    ]
  },
  {
    id: 'career',
    label: 'Career',
    subtitle: 'Become industry ready',
    icon: Briefcase,
    portals: [
      { id: 'ai-commander', name: 'AI Placement Commander', desc: 'Skill gaps & company readiness' },
      { id: 'coding-practice', name: 'Codeverse DSA Practice', desc: 'Curated coding problems' },
      { id: 'code-editor', name: 'Cloud Code Editor', desc: 'Multi-language IDE' },
      { id: 'code-cinema', name: 'CodeCinema Theater', desc: 'Visual architecture & code films' },
      { id: 'ai-mock-interview', name: 'AI Mock Interview Room', desc: 'Resume-based technical rounds' },
      { id: 'resume-creator', name: 'AI Resume Builder', desc: 'ATS-ready resume & scoring' },
      { id: 'company-papers', name: 'Company Placement Papers', desc: 'TCS, Cisco, Darwinbox & more' },
      { id: 'aptitude-arena', name: 'Aptitude Arena', desc: 'Quant, logical & verbal drills' },
      { id: 'career-roadmap', name: 'Career Roadmap', desc: 'Role-by-role milestones' },
      { id: 'internship-portal', name: 'Internship Portal', desc: 'Verified roles & applications' },
      { id: 'certificates', name: 'Proof-of-Skill Certificates', desc: 'Verified credentials' },
      { id: 'personal-mentor', name: 'Personal AI Mentor', desc: '1-on-1 career guidance' }
    ]
  },
  {
    id: 'build',
    label: 'Build',
    subtitle: 'Turn ideas into reality',
    icon: Rocket,
    portals: [
      { id: 'hackathon-portal', name: 'Hackathon Portal', desc: 'Contests & team sprints' },
      { id: 'interactive-labs', name: 'Lumixora Interactive Labs', desc: 'Hands-on sandboxes' },
      { id: 'techpulse', name: 'TechPulse Radar', desc: 'Emerging tech & trends' },
      { id: 'intern-workspace', name: 'Nexus Intern Workspace', desc: 'Weekly sprints & submissions' },
      { id: 'team-workspace', name: 'Team Workspace', desc: 'Kanban, specs & standups' },
      { id: 'foundationverse', name: 'Foundationverse Academy', desc: 'First-principles engineering' }
    ]
  },
  {
    id: 'campus',
    label: 'Campus',
    subtitle: 'Discover opportunities',
    icon: Compass,
    portals: [
      { id: 'community', name: 'Community & Student Squads', desc: 'Peer groups & discussions' },
      { id: 'campus-arena', name: 'Campus Arena', desc: 'College leaderboards & events' },
      { id: 'clubs', name: 'Student Clubs & Chapters', desc: 'Technical & cultural clubs' },
      { id: 'ambassador', name: 'Campus Ambassador Hub', desc: 'Lead Lumixora at your college' },
      { id: 'gprec-exams', name: 'GPREC Secure Exams', desc: 'Institutional assessments' },
      { id: 'feedback', name: 'Campus Feedback & Ideas', desc: 'Shape platform updates' },
      { id: 'profile', name: 'Student Digital Twin', desc: 'Skills, badges & XP profile' }
    ]
  }
];

export const ALL_PORTALS = PORTAL_CATEGORIES.flatMap(cat =>
  cat.portals.map(p => ({ ...p, categoryId: cat.id, categoryLabel: cat.label }))
);

export const SEMESTER_ROADMAP = {
  1: {
    phase: 'Discover',
    title: 'Semester 1 · Discover Your Potential',
    outcome: 'Academic baseline, foundational knowledge, and initial skill profile.',
    milestones: [
      { step: 'Learn', label: 'Learning Hub & Notes', tab: 'learning-hub' },
      { step: 'Apply', label: 'Visual Code Cinema', tab: 'code-cinema' },
      { step: 'Validate', label: 'AI Doubt Solver', tab: 'doubt-solving' },
      { step: 'Showcase', label: 'Interactive Labs', tab: 'interactive-labs' },
      { step: 'Grow', label: 'Initial Skill Profile', tab: 'profile' }
    ]
  },
  2: {
    phase: 'Discover',
    title: 'Semester 2 · Build Your Foundation',
    outcome: 'Improved fundamentals, first mini project, and emerging technical interests.',
    milestones: [
      { step: 'Learn', label: 'Previous Papers & Predictor', tab: 'previous-papers' },
      { step: 'Apply', label: 'Free Courses & Diplomas', tab: 'courses' },
      { step: 'Validate', label: 'Tests & Assessment Hub', tab: 'test-portal' },
      { step: 'Showcase', label: 'Study Task Manager', tab: 'task-manager' },
      { step: 'Grow', label: 'TechPulse Radar', tab: 'techpulse' }
    ]
  },
  3: {
    phase: 'Develop',
    title: 'Semester 3 · Core CS & Coding',
    outcome: 'Data structures mastery and consistent problem-solving habits.',
    milestones: [
      { step: 'Learn', label: 'Curated Notes Platform', tab: 'notes-platform' },
      { step: 'Apply', label: 'Codeverse DSA Practice', tab: 'coding-practice' },
      { step: 'Validate', label: 'Topic Assessments', tab: 'test-portal' },
      { step: 'Showcase', label: 'Cloud Code Editor', tab: 'code-editor' },
      { step: 'Grow', label: 'Student Squads', tab: 'community' }
    ]
  },
  4: {
    phase: 'Develop',
    title: 'Semester 4 · Projects & Hackathons',
    outcome: 'Practical skills, verified certifications, and a growing project portfolio.',
    milestones: [
      { step: 'Learn', label: 'Foundationverse Academy', tab: 'foundationverse' },
      { step: 'Apply', label: 'Interactive 3D Labs', tab: 'simulation-portal' },
      { step: 'Validate', label: 'Hackathon Sprints', tab: 'hackathon-portal' },
      { step: 'Showcase', label: 'Proof-of-Skill Certs', tab: 'certificates' },
      { step: 'Grow', label: 'Campus Arena', tab: 'campus-arena' }
    ]
  },
  5: {
    phase: 'Specialize',
    title: 'Semester 5 · Career Direction',
    outcome: 'Role clarity, skill-gap analysis, and targeted technical depth.',
    milestones: [
      { step: 'Learn', label: 'AI Placement Commander', tab: 'ai-commander' },
      { step: 'Apply', label: 'Aptitude Arena', tab: 'aptitude-arena' },
      { step: 'Validate', label: 'BoloClass Voice Prep', tab: 'boloclass' },
      { step: 'Showcase', label: 'AI Resume Builder', tab: 'resume-creator' },
      { step: 'Grow', label: 'Personal AI Mentor', tab: 'personal-mentor' }
    ]
  },
  6: {
    phase: 'Specialize',
    title: 'Semester 6 · Internships & Interviews',
    outcome: 'Industry exposure, internship experience, and interview readiness.',
    milestones: [
      { step: 'Learn', label: 'Company Placement Papers', tab: 'company-papers' },
      { step: 'Apply', label: 'Nexus Intern Workspace', tab: 'intern-workspace' },
      { step: 'Validate', label: 'AI Mock Interview Room', tab: 'ai-mock-interview' },
      { step: 'Showcase', label: 'SpeakVerse Fluency', tab: 'speakverse' },
      { step: 'Grow', label: 'Internship Portal', tab: 'internship-portal' }
    ]
  },
  7: {
    phase: 'Launch',
    title: 'Semester 7 · Recruitment & Capstone',
    outcome: 'Company-specific readiness, ATS optimization, and major project execution.',
    milestones: [
      { step: 'Learn', label: 'Company Archives', tab: 'company-papers' },
      { step: 'Apply', label: 'Team Workspace Capstone', tab: 'team-workspace' },
      { step: 'Validate', label: 'GPREC Secure Exams', tab: 'gprec-exams' },
      { step: 'Showcase', label: 'ATS Resume Polish', tab: 'resume-creator' },
      { step: 'Grow', label: 'Career Roadmap', tab: 'career-roadmap' }
    ]
  },
  8: {
    phase: 'Launch',
    title: 'Semester 8 · Achieve & Transition',
    outcome: 'Verified 4-year portfolio and seamless transition into professional life.',
    milestones: [
      { step: 'Learn', label: 'TechPulse Trends', tab: 'techpulse' },
      { step: 'Apply', label: 'Final Mock Rounds', tab: 'ai-mock-interview' },
      { step: 'Validate', label: 'Proof-of-Skill Certs', tab: 'certificates' },
      { step: 'Showcase', label: 'Student Digital Twin', tab: 'profile' },
      { step: 'Grow', label: 'Internship & Job Offers', tab: 'internship-portal' }
    ]
  }
};

export const FOUR_YEAR_STAGES = [
  {
    year: 1,
    phase: 'Discover',
    semesters: [1, 2],
    outcome: 'Strong academic fundamentals and an initial skill profile.',
    milestones: [
      { step: 'Learn', label: 'Core Subjects & Notes', tab: 'learning-hub' },
      { step: 'Apply', label: 'Visual Code Cinema', tab: 'code-cinema' },
      { step: 'Validate', label: 'Baseline Assessments', tab: 'test-portal' },
      { step: 'Showcase', label: 'Initial Skill Profile', tab: 'profile' },
      { step: 'Grow', label: 'Explore TechPulse', tab: 'techpulse' }
    ]
  },
  {
    year: 2,
    phase: 'Develop',
    semesters: [3, 4],
    outcome: 'Practical technical skills and a growing project portfolio.',
    milestones: [
      { step: 'Learn', label: 'Curated Notes & Courses', tab: 'courses' },
      { step: 'Apply', label: 'Codeverse DSA & Labs', tab: 'coding-practice' },
      { step: 'Validate', label: 'Interactive Assessments', tab: 'test-portal' },
      { step: 'Showcase', label: 'Hackathon Projects', tab: 'hackathon-portal' },
      { step: 'Grow', label: 'Campus Squads', tab: 'community' }
    ]
  },
  {
    year: 3,
    phase: 'Specialize',
    semesters: [5, 6],
    outcome: 'Industry exposure, internships, and a career-ready profile.',
    milestones: [
      { step: 'Learn', label: 'AI Placement Commander', tab: 'ai-commander' },
      { step: 'Apply', label: 'Aptitude & Coding Drills', tab: 'aptitude-arena' },
      { step: 'Validate', label: 'AI Mock Interviews', tab: 'ai-mock-interview' },
      { step: 'Showcase', label: 'ATS Resume Builder', tab: 'resume-creator' },
      { step: 'Grow', label: 'Internship Portal', tab: 'internship-portal' }
    ]
  },
  {
    year: 4,
    phase: 'Launch',
    semesters: [7, 8],
    outcome: 'Verified portfolio and clear post-graduation transition.',
    milestones: [
      { step: 'Learn', label: 'Company Archives', tab: 'company-papers' },
      { step: 'Apply', label: 'Capstone & Team Sprints', tab: 'team-workspace' },
      { step: 'Validate', label: 'Final Mock Rounds', tab: 'ai-mock-interview' },
      { step: 'Showcase', label: 'Proof-of-Skill Certs', tab: 'certificates' },
      { step: 'Grow', label: 'Career Roadmap', tab: 'career-roadmap' }
    ]
  }
];

export const PATHWAY_PORTALS = {
  employment: ['ai-commander', 'coding-practice', 'resume-creator', 'ai-mock-interview'],
  entrepreneurship: ['techpulse', 'hackathon-portal', 'team-workspace', 'interactive-labs'],
  higher_ed: ['previous-papers', 'courses', 'notes-platform', 'personal-mentor'],
  research: ['techpulse', 'simulation-portal', 'notes-platform', 'doubt-solving'],
  exploratory: ['learning-hub', 'code-cinema', 'techpulse', 'hackathon-portal']
};

export function computeNextMove({ tasks = [], recentIds = [], activeYear = 1, pathway = 'exploratory', dismissedId = null }) {
  const pendingTask = tasks.find(t => !t.completed);
  if (pendingTask && dismissedId !== `task:${pendingTask.id || pendingTask.title}`) {
    return {
      id: `task:${pendingTask.id || pendingTask.title}`,
      eyebrow: 'ACTIVE SPRINT',
      title: pendingTask.title || 'Complete your active task',
      reason: 'Prioritized from your Task Manager deadlines.',
      cta: 'Open Task Manager',
      tab: 'task-manager'
    };
  }
  const lastPortal = ALL_PORTALS.find(p => p.id === recentIds[0]);
  if (lastPortal && dismissedId !== `resume:${lastPortal.id}`) {
    return {
      id: `resume:${lastPortal.id}`,
      eyebrow: 'SMART RESUME',
      title: `Continue ${lastPortal.name}`,
      reason: 'Pick up where you left off.',
      cta: 'Resume',
      tab: lastPortal.id
    };
  }
  const list = PATHWAY_PORTALS[pathway] || PATHWAY_PORTALS.exploratory;
  const currentIdx = dismissedId ? list.findIndex(id => `pw:${id}` === dismissedId) : -1;
  const nextId = list[(currentIdx + 1) % list.length];
  const portal = ALL_PORTALS.find(p => p.id === nextId) || ALL_PORTALS[0];
  return {
    id: `pw:${portal.id}`,
    eyebrow: `${pathway.replace('_', ' ').toUpperCase()} · YEAR ${activeYear}`,
    title: portal.name,
    reason: portal.desc,
    cta: `Open ${portal.name}`,
    tab: portal.id
  };
}

export function buildDigitalTwinSummary({ tasks = [], notes = [], doubts = [], xp = 0 }) {
  const completedTasks = tasks.filter(t => t.completed).length;
  return [
    { label: 'Concept Exposure', value: notes.length > 0 ? `${notes.length} notes` : 'Insufficient evidence', verified: notes.length > 0, tab: 'notes-platform' },
    { label: 'Problem Solving', value: doubts.length > 0 ? `${doubts.length} doubts` : 'Insufficient evidence', verified: doubts.length > 0, tab: 'doubt-solving' },
    { label: 'Execution', value: completedTasks > 0 ? `${completedTasks} tasks` : 'Insufficient evidence', verified: completedTasks > 0, tab: 'task-manager' },
    { label: 'Platform XP', value: xp > 0 ? `${xp} XP` : '0 XP', verified: xp > 0, tab: 'test-portal' }
  ];
}
