const fs = require('fs');
const path = require('path');

// -------------------------------------------------------------
// 1. Patch src/components/Sidebar.jsx
// -------------------------------------------------------------
const sidebarPath = path.join(__dirname, '..', 'src', 'components', 'Sidebar.jsx');
let sidebarContent = fs.readFileSync(sidebarPath, 'utf8');

// Ensure isTpoSubdomain is imported
if (!sidebarContent.includes('isTpoSubdomain')) {
  sidebarContent = sidebarContent.replace(
    "import { isGprecPlacementSubdomain, GPREC_PLACEMENT_PORTALS } from '../utils/placementSubdomain';",
    "import { isGprecPlacementSubdomain, isTpoSubdomain, GPREC_PLACEMENT_PORTALS } from '../utils/placementSubdomain';"
  );
}

// Update menuSections to isolate TPO & Faculty items on tpo.lumixora.in
const oldSidebarSection = `  const isOfficerOrFaculty = isFaculty || isFounder || user?.isOfficer || user?.isDean || user?.email === 'dean.placements@gprec.ac.in' || user?.email === 'srikanth.csm@gprec.ac.in';

  const gprecSections = [`;

const newSidebarSection = `  const isOfficerOrFaculty = isFaculty || isFounder || user?.isOfficer || user?.isDean || user?.email === 'dean.placements@gprec.ac.in' || user?.email === 'srikanth.csm@gprec.ac.in';
  const isTpo = isTpoSubdomain();

  // Strict TPO & Faculty Only sections for tpo.lumixora.in
  const tpoSections = [
    {
      key: 'tpo_admin',
      title: '🏛️ T&P Officer Command',
      items: [
        { id: 'tpo-dashboard', label: 'T&P Officer Dashboard', icon: Shield, badge: 'OFFICER 🛡️' },
        { id: 'student-database', label: 'Student Placement Database', icon: Users, badge: 'DATABASE 🗄️' },
        { id: 'faculty-portal', label: 'T&P Faculty', icon: GraduationCap, badge: 'FACULTY 🎓' },
      ]
    },
    {
      key: 'support',
      title: '🏛️ GPREC Placement Cell',
      items: [
        { id: 'contact', label: 'Placement Support / Help', icon: Mail },
        { id: 'report-bug', label: 'Report Issue', icon: AlertTriangle },
      ]
    }
  ];

  const gprecSections = [`;

sidebarContent = sidebarContent.replace(oldSidebarSection, newSidebarSection);

// Update menuSections ternary
sidebarContent = sidebarContent.replace(
  'const menuSections = isGprecSubdomain ? gprecSections :',
  'const menuSections = isTpo ? tpoSections : (isGprecSubdomain ? gprecSections :'
);

fs.writeFileSync(sidebarPath, sidebarContent, 'utf8');
console.log('Patched Sidebar.jsx');

// -------------------------------------------------------------
// 2. Patch src/layouts/MainLayout.jsx
// -------------------------------------------------------------
const layoutPath = path.join(__dirname, '..', 'src', 'layouts', 'MainLayout.jsx');
let layoutContent = fs.readFileSync(layoutPath, 'utf8');

// Ensure isTpoSubdomain is imported
layoutContent = layoutContent.replace(
  "import { isGprecPlacementSubdomain } from '../utils/placementSubdomain';",
  "import { isGprecPlacementSubdomain, isTpoSubdomain } from '../utils/placementSubdomain';"
);

// Header title update
const oldHeaderTitle = `{isGprecPlacementSubdomain() ? (
                  <>
                    <span className="text-amber-400 font-extrabold">🏛️ GPREC Placement Suite</span>
                    <span className="text-xs text-gray-400 font-normal">| {profile.name || 'Scholar'}</span>
                  </>
                ) : (`;

const newHeaderTitle = `{isTpoSubdomain() ? (
                  <>
                    <span className="text-amber-400 font-extrabold">🏛️ GPREC TPO & Faculty Suite</span>
                    <span className="text-xs text-gray-400 font-normal">| {profile.name || 'Placement Officer'}</span>
                  </>
                ) : isGprecPlacementSubdomain() ? (
                  <>
                    <span className="text-amber-400 font-extrabold">🏛️ GPREC Placement Suite</span>
                    <span className="text-xs text-gray-400 font-normal">| {profile.name || 'Scholar'}</span>
                  </>
                ) : (`;

layoutContent = layoutContent.replace(oldHeaderTitle, newHeaderTitle);

// Header subtitle update
layoutContent = layoutContent.replace(
  "{isGprecPlacementSubdomain() ? 'Official Institutional Placement Command Center' : 'Explore your personalized academic portal'}",
  "{isTpoSubdomain() ? 'Official Institutional T&P Command & Administration Center' : (isGprecPlacementSubdomain() ? 'Official Institutional Placement Command Center' : 'Explore your personalized academic portal')}"
);

// Back button destination update
const oldBackCheck = `const isOff = user?.isOfficer || user?.isDean || user?.email === 'dean.placements@gprec.ac.in' || user?.email === 'srikanth.csm@gprec.ac.in';`;
const newBackCheck = `const isOff = isTpoSubdomain() || user?.isOfficer || user?.isDean || user?.email === 'dean.placements@gprec.ac.in' || user?.email === 'srikanth.csm@gprec.ac.in';`;
layoutContent = layoutContent.replace(oldBackCheck, newBackCheck);

fs.writeFileSync(layoutPath, layoutContent, 'utf8');
console.log('Patched MainLayout.jsx');

// -------------------------------------------------------------
// 3. Patch src/App.jsx
// -------------------------------------------------------------
const appPath = path.join(__dirname, '..', 'src', 'App.jsx');
let appContent = fs.readFileSync(appPath, 'utf8');

// Update activeTab default state to properly prioritize isTpoSubdomain
const oldActiveTabInit = `  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname.toLowerCase();
      if (pathname === '/verify' || pathname.startsWith('/verify/')) return 'verify';
      if (window.location.hash) {
        const hash = window.location.hash.replace(/^#\\/?/, '').trim().toLowerCase().split('/')[0];
        if (['verify', 'verify-cert', 'cert-verify', 'credential-verify'].includes(hash)) return 'verify';
        if (['ai-commander', 'placement', 'placements', 'speakverse', 'tech-pulse', 'tech-news', 'jobs-radar', 'tech-radar', 'interview', 'coding-practice', 'resume'].includes(hash)) return hash;
      }
      if (isGprecPlacementSubdomain()) {
        return 'ai-commander';
      }
    }
    return 'dashboard';
  });`;

const newActiveTabInit = `  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname.toLowerCase();
      if (pathname === '/verify' || pathname.startsWith('/verify/')) return 'verify';
      if (isTpoSubdomain()) {
        if (window.location.hash) {
          const hash = window.location.hash.replace(/^#\\/?/, '').trim().toLowerCase().split('/')[0];
          if (['tpo-dashboard', 'student-database', 'student-placement-db', 'placement-database', 'faculty-portal', 'contact', 'report-bug'].includes(hash)) return hash;
        }
        return 'tpo-dashboard';
      }
      if (window.location.hash) {
        const hash = window.location.hash.replace(/^#\\/?/, '').trim().toLowerCase().split('/')[0];
        if (['verify', 'verify-cert', 'cert-verify', 'credential-verify'].includes(hash)) return 'verify';
        if (['ai-commander', 'placement', 'placements', 'speakverse', 'tech-pulse', 'tech-news', 'jobs-radar', 'tech-radar', 'interview', 'coding-practice', 'resume'].includes(hash)) return hash;
      }
      if (isGprecPlacementSubdomain()) {
        return 'ai-commander';
      }
    }
    return 'dashboard';
  });`;

appContent = appContent.replace(oldActiveTabInit, newActiveTabInit);

// Update renderContent() to enforce TPO and Faculty only on tpo.lumixora.in
const oldRenderContentStart = `  const renderContent = () => {
    switch (activeTab) {`;

const newRenderContentStart = `  const renderContent = () => {
    // 0. Dedicated TPO & Faculty Subdomain Enforcer: SHOW ONLY TPO AND FACULTY
    if (isTpoSubdomain()) {
      switch (activeTab) {
        case 'student-database':
        case 'student-placement-db':
        case 'placement-database':
          return <StudentPlacementDatabase user={user} setActiveTab={handleTabChange} />;
        case 'faculty-portal':
          return <FacultyPortal user={user} setActiveTab={handleTabChange} />;
        case 'contact':
          return <ContactUs user={user} />;
        case 'report-bug':
          return <ReportBug user={user} />;
        case 'tpo-dashboard':
        case 'tpo-analytics':
        case 'placement-officer':
        default:
          return <GprecTpoPortal user={user} setActiveTab={handleTabChange} />;
      }
    }

    switch (activeTab) {`;

appContent = appContent.replace(oldRenderContentStart, newRenderContentStart);

// Update clubs case in App.jsx to never render in GPREC placement or TPO
const oldClubsCase = `      case 'clubs':
      case 'clubs-portal':
      case 'all-clubs':
        return <ClubsPortal user={user} />;`;

const newClubsCase = `      case 'clubs':
      case 'clubs-portal':
      case 'all-clubs':
        if (isTpoSubdomain()) return <GprecTpoPortal user={user} setActiveTab={handleTabChange} />;
        if (isGprecPlacementSubdomain()) return <AiPlacementCommander user={user} setActiveTab={handleTabChange} />;
        return <ClubsPortal user={user} />;`;

appContent = appContent.replace(oldClubsCase, newClubsCase);

// In handleHashChange in App.jsx, enforce TPO boundary
const oldHashChangeCheck = `    const handleHashChange = () => {
      const hash = window.location.hash.substring(1); // remove '#'
      if (hash) {
        const parts = hash.split('/');
        const tab = parts[0];`;

const newHashChangeCheck = `    const handleHashChange = () => {
      const hash = window.location.hash.substring(1); // remove '#'
      if (hash) {
        const parts = hash.split('/');
        const tab = parts[0];
        if (isTpoSub) {
          if (['tpo-dashboard', 'tpo-analytics', 'placement-officer', 'student-database', 'student-placement-db', 'placement-database', 'faculty-portal', 'contact', 'report-bug'].includes(tab)) {
            setActiveTab(tab);
          } else {
            setActiveTab('tpo-dashboard');
            window.location.hash = 'tpo-dashboard';
          }
          return;
        }`;

appContent = appContent.replace(oldHashChangeCheck, newHashChangeCheck);

fs.writeFileSync(appPath, appContent, 'utf8');
console.log('Patched App.jsx');
