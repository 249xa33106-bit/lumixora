const fs = require('fs');

let src = fs.readFileSync('src/pages/HackathonPortal.jsx', 'utf8');

// 1. Add import for getLiveStatus & getRemainingDays
if (!src.includes("from '../utils/opportunityStatus'")) {
  src = src.replace(
    "from '../data/internshipsData';",
    "from '../data/internshipsData';\r\nimport { getLiveStatus, getRemainingDays } from '../utils/opportunityStatus';"
  );
  console.log('Added opportunityStatus import');
}

// 2. Add internship status filter state & hackathon status filter state
if (!src.includes("const [internshipStatusFilter, setInternshipStatusFilter] = useState('All');")) {
  src = src.replace(
    "const [selectedBatch, setSelectedBatch] = useState('All Batches');",
    "const [selectedBatch, setSelectedBatch] = useState('All Batches');\r\n  const [internshipStatusFilter, setInternshipStatusFilter] = useState('All');"
  );
  console.log('Added internshipStatusFilter state');
}

// 3. Compute dynamic live status for allHackathons
const oldAllHackathons = `  const allHackathons = useMemo(() => {
    const customIds = new Set(customHackathons.map(h => h.id));
    const mergedDefaults = DEFAULT_HACKATHONS.filter(h => !customIds.has(h.id));
    return [...customHackathons, ...mergedDefaults];
  }, [customHackathons]);`;

const newAllHackathons = `  const allHackathons = useMemo(() => {
    const customIds = new Set(customHackathons.map(h => h.id));
    const mergedDefaults = DEFAULT_HACKATHONS.filter(h => !customIds.has(h.id));
    return [...customHackathons, ...mergedDefaults].map(h => {
      const liveStatus = getLiveStatus(h.deadline, h.status, 'Open');
      const remainingText = getRemainingDays(h.deadline);
      return { ...h, status: liveStatus, remainingText };
    });
  }, [customHackathons]);`;

if (src.includes(oldAllHackathons)) {
  src = src.replace(oldAllHackathons, newAllHackathons);
  console.log('Updated allHackathons with liveStatus computation');
} else {
  console.warn('Could not match oldAllHackathons exactly, trying regex');
  src = src.replace(/const allHackathons = useMemo\(\(\) => \{[\s\S]*?return \[\.\.\.customHackathons, \.\.\.mergedDefaults\];\s*\}, \[customHackathons\]\);/,
`const allHackathons = useMemo(() => {
    const customIds = new Set(customHackathons.map(h => h.id));
    const mergedDefaults = DEFAULT_HACKATHONS.filter(h => !customIds.has(h.id));
    return [...customHackathons, ...mergedDefaults].map(h => {
      const liveStatus = getLiveStatus(h.deadline, h.status, 'Open');
      const remainingText = getRemainingDays(h.deadline);
      return { ...h, status: liveStatus, remainingText };
    });
  }, [customHackathons]);`);
}

// 4. Compute dynamic live status for allInternships
const oldAllInternships = `  const allInternships = useMemo(() => {
    const customIds = new Set(customInternships.map(i => i.id));
    const mergedDefaults = DEFAULT_INTERNSHIPS.filter(i => !customIds.has(i.id));
    return [...customInternships, ...mergedDefaults];
  }, [customInternships]);`;

const newAllInternships = `  const allInternships = useMemo(() => {
    const customIds = new Set(customInternships.map(i => i.id));
    const mergedDefaults = DEFAULT_INTERNSHIPS.filter(i => !customIds.has(i.id));
    return [...customInternships, ...mergedDefaults].map(intern => {
      const liveStatus = getLiveStatus(intern.deadline, intern.status, 'Actively Hiring');
      const remainingText = getRemainingDays(intern.deadline);
      return { ...intern, status: liveStatus, remainingText };
    });
  }, [customInternships]);`;

if (src.includes(oldAllInternships)) {
  src = src.replace(oldAllInternships, newAllInternships);
  console.log('Updated allInternships with liveStatus computation');
} else {
  console.warn('Could not match oldAllInternships exactly, trying regex');
  src = src.replace(/const allInternships = useMemo\(\(\) => \{[\s\S]*?return \[\.\.\.customInternships, \.\.\.mergedDefaults\];\s*\}, \[customInternships\]\);/,
`const allInternships = useMemo(() => {
    const customIds = new Set(customInternships.map(i => i.id));
    const mergedDefaults = DEFAULT_INTERNSHIPS.filter(i => !customIds.has(i.id));
    return [...customInternships, ...mergedDefaults].map(intern => {
      const liveStatus = getLiveStatus(intern.deadline, intern.status, 'Actively Hiring');
      const remainingText = getRemainingDays(intern.deadline);
      return { ...intern, status: liveStatus, remainingText };
    });
  }, [customInternships]);`);
}

// 5. Update filteredHackathons status filter
// Ensure selectedStatus filtering works with 'All', 'Live / Open', 'Closing Soon', 'Upcoming', 'Closed'
src = src.replace(
  "if (selectedStatus !== 'All' && h.status !== selectedStatus) return false;",
  `if (selectedStatus === 'Live') {
        if (h.status === 'Closed') return false;
      } else if (selectedStatus !== 'All') {
        if (h.status.toLowerCase() !== selectedStatus.toLowerCase()) return false;
      }`
);

// 6. Update filteredInternships to support internshipStatusFilter
src = src.replace(
  "if (selectedDomain !== 'All Domains' && i.domain !== selectedDomain) return false;",
  `if (internshipStatusFilter === 'Live') {
        if (i.status === 'Closed') return false;
      } else if (internshipStatusFilter !== 'All') {
        if (i.status.toLowerCase() !== internshipStatusFilter.toLowerCase()) return false;
      }
      if (selectedDomain !== 'All Domains' && i.domain !== selectedDomain) return false;`
);

src = src.replace(
  "}, [allInternships, activeTabMode, bookmarkedIds, selectedDomain, selectedBatch, internshipSearchQuery]);",
  "}, [allInternships, activeTabMode, bookmarkedIds, selectedDomain, selectedBatch, internshipStatusFilter, internshipSearchQuery]);"
);

fs.writeFileSync('src/pages/HackathonPortal.jsx', src, 'utf8');
console.log('Successfully patched status logic in HackathonPortal.jsx!');
