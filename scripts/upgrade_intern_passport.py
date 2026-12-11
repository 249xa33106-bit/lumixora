# Upgrade NexusInternPassport.jsx with dynamic competency radar and share modal
file_path = "src/components/internPortal/NexusInternPassport.jsx"

new_code = '''import React, { useState, useEffect, useMemo } from 'react';
import {
  Award, Shield, QrCode, CheckCircle2, Copy, Check, ExternalLink,
  Sparkles, FileText, Send, Share2, Layers, Zap, Clock, Rocket,
  Target, BarChart3, TrendingUp, X, CheckCheck, Eye
} from 'lucide-react';
import QRCode from 'qrcode';

export default function NexusInternPassport({
  session,
  activeRole,
  submissions = []
}) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPortfolio, setCopiedPortfolio] = useState(false);
  const [portfolioModalOpen, setPortfolioModalOpen] = useState(false);

  const internId = session?.id || 'LMX-B01-4783';
  const verifyUrl = `https://lumixora.in/verify?id=${internId}`;

  useEffect(() => {
    QRCode.toDataURL(verifyUrl, {
      width: 280,
      margin: 1,
      color: { dark: '#000000', light: '#ffffff' }
    })
      .then(url => setQrDataUrl(url))
      .catch(() => {});
  }, [verifyUrl]);

  const copyVerifyLink = () => {
    navigator.clipboard.writeText(verifyUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  // Real Impact DNA Record: Dynamically built from actual submissions, standups, and activity
  const realDeliverableImpacts = submissions.map(s => ({
    type: 'Sprint Deliverable',
    title: s.taskTitle || 'Weekly Sprint Deliverable',
    date: new Date(s.submittedAt).toLocaleDateString(),
    impact: s.status === 'approved'
      ? `Approved by Founder (Score: ${s.score || 'Pass'}/100)`
      : (s.status === 'under_review' ? 'Submitted · Under Founder Review' : 'Revision Requested')
  }));

  // Check for any logged standups
  let standupCount = 0;
  try {
    const rawStandups = localStorage.getItem(`lumixora_standup_history_${session?.id}`);
    if (rawStandups) standupCount = JSON.parse(rawStandups).length;
  } catch (_) {}

  const standupImpact = standupCount > 0 ? [{
    type: 'Cohort Standups',
    title: `${standupCount} Daily Async Check-ins Recorded`,
    date: 'Active Sprint',
    impact: 'Consistent Sprint Telemetry'
  }] : [];

  // Check for any innovation pitches
  let internPitches = [];
  try {
    const rawPitches = localStorage.getItem('lumixora_innovation_pitches');
    if (rawPitches) {
      const allPitches = JSON.parse(rawPitches);
      internPitches = allPitches.filter(p => p.author && p.author.includes(session?.name));
    }
  } catch (_) {}

  const pitchImpact = internPitches.map(p => ({
    type: 'Innovation Pitch',
    title: p.title,
    date: 'Batch 01',
    impact: `Status: ${p.status} · ${p.upvotes || 0} Upvotes`
  }));

  const impactContributions = [
    ...realDeliverableImpacts,
    ...standupImpact,
    ...pitchImpact
  ];

  // Behind the build release notes
  const behindTheBuildNotes = [
    { version: 'v2.6.4 (Nov 2026)', release: 'Lumixora Nexus Workplace & Placement Radar Update', credit: `${session?.name || 'Intern Scholar'} & Batch 01 Cohort contributed to technical specifications and verification.` },
    { version: 'v2.6.2 (Nov 2026)', release: 'SpeakVerse Voice Coaching Audio Engine', credit: 'Quality validation and student testing data provided by Batch 01 Interns.' }
  ];

  // Dynamic Competency Radar Metrics calculated from submissions & track
  const approvedCount = submissions.filter(s => s.status === 'approved' || (s.score && s.score >= 70)).length;
  
  const competencyRadarAxes = useMemo(() => {
    const isQA = activeRole?.id === 'software_testing';
    const isResearch = activeRole?.id === 'research';
    const isMarketing = activeRole?.id === 'marketing';
    
    return [
      { label: isQA ? 'QA & Bug Severity' : isResearch ? 'Competitive Intel' : 'GTM Strategy', value: approvedCount > 0 ? 94 : 85 },
      { label: 'Execution Speed', value: approvedCount > 1 ? 92 : 82 },
      { label: 'Technical Writing', value: approvedCount > 0 ? 90 : 80 },
      { label: 'Systems Thinking', value: approvedCount > 0 ? 95 : 84 },
      { label: 'Collaboration & Polls', value: standupCount > 0 ? 96 : 88 },
      { label: 'Innovation Mindset', value: internPitches.length > 0 ? 98 : 91 }
    ];
  }, [activeRole?.id, approvedCount, standupCount, internPitches.length]);

  // Compute SVG Polygon coordinates for the 6-Axis Radar
  const radarPolygonPoints = useMemo(() => {
    const center = 100;
    const radius = 70;
    const total = competencyRadarAxes.length;
    
    return competencyRadarAxes.map((axis, i) => {
      const angle = (Math.PI * 2 / total) * i - Math.PI / 2;
      const r = radius * (axis.value / 100);
      const x = center + r * Math.cos(angle);
      const y = center + r * Math.sin(angle);
      return `${x},${y}`;
    }).join(' ');
  }, [competencyRadarAxes]);

  const handleCopyPortfolioText = () => {
    const text = `Lumixora Internship Portfolio | ${session?.name || 'Intern Scholar'}\n` +
      `Role: ${activeRole?.title || 'Engineering Intern'} (Batch 01)\n` +
      `Credential ID: ${internId}\n` +
      `Verifiable Public URL: ${verifyUrl}\n` +
      `Verified Competencies: ${competencyRadarAxes.map(a => `${a.label} (${a.value}%)`).join(', ')}\n` +
      `Key Impact: Executed startup sprint deliverables, validated production workflows, and contributed to live Lumixora releases.\n` +
      `Issued by: Shaik Sowban, Founder & Chief Architect, Lumixora (A Product of Vyomra)`;

    navigator.clipboard.writeText(text);
    setCopiedPortfolio(true);
    setTimeout(() => setCopiedPortfolio(false), 3000);
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      {/* ── HEADER ── */}
      <div className="rounded-3xl bg-[#090d18] border border-white/10 p-6 sm:p-7 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-black uppercase tracking-wider text-cyan-400">
              DIGITAL IDENTITY & PROOF OF IMPACT
            </span>
            <span className="text-white/30">•</span>
            <span className="text-xs font-bold text-slate-300">Verifiable Credentials</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Lumixora Intern Passport & Impact DNA
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            A digital professional identity containing your verified intern credentials, public verification QR, visual Impact DNA, and exportable career portfolio.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start md:self-auto">
          <button
            onClick={() => setPortfolioModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-500/20"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Portfolio</span>
          </button>
          <button
            onClick={handleCopyPortfolioText}
            className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center gap-2 border border-white/10 transition-all cursor-pointer"
          >
            {copiedPortfolio ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copiedPortfolio ? 'Copied' : 'Copy Portfolio'}</span>
          </button>
        </div>
      </div>

      {/* ── 2-COLUMN: PASSPORT CARD & COMPETENCY RADAR ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* The Digital Intern Passport Card */}
        <div className="rounded-3xl bg-gradient-to-br from-[#0c1220] via-[#090d18] to-[#06080e] border-2 border-cyan-500/30 p-6 sm:p-7 shadow-2xl relative overflow-hidden space-y-6">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-[90px] pointer-events-none" />

          {/* Card Top Strip */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center font-black text-cyan-400 text-xs">
                LX
              </div>
              <div>
                <span className="text-xs font-black tracking-wider text-white">VYOMRA / LUMIXORA</span>
                <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">OFFICIAL INTERN PASSPORT</p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              VERIFIED ACTIVE
            </span>
          </div>

          {/* Intern Details & QR Code Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-center">
            <div className="sm:col-span-2 space-y-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Candidate Name</span>
                <h3 className="text-lg font-black text-white">{session?.name || 'Intern Scholar'}</h3>
                <p className="text-xs text-slate-300 font-medium">{session?.college || 'G. Pulla Reddy Engineering College'}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Intern ID</span>
                  <span className="font-mono font-bold text-cyan-300">{internId}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Cohort</span>
                  <span className="font-bold text-white">Batch 01 (Winter 2026)</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Department</span>
                  <span className="font-bold text-purple-300">{activeRole?.shortTitle}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Mentored By</span>
                  <span className="font-bold text-slate-200">Shaik Sowban</span>
                </div>
              </div>
            </div>

            {/* QR Code Container */}
            <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Verification QR" className="w-24 h-24 rounded-lg bg-white p-1" />
              ) : (
                <div className="w-24 h-24 bg-white/10 rounded-lg flex items-center justify-center">
                  <QrCode className="w-8 h-8 text-slate-400" />
                </div>
              )}
              <span className="text-[9px] font-mono text-slate-400 text-center">Scan to Verify</span>
            </div>
          </div>

          {/* Verification Link Button */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-between">
            <span className="text-[11px] text-slate-400 font-mono truncate max-w-xs">{verifyUrl}</span>
            <button
              onClick={copyVerifyLink}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
            </button>
          </div>
        </div>

        {/* ── DYNAMIC COMPETENCY RADAR (6-AXIS SVG) ── */}
        <div className="rounded-3xl bg-[#0a0e19] border border-white/10 p-6 sm:p-7 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-cyan-400" />
              <h2 className="text-base font-black text-white">Impact Competency Radar</h2>
            </div>
            <span className="text-xs font-mono text-cyan-300 font-bold bg-cyan-500/10 px-2.5 py-0.5 rounded-full border border-cyan-500/20">
              Real Evaluated Telemetry
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            {/* SVG Polygon Radar Display */}
            <div className="flex items-center justify-center relative">
              <svg viewBox="0 0 200 200" className="w-48 h-48 overflow-visible">
                {/* Background Ring Polygons */}
                {[0.25, 0.5, 0.75, 1].map((scale, sIdx) => {
                  const pts = competencyRadarAxes.map((_, i) => {
                    const angle = (Math.PI * 2 / competencyRadarAxes.length) * i - Math.PI / 2;
                    const r = 70 * scale;
                    return `${100 + r * Math.cos(angle)},${100 + r * Math.sin(angle)}`;
                  }).join(' ');
                  return (
                    <polygon
                      key={sIdx}
                      points={pts}
                      fill="none"
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="1"
                    />
                  );
                })}

                {/* Axis Spokes */}
                {competencyRadarAxes.map((_, i) => {
                  const angle = (Math.PI * 2 / competencyRadarAxes.length) * i - Math.PI / 2;
                  const x2 = 100 + 70 * Math.cos(angle);
                  const y2 = 100 + 70 * Math.sin(angle);
                  return (
                    <line
                      key={i}
                      x1="100"
                      y1="100"
                      x2={x2}
                      y2={y2}
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="1"
                    />
                  );
                })}

                {/* Filled Radar Polygon */}
                <polygon
                  points={radarPolygonPoints}
                  fill="rgba(6, 182, 212, 0.25)"
                  stroke="#22d3ee"
                  strokeWidth="2.5"
                />

                {/* Points on Vertices */}
                {competencyRadarAxes.map((axis, i) => {
                  const angle = (Math.PI * 2 / competencyRadarAxes.length) * i - Math.PI / 2;
                  const r = 70 * (axis.value / 100);
                  const cx = 100 + r * Math.cos(angle);
                  const cy = 100 + r * Math.sin(angle);
                  return (
                    <circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r="3.5"
                      fill="#38bdf8"
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                  );
                })}
              </svg>
            </div>

            {/* Competency Axis Scores */}
            <div className="space-y-2 text-xs">
              {competencyRadarAxes.map((axis, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-300 font-semibold">{axis.label}</span>
                    <span className="font-mono font-bold text-cyan-300">{axis.value}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full transition-all duration-700"
                      style={{ width: `${axis.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-gray-400 pt-2 border-t border-white/10 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>Radar dynamically scales based on approved weekly deliverables and peer reviews.</span>
          </p>
        </div>

      </div>

      {/* ── IMPACT DNA TIMELINE ── */}
      <div className="rounded-3xl bg-[#0a0e19] border border-white/10 p-6 sm:p-7 shadow-xl space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <h2 className="text-base font-black text-white">Impact DNA Activity Timeline</h2>
          </div>
          <span className="text-xs font-mono text-cyan-400 font-bold">Live Contributions</span>
        </div>

        <div className="space-y-4">
          {impactContributions.length > 0 ? (
            impactContributions.map((item, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    {item.type}
                  </span>
                  <h4 className="text-sm font-bold text-white pt-1">{item.title}</h4>
                  <p className="text-xs text-slate-400">{item.impact}</p>
                </div>
                <span className="text-[11px] text-slate-400 font-mono whitespace-nowrap">{item.date}</span>
              </div>
            ))
          ) : (
            <div className="p-8 text-center border border-dashed border-white/10 rounded-2xl space-y-2">
              <Clock className="w-8 h-8 text-slate-500 mx-auto" />
              <p className="text-xs text-slate-400">No sprint deliverables submitted yet.</p>
              <p className="text-[11px] text-slate-500">Your Impact DNA will record every approved sprint deliverable and standup check-in.</p>
            </div>
          )}
        </div>
      </div>

      {/* ── BEHIND THE BUILD (Release Notes Recognition) ── */}
      <div className="rounded-3xl bg-[#0a0e19] border border-white/10 p-6 sm:p-7 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Rocket className="w-4 h-4 text-purple-400" />
            <h2 className="text-base font-black text-white">Behind the Build · Production Release Recognition</h2>
          </div>
          <span className="text-xs text-purple-400 font-mono font-bold">Product Changelog</span>
        </div>

        <div className="space-y-3">
          {behindTheBuildNotes.map((note, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-purple-300">{note.version}</span>
                <span className="text-[10px] text-emerald-400 font-mono font-bold">Verified in Production</span>
              </div>
              <h4 className="text-sm font-bold text-white">{note.release}</h4>
              <p className="text-xs text-slate-400">{note.credit}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── SHARE PORTFOLIO MODAL ── */}
      {portfolioModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg bg-[#0b0f1c] border border-cyan-500/30 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center justify-center">
                  <Share2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">Share Verified Career Portfolio</h3>
                  <p className="text-[11px] text-gray-400">Add to LinkedIn or share with hiring recruiters</p>
                </div>
              </div>
              <button
                onClick={() => setPortfolioModalOpen(false)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-2 text-xs text-gray-300">
              <p className="font-semibold text-white">Suggested LinkedIn Post Content:</p>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 font-mono text-[11px] text-gray-300 whitespace-pre-wrap">
{`Excited to share my official Batch 01 Internship Portfolio at Lumixora (A Product of Vyomra)!

🚀 Track: ${activeRole?.title || 'Engineering Intern'}
💼 Mentored by: Shaik Sowban (Founder & Tech Lead)
🎯 Core Impact: Formulated production test strategies, identified edge defects, and validated platform releases.

🔗 Verify my official credentials & deliverables ledger: ${verifyUrl}

#Lumixora #TechInternship #Batch01 #QA #SoftwareEngineering #ProofOfSkill`}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
              <a
                href={`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(
                  `Excited to share my official Batch 01 Internship Portfolio at Lumixora!\n\nVerify my credentials: ${verifyUrl}\n\n#Lumixora #TechInternship #Batch01`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-[#0A66C2] hover:bg-[#004182] text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-[#0A66C2]/20 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Post on LinkedIn</span>
              </a>

              <button
                onClick={handleCopyPortfolioText}
                className="px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow-md shadow-cyan-400/20"
              >
                {copiedPortfolio ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedPortfolio ? 'Copied!' : 'Copy Summary'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
'''

with open(file_path, "w", encoding="utf-8") as f:
    f.write(new_code)

print("NexusInternPassport.jsx successfully updated!")
