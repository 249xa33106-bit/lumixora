import React from 'react';
import { ArrowRight, BookOpen, Film, GraduationCap, FlaskConical, Code2, FolderGit2, Trophy, FileText, ScanSearch, Mic, Briefcase, Compass, Radar, Gift, Users } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { recordStudentActivityEvent } from '../services/compass/studentOsEngine';

const HUB_CONFIG = {
  learn: {
    eyebrow: 'LEARN',
    title: 'Master core concepts at your own pace.',
    subtitle: 'Structured curriculum, visual explanations, and free courses connected to your Skill DNA.',
    items: [
      {
        id: 'notes',
        title: 'Resource Academy',
        desc: 'Curated semester notes, formula sheets, and exam-ready study guides.',
        icon: BookOpen,
        skillId: 'probability',
      },
      {
        id: 'code-cinema',
        title: 'CodeCinema',
        desc: 'Visual, interactive walkthroughs for Python, OOP, and core algorithms.',
        icon: Film,
        skillId: 'python_oop',
      },
      {
        id: 'courses',
        title: 'Free Courses & Diplomas',
        desc: 'Self-paced tracks with verified completion records.',
        icon: GraduationCap,
      },
    ],
  },
  build: {
    eyebrow: 'BUILD',
    title: 'Turn knowledge into verified work.',
    subtitle: 'Hands-on experiments, coding practice, projects, and hackathons.',
    items: [
      {
        id: 'simulations',
        title: 'Interactive Labs',
        desc: '3D and interactive engineering experiments to test theory in practice.',
        icon: FlaskConical,
        skillId: 'neural_networks',
      },
      {
        id: 'coding-practice',
        title: 'Coding & Aptitude Arena',
        desc: 'Timed DSA problems, aptitude drills, and structured debugging.',
        icon: Code2,
        skillId: 'dsa_arrays',
      },
      {
        id: 'projects',
        title: 'Projects Portfolio',
        desc: 'Build and showcase real-world engineering projects.',
        icon: FolderGit2,
        skillId: 'ml_project',
      },
      {
        id: 'hackathons',
        title: 'Hackathons',
        desc: 'Compete in live challenges and automatically update your Skill DNA.',
        icon: Trophy,
      },
    ],
  },
  career: {
    eyebrow: 'CAREER',
    title: 'Prepare for roles with evidence.',
    subtitle: 'Your profile, projects, and verified skills flow directly into your resume and interview prep.',
    items: [
      {
        id: 'lumixora-commander',
        title: 'AI Placement Commander',
        desc: 'Role-weighted readiness, skill gap diagnostics, and daily career roadmap.',
        icon: Compass,
      },
      {
        id: 'resume',
        title: 'Resume Builder & ATS',
        desc: 'Generate clean, ATS-friendly resumes backed by your verified work.',
        icon: FileText,
      },
      {
        id: 'mock-interview',
        title: 'AI Mock Interview',
        desc: 'Practice technical and HR rounds tailored to your resume and target role.',
        icon: Mic,
        skillId: 'interview_prep',
      },
      {
        id: 'internships',
        title: 'Internships',
        desc: 'Discover and apply to curated student internships.',
        icon: Briefcase,
      },
    ],
  },
  explore: {
    eyebrow: 'EXPLORE',
    title: 'Discover what is next.',
    subtitle: 'Industry signals, student perks, and peer communities.',
    items: [
      {
        id: 'tech-pulse',
        title: 'TechPulse Radar',
        desc: 'Curated engineering trends, releases, and skill signals.',
        icon: Radar,
      },
      {
        id: 'offers',
        title: 'Student Perks',
        desc: 'Verified developer tools, cloud credits, and student discounts.',
        icon: Gift,
      },
      {
        id: 'clubs',
        title: 'Campus Clubs & Communities',
        desc: 'Connect with peers building and learning together.',
        icon: Users,
      },
    ],
  },
};

export default function StudentOsHubs({ destination, setActiveTab }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const cfg = HUB_CONFIG[destination] || HUB_CONFIG.learn;

  const cardClass = `p-5 rounded-2xl border text-left flex items-start justify-between gap-4 transition-colors cursor-pointer ${
    isDark
      ? 'bg-neutral-900/60 border-neutral-800 hover:bg-neutral-900 hover:border-neutral-700'
      : 'bg-white border-neutral-200 hover:bg-neutral-50 hover:border-neutral-300'
  }`;

  const mutedText = isDark ? 'text-neutral-400' : 'text-neutral-500';

  return (
    <div className="space-y-8">
      <header className="space-y-1.5">
        <p className={`text-[11px] font-semibold uppercase tracking-widest ${mutedText}`}>{cfg.eyebrow}</p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{cfg.title}</h1>
        <p className={`text-sm ${mutedText}`}>{cfg.subtitle}</p>
      </header>

      <div className="space-y-3">
        {cfg.items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                recordStudentActivityEvent({
                  type: cfg.eyebrow,
                  title: item.title,
                  skillId: item.skillId,
                  targetTab: item.id,
                  progressPct: 15,
                });
                setActiveTab(item.id);
              }}
              className={`w-full ${cardClass}`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                    isDark ? 'bg-neutral-800/80 border-neutral-700 text-neutral-200' : 'bg-neutral-100 border-neutral-200 text-neutral-800'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-base font-semibold tracking-tight">{item.title}</h2>
                  <p className={`text-sm leading-relaxed ${mutedText}`}>{item.desc}</p>
                </div>
              </div>
              <ArrowRight className={`w-4 h-4 shrink-0 mt-1 ${mutedText}`} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
