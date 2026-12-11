/**
 * omniversePortals.js
 * Complete 36-portal catalog for Lumixora Omniverse Hub,
 * organized into 4 primary student categories + Workspace/Operations.
 */

export const OMNIVERSE_CATEGORIES = [
  { id: 'all', label: 'All Portals' },
  { id: 'learn', label: 'Learn', desc: 'Notes, CodeCinema, Courses & AI Mentor' },
  { id: 'build', label: 'Build', desc: 'Labs, Coding Arena, Projects & Hackathons' },
  { id: 'career', label: 'Career', desc: 'Placement, Resume, Mock Interview & Internships' },
  { id: 'explore', label: 'Explore', desc: 'TechPulse, Perks, Clubs & Campus' },
];

export const ALL_36_PORTALS = [
  // LEARN (9)
  { id: 'notes', title: 'Resource Academy', category: 'learn', desc: 'Semester notes, study guides & curriculum.' },
  { id: 'code-cinema', title: 'CodeCinema', category: 'learn', desc: 'Visual interactive code & algorithm walkthroughs.' },
  { id: 'courses', title: 'Courses & Diplomas', category: 'learn', desc: 'Structured self-paced learning tracks.' },
  { id: 'learning-hub', title: 'Learning Hub', category: 'learn', desc: 'Video lectures & concept playlists.' },
  { id: 'foundationverse', title: 'Foundationverse Academy', category: 'learn', desc: 'CS & programming fundamentals.' },
  { id: 'previous-papers', title: 'Previous Papers', category: 'learn', desc: 'Past exam papers & pattern analysis.' },
  { id: 'doubts', title: 'AI Doubt Solver', category: 'learn', desc: 'Step-by-step concept clarification.' },
  { id: 'mentor', title: 'AI 3D Mentor', category: 'learn', desc: 'Interactive 3D classroom & voice guidance.' },
  { id: 'boloclass', title: 'BoloClass AI', category: 'learn', desc: 'Interactive voice-guided classroom.' },

  // BUILD (9)
  { id: 'simulations', title: 'Interactive 3D Labs', category: 'build', desc: 'Hands-on virtual engineering experiments.' },
  { id: 'coding-practice', title: 'Coding Practice', category: 'build', desc: 'DSA problems & timed coding drills.' },
  { id: 'code-editor', title: 'Code Studio', category: 'build', desc: 'In-browser multi-language code editor.' },
  { id: 'aptitude', title: 'Aptitude Arena', category: 'build', desc: 'Quantitative & logical reasoning practice.' },
  { id: 'test-portal', title: 'Tests & Assessments', category: 'build', desc: 'Topic quizzes & diagnostic assessments.' },
  { id: 'projects', title: 'Project Showcase', category: 'build', desc: 'Build & publish engineering projects.' },
  { id: 'hackathons', title: 'Hackathons', category: 'build', desc: 'Live team challenges & competitions.' },
  { id: 'skill-genome', title: 'Skill Genome Graph', category: 'build', desc: 'Visual prerequisite & competency map.' },
  { id: 'task-manager', title: 'Task Manager', category: 'build', desc: 'Sprint tasks & personal study tracker.' },

  // CAREER (9)
  { id: 'lumixora-commander', title: 'AI Placement Commander', category: 'career', desc: 'Placement readiness & role diagnostics.' },
  { id: 'resume', title: 'Resume Builder', category: 'career', desc: 'Clean, ATS-ready resume editor.' },
  { id: 'mock-interview', title: 'AI Mock Interview', category: 'career', desc: 'Technical & HR interview practice.' },
  { id: 'internships', title: 'Internships', category: 'career', desc: 'Curated student internship opportunities.' },
  { id: 'career-roadmap', title: 'Career Roadmap', category: 'career', desc: 'Long-term role & skill progression.' },
  { id: 'company-papers', title: 'Company Placement Papers', category: 'career', desc: 'Company-specific OA & interview archives.' },
  { id: 'certificates', title: 'Proof-of-Skill Certificates', category: 'career', desc: 'Verified skill & completion credentials.' },
  { id: 'alumni', title: 'Alumni Referral Bridge', category: 'career', desc: 'Connect with alumni for mentorship & referrals.' },
  { id: 'speakverse', title: 'SpeakVerse AI', category: 'career', desc: 'Group discussion & communication practice.' },

  // EXPLORE (9)
  { id: 'tech-pulse', title: 'TechPulse Radar', category: 'explore', desc: 'Emerging tech trends & industry signals.' },
  { id: 'offers', title: 'Student Perks', category: 'explore', desc: 'Verified developer tools & student discounts.' },
  { id: 'clubs', title: 'Campus Clubs', category: 'explore', desc: 'Student communities & technical chapters.' },
  { id: 'attendance', title: 'Attendance Tracker', category: 'explore', desc: 'Academic attendance monitoring.' },
  { id: 'marketplace', title: 'Student Marketplace', category: 'explore', desc: 'Campus resources & peer exchange.' },
  { id: 'contribute', title: 'Contribute Notes', category: 'explore', desc: 'Share verified study materials.' },
  { id: 'grievance', title: 'Student Support', category: 'explore', desc: 'Campus grievance & helpdesk.' },
  { id: 'our-team', title: 'Lumixora Team', category: 'explore', desc: 'Meet the builders behind Lumixora.' },
  { id: 'contact', title: 'Contact & Feedback', category: 'explore', desc: 'Reach out or report an issue.' },
];

export const ESSENTIAL_TOOL_IDS = [
  'notes',
  'code-cinema',
  'simulations',
  'coding-practice',
  'lumixora-commander',
  'resume',
];
