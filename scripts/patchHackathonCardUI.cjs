const fs = require('fs');

let src = fs.readFileSync('src/pages/HackathonPortal.jsx', 'utf8');

// 1. Update the Header metrics counters to show Live and Total counts
src = src.replace(
  '<span className="text-base font-black text-white">{allInternships.length} Actively Hiring</span>',
  '<span className="text-base font-black text-white">{allInternships.filter(i => i.status !== \'Closed\').length} Live Hiring <span className="text-xs font-normal text-gray-400">({allInternships.filter(i => i.status === \'Closed\').length} Closed)</span></span>'
);

src = src.replace(
  '<span className="text-base font-black text-white">{allHackathons.length} Live Tracks</span>',
  '<span className="text-base font-black text-white">{allHackathons.filter(h => h.status !== \'Closed\').length} Live Tracks <span className="text-xs font-normal text-gray-400">({allHackathons.filter(h => h.status === \'Closed\').length} Closed)</span></span>'
);

// 2. Add Status Filter Bar to Hackathons View (Live, All, Closing Soon, Upcoming, Closed)
const hackathonFilterAnchor = `<div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Mode:</span>`;

const newHackathonFilter = `<div className="flex items-center gap-1.5 shrink-0 bg-white/5 p-1 rounded-xl border border-white/10">
                <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider px-2">Status:</span>
                {[
                  { id: 'Live', label: '🟢 Live Only' },
                  { id: 'All', label: 'All' },
                  { id: 'Closing Soon', label: '⏳ Closing Soon' },
                  { id: 'Upcoming', label: '🚀 Upcoming' },
                  { id: 'Closed', label: '🔒 Closed' }
                ].map(st => (
                  <button
                    key={st.id}
                    onClick={() => setSelectedStatus(st.id)}
                    className={\`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all \${
                      selectedStatus === st.id
                        ? 'bg-amber-400 text-black shadow-sm font-black'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }\`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Mode:</span>`;

if (src.includes(hackathonFilterAnchor)) {
  src = src.replace(hackathonFilterAnchor, newHackathonFilter);
  console.log('Added Status Filter Bar to Hackathons view');
} else {
  console.warn('Could not match hackathonFilterAnchor');
}

// 3. Update Hackathon Card:
// - Status Pill at the top right: Live / Closing Soon / Closed / Upcoming
// - Visual styling when closed (grayscale opacity)
// - Register By row showing countdown
// - Disabled button when closed: "Registration Closed"
const oldHackathonCardHeader = `<div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span className={\`px-2.5 py-1 rounded-full text-[10px] font-black tracking-wider uppercase backdrop-blur-md shadow-md \${
                        h.mode === 'Online' ? 'bg-blue-500/80 text-white' : h.mode === 'Offline' ? 'bg-purple-500/80 text-white' : 'bg-emerald-500/80 text-white'
                      }\`}>
                        {h.mode}
                      </span>

                      <button
                        onClick={() => toggleBookmark(h.id)}
                        className={\`p-2 rounded-xl backdrop-blur-md transition-colors \${
                          isBookmarked ? 'bg-amber-400 text-black' : 'bg-black/60 text-white hover:bg-black/80'
                        }\`}
                      >
                        {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                    </div>`;

const newHackathonCardHeader = `<div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className={\`px-2.5 py-1 rounded-full text-[10px] font-black tracking-wider uppercase backdrop-blur-md shadow-md \${
                          h.mode === 'Online' ? 'bg-blue-500/80 text-white' : h.mode === 'Offline' ? 'bg-purple-500/80 text-white' : 'bg-emerald-500/80 text-white'
                        }\`}>
                          {h.mode}
                        </span>

                        <span className={\`px-2.5 py-1 rounded-full text-[10px] font-black tracking-wider uppercase backdrop-blur-md shadow-md flex items-center gap-1 \${
                          h.status === 'Closed'
                            ? 'bg-red-950/80 text-rose-300 border border-red-500/30'
                            : h.status === 'Closing Soon'
                            ? 'bg-amber-500/90 text-black border border-amber-300 animate-pulse font-extrabold'
                            : h.status === 'Upcoming'
                            ? 'bg-blue-900/80 text-cyan-300 border border-cyan-500/30'
                            : 'bg-emerald-500/85 text-black border border-emerald-300 font-extrabold'
                        }\`}>
                          <span className={\`w-1.5 h-1.5 rounded-full \${
                            h.status === 'Closed' ? 'bg-rose-400' : h.status === 'Closing Soon' ? 'bg-amber-900' : 'bg-white'
                          }\`} />
                          {h.status === 'Closed' ? 'Closed' : h.status === 'Closing Soon' ? 'Closing Soon' : h.status === 'Upcoming' ? 'Upcoming' : 'Live'}
                        </span>
                      </div>

                      <button
                        onClick={() => toggleBookmark(h.id)}
                        className={\`p-2 rounded-xl backdrop-blur-md transition-colors shrink-0 \${
                          isBookmarked ? 'bg-amber-400 text-black' : 'bg-black/60 text-white hover:bg-black/80'
                        }\`}
                      >
                        {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                    </div>`;

if (src.includes(oldHackathonCardHeader)) {
  src = src.replace(oldHackathonCardHeader, newHackathonCardHeader);
  console.log('Updated Hackathon card header with Live / Closed pills');
} else {
  console.warn('Could not match oldHackathonCardHeader');
}

// Update Hackathon Register By row:
const oldHackathonDeadlineRow = `<div className="flex items-center justify-between text-xs">
                        <span className="text-gray-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-cyan-400" /> Register By:
                        </span>
                        <span className={\`font-bold \${isUrgent ? 'text-rose-400 animate-pulse' : 'text-gray-200'}\`}>
                          {h.deadline}
                        </span>
                      </div>`;

const newHackathonDeadlineRow = `<div className="flex items-center justify-between text-xs">
                        <span className="text-gray-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-cyan-400" /> Deadline:
                        </span>
                        <div className="text-right">
                          <span className={\`font-bold block \${
                            h.status === 'Closed'
                              ? 'text-rose-400 line-through'
                              : isUrgent
                              ? 'text-amber-400 font-black animate-pulse'
                              : 'text-gray-200'
                          }\`}>
                            {h.deadline}
                          </span>
                          {h.remainingText && (
                            <span className={\`text-[10px] font-semibold \${
                              h.status === 'Closed' ? 'text-rose-400/80' : isUrgent ? 'text-amber-300 font-black' : 'text-gray-400'
                            }\`}>
                              ({h.remainingText})
                            </span>
                          )}
                        </div>
                      </div>`;

if (src.includes(oldHackathonDeadlineRow)) {
  src = src.replace(oldHackathonDeadlineRow, newHackathonDeadlineRow);
  console.log('Updated Hackathon deadline row');
} else {
  console.warn('Could not match oldHackathonDeadlineRow');
}

// Update Hackathon Apply Button when closed:
const oldHackathonApplyBtn = `<a
                      href={h.applyUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-black font-extrabold text-xs flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity shadow-md"
                    >
                      <span>Apply Official</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>`;

const newHackathonApplyBtn = `{h.status === 'Closed' ? (
                      <span className="flex-1 py-2.5 px-4 rounded-xl bg-white/5 border border-white/10 text-gray-400 font-bold text-xs flex items-center justify-center gap-1.5 cursor-not-allowed">
                        <span>Registration Closed</span>
                      </span>
                    ) : (
                      <a
                        href={h.applyUrl || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-black font-extrabold text-xs flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity shadow-md"
                      >
                        <span>Apply Official</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}`;

if (src.includes(oldHackathonApplyBtn)) {
  src = src.replace(oldHackathonApplyBtn, newHackathonApplyBtn);
  console.log('Updated Hackathon apply button with closed state');
} else {
  console.warn('Could not match oldHackathonApplyBtn');
}

// 4. Update Internship Portal View:
// Add Status Filter Bar (Live Only, All, Closing Soon, Upcoming, Closed)
const internshipFilterAnchor = `<div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Eligible Batch:</span>`;

const newInternshipFilter = `<div className="flex items-center gap-1.5 shrink-0 bg-white/5 p-1 rounded-xl border border-white/10">
                <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider px-2">Status:</span>
                {[
                  { id: 'Live', label: '🟢 Live Hiring' },
                  { id: 'All', label: 'All' },
                  { id: 'Closing Soon', label: '⏳ Closing Soon' },
                  { id: 'Upcoming', label: '🚀 Upcoming' },
                  { id: 'Closed', label: '🔒 Closed' }
                ].map(st => (
                  <button
                    key={st.id}
                    onClick={() => setInternshipStatusFilter(st.id)}
                    className={\`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all \${
                      internshipStatusFilter === st.id
                        ? 'bg-brand-teal text-black shadow-sm font-black'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }\`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Eligible Batch:</span>`;

if (src.includes(internshipFilterAnchor)) {
  src = src.replace(internshipFilterAnchor, newInternshipFilter);
  console.log('Added Status Filter Bar to Internships view');
} else {
  console.warn('Could not match internshipFilterAnchor');
}

// 5. Update Internship Card:
// Add status pill at company header row
const oldInternHeader = `<div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl shadow-inner group-hover:scale-105 transition-transform">
                            {intern.logo || '🏢'}
                          </div>
                          <div>
                            <h4 className="text-sm font-extrabold text-white group-hover:text-brand-teal transition-colors">
                              {intern.company}
                            </h4>
                            <span className="text-[11px] text-gray-400 font-medium">📍 {intern.location}</span>
                          </div>
                        </div>`;

const newInternHeader = `<div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl shadow-inner group-hover:scale-105 transition-transform shrink-0">
                            {intern.logo || '🏢'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-extrabold text-white group-hover:text-brand-teal transition-colors">
                                {intern.company}
                              </h4>
                              <span className={\`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider \${
                                intern.status === 'Closed'
                                  ? 'bg-red-950/80 text-rose-300 border border-red-500/30'
                                  : intern.status === 'Closing Soon'
                                  ? 'bg-amber-400/90 text-black border border-amber-300 font-extrabold animate-pulse'
                                  : intern.status === 'Upcoming'
                                  ? 'bg-blue-900/80 text-cyan-300 border border-cyan-500/30'
                                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              }\`}>
                                {intern.status === 'Closed' ? 'Closed' : intern.status === 'Closing Soon' ? 'Closing Soon' : intern.status === 'Upcoming' ? 'Upcoming' : 'Live'}
                              </span>
                            </div>
                            <span className="text-[11px] text-gray-400 font-medium">📍 {intern.location}</span>
                          </div>
                        </div>`;

if (src.includes(oldInternHeader)) {
  src = src.replace(oldInternHeader, newInternHeader);
  console.log('Updated Internship card header with status pill');
} else {
  console.warn('Could not match oldInternHeader');
}

// Add Deadline & Countdown row to Internship card meta
const oldInternDurationRow = `<div className="flex items-center justify-between text-xs">
                          <span className="text-gray-400 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-cyan-400" /> Duration:
                          </span>
                          <span className="font-semibold text-gray-200">{intern.duration}</span>
                        </div>`;

const newInternDurationRow = `<div className="flex items-center justify-between text-xs">
                          <span className="text-gray-400 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-cyan-400" /> Duration:
                          </span>
                          <span className="font-semibold text-gray-200">{intern.duration}</span>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-400 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-amber-400" /> Deadline:
                          </span>
                          <div className="text-right">
                            <span className={\`font-bold \${
                              intern.status === 'Closed'
                                ? 'text-rose-400 line-through'
                                : intern.status === 'Closing Soon'
                                ? 'text-amber-400 animate-pulse font-black'
                                : 'text-gray-200'
                            }\`}>
                              {intern.deadline || 'Rolling'}
                            </span>
                            {intern.remainingText && (
                              <span className={\`text-[10px] ml-1 font-semibold \${
                                intern.status === 'Closed' ? 'text-rose-400/80' : intern.status === 'Closing Soon' ? 'text-amber-300 font-black' : 'text-gray-400'
                              }\`}>
                                ({intern.remainingText})
                              </span>
                            )}
                          </div>
                        </div>`;

if (src.includes(oldInternDurationRow)) {
  src = src.replace(oldInternDurationRow, newInternDurationRow);
  console.log('Updated Internship duration and deadline row');
} else {
  console.warn('Could not match oldInternDurationRow');
}

// Update Internship Apply Button when closed
const oldInternApplyBtn = `<a
                        href={intern.applyUrl || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-brand-teal to-brand-blue text-black font-extrabold text-xs flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity shadow-md"
                      >
                        <span>Apply Official</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>`;

const newInternApplyBtn = `{intern.status === 'Closed' ? (
                        <span className="flex-1 py-2.5 px-4 rounded-xl bg-white/5 border border-white/10 text-gray-400 font-bold text-xs flex items-center justify-center gap-1.5 cursor-not-allowed">
                          <span>Applications Closed</span>
                        </span>
                      ) : (
                        <a
                          href={intern.applyUrl || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-brand-teal to-brand-blue text-black font-extrabold text-xs flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity shadow-md"
                        >
                          <span>Apply Official</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}`;

if (src.includes(oldInternApplyBtn)) {
  src = src.replace(oldInternApplyBtn, newInternApplyBtn);
  console.log('Updated Internship apply button with closed state');
} else {
  console.warn('Could not match oldInternApplyBtn');
}

fs.writeFileSync('src/pages/HackathonPortal.jsx', src, 'utf8');
console.log('HackathonPortal.jsx updated successfully!');
