import React, { useState, useEffect } from 'react';
import {
  Sun, Moon, Sparkles, ArrowLeft, LogIn, LogOut, ChevronDown, Shield,
  Menu, X, Home, BookOpen, Hammer, Briefcase, Compass, Grid
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { isFounderEmail } from '../../utils/authSecurity';
import { recordPortalVisit } from '../../services/compass/studentOsEngine';
import GlobalContextualMentor from './GlobalContextualMentor';
import Sidebar from '../Sidebar';

const PRIMARY_NAV = [
  { id: 'home', label: 'Home', tab: 'dashboard', icon: Home },
  { id: 'learn', label: 'Learn', tab: 'learn', icon: BookOpen },
  { id: 'build', label: 'Build', tab: 'build', icon: Hammer },
  { id: 'career', label: 'Career', tab: 'career', icon: Briefcase },
  { id: 'explore', label: 'Explore', tab: 'explore', icon: Compass },
  { id: 'all-portals', label: 'All Portals', tab: 'all-portals', icon: Grid },
];

const TAB_TO_CATEGORY = {
  dashboard: 'home',
  home: 'home',
  'all-portals': 'all-portals',
  learn: 'learn',
  notes: 'learn',
  'code-cinema': 'learn',
  cinema: 'learn',
  courses: 'learn',
  'learning-hub': 'learn',
  foundationverse: 'learn',
  'previous-papers': 'learn',
  doubts: 'learn',
  mentor: 'learn',
  boloclass: 'learn',
  build: 'build',
  simulations: 'build',
  'coding-practice': 'build',
  coding: 'build',
  'code-editor': 'build',
  aptitude: 'build',
  'test-portal': 'build',
  projects: 'build',
  hackathons: 'build',
  'skill-genome': 'build',
  'task-manager': 'build',
  career: 'career',
  resume: 'career',
  'mock-interview': 'career',
  'lumixora-commander': 'career',
  'ai-commander': 'career',
  internships: 'career',
  'career-roadmap': 'career',
  'company-papers': 'career',
  certificates: 'career',
  alumni: 'career',
  speakverse: 'career',
  explore: 'explore',
  'tech-pulse': 'explore',
  offers: 'explore',
  clubs: 'explore',
  attendance: 'explore',
  marketplace: 'explore',
  contribute: 'explore',
  grievance: 'explore',
  'our-team': 'explore',
  contact: 'explore',
};

export default function StudentOsShell({ children, activeTab, setActiveTab, user, onLogout }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const [showMentor, setShowMentor] = useState(false);
  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false);

  const activeCategory = TAB_TO_CATEGORY[activeTab] || 'home';
  const isHubOrHome = ['dashboard', 'home', 'learn', 'build', 'career', 'explore', 'all-portals'].includes(activeTab);
  const isGuest = !user || user.isGuest;

  // Record real portal visits (never fabricated)
  useEffect(() => {
    if (!isHubOrHome && activeTab && activeTab !== 'auth') {
      recordPortalVisit(activeTab);
    }
  }, [activeTab, isHubOrHome]);

  // Secure role-based workspace options
  const roleWorkspaces = [];
  if (!isGuest) {
    if (isFounderEmail(user?.email)) {
      roleWorkspaces.push({ id: 'founder-portal', label: 'Founder Controls' });
    }
    if (isFounderEmail(user?.email) || user?.role === 'team' || user?.isTeammate) {
      roleWorkspaces.push({ id: 'team-workspace', label: 'Team Workspace' });
    }
    if (isFounderEmail(user?.email) || user?.role === 'intern' || user?.isIntern || user?.internRoleId) {
      roleWorkspaces.push({ id: 'intern-portal', label: 'Intern Portal' });
    }
    if (isFounderEmail(user?.email) || user?.role === 'faculty' || user?.isFaculty || user?.isOfficer) {
      roleWorkspaces.push({ id: 'faculty-portal', label: 'Faculty Portal' });
    }
  }

  const shellBg = isDark ? 'bg-[#111214] text-[#F4F1EA]' : 'bg-[#FAF8F5] text-[#171615]';
  const headerBg = isDark
    ? 'bg-[#111214]/95 border-white/[0.08]'
    : 'bg-[#FAF8F5]/95 border-[#171615]/[0.09]';

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className={`min-h-screen flex transition-colors duration-200 ${shellBg}`}>
      {/* Original Lumixora Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        onLogout={onLogout}
        onExitApp={onLogout}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(prev => !prev)}
      />

      <div className={`flex-1 min-w-0 flex flex-col transition-all duration-300 ${sidebarCollapsed ? 'lg:pl-0' : 'lg:pl-[260px]'}`}>
      {/* Top Header */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-sm ${headerBg}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Mobile Menu + Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-current/10 cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="text-base font-semibold tracking-tight cursor-pointer flex items-center gap-2"
            >
              <img src="/lumixora_logo_3d.png" alt="Lumixora" className="w-6 h-6 object-contain" />
              <span>lumixora</span>
            </button>
          </div>

          {/* Horizontal Category Links */}
          <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar" aria-label="Primary navigation">
            {PRIMARY_NAV.map((item) => {
              const isActive = activeCategory === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.tab)}
                  className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#C87D55] text-[#111214] font-semibold'
                      : isDark
                        ? 'text-[#B8B3AA] hover:text-[#F4F1EA] hover:bg-white/[0.05]'
                        : 'text-[#5C5852] hover:text-[#171615] hover:bg-black/[0.04]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Role Switcher, AI Mentor, Theme, Auth */}
          <div className="flex items-center gap-1.5 shrink-0 relative">
            {roleWorkspaces.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowWorkspaceMenu((prev) => !prev)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isDark
                      ? 'border-white/[0.1] bg-[#18191D] text-[#F4F1EA] hover:bg-[#202227]'
                      : 'border-[#171615]/10 bg-white text-[#171615] hover:bg-[#F2EFE9]'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5 text-[#C87D55]" />
                  <span className="hidden md:inline">Workspace</span>
                  <ChevronDown className="w-3 h-3 opacity-60" />
                </button>
                {showWorkspaceMenu && (
                  <div
                    className={`absolute right-0 mt-1.5 w-48 rounded-xl border py-1.5 shadow-xl z-50 ${
                      isDark ? 'bg-[#18191D] border-white/[0.1]' : 'bg-white border-[#171615]/10'
                    }`}
                  >
                    {roleWorkspaces.map((ws) => (
                      <button
                        key={ws.id}
                        type="button"
                        onClick={() => {
                          setShowWorkspaceMenu(false);
                          setActiveTab(ws.id);
                        }}
                        className={`w-full px-3.5 py-2 text-left text-xs font-medium cursor-pointer transition-colors ${
                          isDark ? 'text-[#F4F1EA] hover:bg-white/[0.06]' : 'text-[#171615] hover:bg-black/[0.04]'
                        }`}
                      >
                        {ws.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowMentor(true)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition-colors cursor-pointer ${
                isDark
                  ? 'border-white/[0.1] bg-[#18191D] text-[#F4F1EA] hover:bg-[#202227]'
                  : 'border-[#171615]/10 bg-white text-[#171615] hover:bg-[#F2EFE9]'
              }`}
              title="Open Contextual AI Mentor"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C87D55]" />
              <span className="hidden sm:inline">AI Mentor</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-colors cursor-pointer ${
                isDark ? 'text-[#B8B3AA] hover:text-[#F4F1EA] hover:bg-white/[0.05]' : 'text-[#5C5852] hover:text-[#171615] hover:bg-black/[0.04]'
              }`}
              title="Toggle Light / Dark Mode"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {isGuest ? (
              <button
                type="button"
                onClick={() => setActiveTab('auth')}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#C87D55] text-[#111214] hover:bg-[#D98A5F] flex items-center gap-1 cursor-pointer transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign in</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onLogout}
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  isDark ? 'text-[#B8B3AA] hover:text-[#F4F1EA] hover:bg-white/[0.05]' : 'text-[#5C5852] hover:text-[#171615] hover:bg-black/[0.04]'
                }`}
                title={`Signed in as ${user.displayName || user.email || 'Scholar'} — Sign out`}
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Subtle Back Bar when inside a deep portal */}
      {!isHubOrHome && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4">
          <button
            type="button"
            onClick={() => setActiveTab(activeCategory === 'home' ? 'dashboard' : activeCategory)}
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
              isDark ? 'text-[#B8B3AA] hover:text-[#F4F1EA] hover:bg-white/[0.05]' : 'text-[#5C5852] hover:text-[#171615] hover:bg-black/[0.04]'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {PRIMARY_NAV.find((d) => d.id === activeCategory)?.label || 'Home'}</span>
          </button>
        </div>
      )}

      {/* Main Content Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6 w-full">
        {children}
      </main>
      </div>

      <GlobalContextualMentor
        isOpen={showMentor}
        onClose={() => setShowMentor(false)}
        activeDestination={activeCategory}
        activeTab={activeTab}
        onNavigate={(tab) => setActiveTab(tab)}
        isDark={isDark}
      />
    </div>
  );
}
