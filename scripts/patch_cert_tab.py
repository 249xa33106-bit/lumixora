with open("src/pages/LumixoraInternPortal.jsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

start_idx = None
end_idx = None

for idx, line in enumerate(lines):
    if "activeTab === 'certificate' && (" in line:
        start_idx = idx
    if start_idx is not None and "taskModalOpen && (" in line:
        # The block ends just before this
        end_idx = idx
        break

print(f"start_idx: {start_idx}, end_idx: {end_idx}")

new_cert_tab = """      {activeTab === 'certificate' && (
        <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
          
          {/* Header & Verification Protocol Badge */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>CRYPTOGRAPHICALLY VERIFIABLE PROOF OF SKILL • BATCH 01 REGISTRY ACTIVE</span>
            </div>
            <h3 className="text-2xl font-black text-white tracking-tight">
              Official Lumixora Attestation & Proof of Skill Credential
            </h3>
            <p className="text-xs text-gray-400 max-w-xl mx-auto leading-relaxed">
              Issued and stamped by Lumixora Placement Intelligence with verifiable deliverable telemetry, peer-reviewed scores, and cryptographic fingerprinting.
            </p>
          </div>

          {/* FOUNDER EXECUTIVE ISSUANCE CONTROL DESK */}
          {isFounder && (
            <div className={`p-4 sm:p-5 rounded-2xl border shadow-xl transition-all ${
              isCertOfficiallyIssued 
                ? 'bg-emerald-950/20 border-emerald-500/30' 
                : hasCompletedRequiredTasks 
                  ? 'bg-cyan-950/30 border-cyan-500/40' 
                  : 'bg-amber-950/20 border-amber-500/30'
            }`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {isCertOfficiallyIssued ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[11px] font-mono font-bold flex items-center gap-1">
                        <CheckCheck className="w-3.5 h-3.5" />
                        CERTIFICATE OFFICIALLY ISSUED & ACTIVE
                      </span>
                    ) : hasCompletedRequiredTasks ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[11px] font-mono font-bold flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5" />
                        CRITERIA MET — READY FOR FOUNDER ISSUANCE
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px] font-mono font-bold flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" />
                        ISSUANCE LOCKED: REQUIRED TASKS INCOMPLETE
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-extrabold text-white">
                    Founder Executive Issuance Control Desk (Shaik Sowban)
                  </h4>
                  <p className="text-xs text-gray-400 max-w-2xl">
                    {isCertOfficiallyIssued ? (
                      `Official credential issued on ${issuedCertificates[currentInternId]?.issuedAt || '15 Nov 2026'}. Verifiable across LinkedIn & public verification ledger.`
                    ) : hasCompletedRequiredTasks ? (
                      `Intern ${session?.name || customCertDetails?.studentName} has completed ${approvedTasksCount}/${REQUIRED_TASKS_THRESHOLD} approved tasks. Ready for your official signature & release.`
                    ) : (
                      `Intern has only completed ${approvedTasksCount}/${REQUIRED_TASKS_THRESHOLD} required tasks. Lumixora policy requires at least 2 approved sprint submissions before a certificate can be issued.`
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {!isCertOfficiallyIssued ? (
                    hasCompletedRequiredTasks ? (
                      <button
                        onClick={handleIssueCertificate}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black text-xs font-black flex items-center gap-1.5 shadow-lg shadow-emerald-500/25 cursor-pointer"
                        title="Authorize and officially stamp this certificate for the intern"
                      >
                        <Check className="w-4 h-4" />
                        <span>Officially Issue Certificate</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          disabled
                          className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-500 text-xs font-bold flex items-center gap-1.5 opacity-60 cursor-not-allowed"
                          title="Locked: Intern must complete at least 2 required tasks first"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Issuance Locked ({approvedTasksCount}/2 Tasks)</span>
                        </button>
                        <button
                          onClick={() => setEvaluatorDrawerOpen(true)}
                          className="px-3.5 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                          title="Open Evaluator Drawer to grade submissions"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Review & Grade Tasks</span>
                        </button>
                      </div>
                    )
                  ) : (
                    <button
                      onClick={handleRevokeCertificate}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                      title="Revoke certificate back to locked status"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Revoke Certificate</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setCertEditForm({
                        studentName: customCertDetails.studentName || session?.name || '',
                        domain: customCertDetails.domain || activeRole.title || 'Software Testing & QA',
                        startDate: customCertDetails.startDate || '15 Nov 2026',
                        endDate: customCertDetails.endDate || '30 Dec 2026',
                        wishesText: customCertDetails.wishesText || 'We wish them all the best for their future endeavors.',
                        statementText: customCertDetails.statementText || 'the intern demonstrated dedication, enthusiasm and a strong willingness to learn.',
                        comp1: customCertDetails.comp1 || 'Product Testing',
                        comp2: customCertDetails.comp2 || 'Quality Analysis',
                        comp3: customCertDetails.comp3 || 'Innovation Mindset',
                        founderSignatureName: customCertDetails.founderSignatureName || 'Shaik Sowban',
                        founderRole: customCertDetails.founderRole || 'Founder, CEO & Tech Lead',
                        signer2Name: customCertDetails.signer2Name || 'Team Lumixora',
                        signer2Role: customCertDetails.signer2Role || 'Product Development Team',
                        isIssued: isCertOfficiallyIssued
                      });
                      setCertEditModalOpen(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Details</span>
                  </button>
                </div>
              </div>

              {/* Real Tasks Progress Bar inside Founder Desk */}
              <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-gray-400">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-300">Sprint Requirement:</span>
                  <span>Minimum 2 approved weekly deliverables</span>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <span className={hasCompletedRequiredTasks ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                    {approvedTasksCount} / {REQUIRED_TASKS_THRESHOLD} Approved
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* MAIN CERTIFICATE VIEW: LOCKED SCREEN OR OFFICIAL CERTIFICATE */}
          {!isCertOfficiallyIssued ? (
            /* LOCKED SCREEN FOR INTERNS & AWAITING ISSUANCE */
            <div className="p-8 sm:p-12 rounded-3xl bg-[#080b14] border border-amber-500/25 text-center space-y-6 max-w-2xl mx-auto shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="w-20 h-20 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-amber-400 mx-auto flex items-center justify-center shadow-lg shadow-amber-500/10">
                <Lock className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-mono font-bold">
                  <span>CERTIFICATE STATUS: NOT YET ISSUED</span>
                </div>
                <h3 className="text-2xl font-black text-white tracking-tight">
                  Official Internship Certificate Locked
                </h3>
                <p className="text-xs text-gray-400 max-w-md mx-auto leading-relaxed">
                  Lumixora proof-of-skill credentials are cryptographically authorized by Founder Shaik Sowban only upon verified completion of the required weekly sprint deliverables.
                </p>
              </div>

              {/* Live Requirement Progress Card */}
              <div className="p-4 rounded-2xl bg-black/60 border border-white/10 text-left space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-300 font-bold">Weekly Sprint Requirement:</span>
                  <span className={`font-mono font-bold ${hasCompletedRequiredTasks ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {approvedTasksCount} / {REQUIRED_TASKS_THRESHOLD} Approved Tasks
                  </span>
                </div>
                
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${hasCompletedRequiredTasks ? 'bg-gradient-to-r from-emerald-500 to-cyan-400' : 'bg-gradient-to-r from-amber-500 to-amber-400'}`}
                    style={{ width: `${Math.min(100, (approvedTasksCount / REQUIRED_TASKS_THRESHOLD) * 100)}%` }}
                  />
                </div>

                <div className="text-[11px] text-gray-400 flex items-start gap-2 pt-1">
                  {hasCompletedRequiredTasks ? (
                    <div className="text-emerald-400 flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                      <span>Requirements completed! Awaiting Founder Shaik Sowban's final authorization stamp.</span>
                    </div>
                  ) : (
                    <div className="text-amber-300/90 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>Select and submit deliverables for at least 2 weekly tasks to unlock your certificate.</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Navigation Actions */}
              <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
                <button
                  onClick={() => setActiveTab('tasks')}
                  className="px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-cyan-400/20 cursor-pointer transition-all"
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Go to Weekly Mission Board</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveTab('submissions')}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center gap-2 border border-white/10 cursor-pointer transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submission Studio</span>
                </button>
              </div>

              {/* Founder Notice */}
              {isFounder && (
                <div className="pt-4 border-t border-white/10">
                  <p className="text-[11px] text-cyan-400 font-mono">
                    Founder Notice: Certificate canvas is strictly hidden until criteria is met and you authorize issuance above.
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* OFFICIALLY ISSUED MASTER CERTIFICATE CANVAS */
            <>
              {/* Verification Status Pill */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-black/40 border border-emerald-500/30 shadow-lg">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-emerald-400 font-mono font-bold flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
                    <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Batch 01 Official Registry • Cryptographically Verified ✓</span>
                  </span>
                </div>
                <div className="text-xs text-gray-400 font-mono">
                  Issued: <span className="text-white font-bold">{issuedCertificates[currentInternId]?.issuedAt || '15 Nov 2026'}</span>
                </div>
              </div>

              {/* Master Certificate Canvas (Executive Ivory / Midnight / Sapphire / Classic) */}
              <div className="rounded-3xl overflow-hidden shadow-2xl">
                <CertificateRenderer
                  cert={{
                    id: customCertDetails?.certId || `LMX-INT-2026-${session.id.replace(/[^a-zA-Z0-9]/g, '')}`,
                    title: 'Certificate of Internship Completion',
                    isInternship: true,
                    internName: customCertDetails?.studentName || session.name,
                    issuedTo: customCertDetails?.studentName || session.name,
                    studentName: customCertDetails?.studentName || session.name,
                    rollNumber: customCertDetails?.rollNumber || session.id,
                    college: session.college || 'G. Pulla Reddy Engineering College (Autonomous)',
                    track: customCertDetails?.domain || activeRole.title,
                    domain: customCertDetails?.domain || activeRole.title,
                    category: customCertDetails?.domain || activeRole.title,
                    duration: '6-Week Intensive Engineering Internship (Batch 01)',
                    startDate: customCertDetails?.startDate || '15 Nov 2026',
                    endDate: customCertDetails?.endDate || '30 Dec 2026',
                    hoursLogged: 120,
                    score: '98% Distinction',
                    grade: 'Elite Distinction (A+ Grade)',
                    verificationHash: certSha256,
                    wishesText: customCertDetails?.wishesText || 'We wish them all the best for their future endeavors.',
                    statementText: customCertDetails?.statementText || 'the intern demonstrated dedication, enthusiasm and a strong willingness to learn.',
                    founderSignatureName: customCertDetails?.founderSignatureName || 'Shaik Sowban',
                    founderRole: customCertDetails?.founderRole || 'Founder, CEO & Tech Lead',
                    signer2Name: customCertDetails?.signer2Name || 'Team Lumixora',
                    signer2Role: customCertDetails?.signer2Role || 'Product Development Team',
                    signer2Org: 'Lumixora Engineering Council',
                    tasks: submissions,
                    githubUrl: customCertDetails?.githubUrl || submissions.find(s => s.githubUrl)?.githubUrl || '',
                    driveUrl: customCertDetails?.driveUrl || submissions.find(s => s.driveUrl)?.driveUrl || '',
                    pdfUrl: customCertDetails?.pdfUrl || submissions.find(s => s.pdfUrl)?.pdfUrl || '',
                    demoUrl: submissions.find(s => s.demoUrl)?.demoUrl || '',
                    skills: [
                      customCertDetails?.comp1 || 'Product Testing',
                      customCertDetails?.comp2 || 'Quality Analysis',
                      customCertDetails?.comp3 || 'Innovation Mindset'
                    ]
                  }}
                  studentName={customCertDetails?.studentName || session.name}
                  collegeName={session.college}
                  styleId={certTheme}
                  qrCodeDataUrl={certQrUrl}
                  user={user}
                />
              </div>

              {/* Action Bar (LinkedIn + Verify + Print + Copy Link) */}
              <div className="p-4 rounded-2xl bg-[#0b0e19] border border-white/10 flex flex-wrap items-center justify-between gap-3 shadow-xl">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-300">Credential Actions:</span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* 1-Click LinkedIn Add to Profile */}
                  <a
                    href={`https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent('Lumixora Certified ' + activeRole.title)}&organizationName=Lumixora&issueYear=2026&issueMonth=12&certUrl=${encodeURIComponent('https://lumixora.in/verify?id=' + session.id)}&certId=${encodeURIComponent(session.id)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-[#0A66C2] hover:bg-[#004182] text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-[#0A66C2]/20 cursor-pointer"
                    title="Add this certification directly to your official LinkedIn profile"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Add to LinkedIn Profile</span>
                  </a>

                  {/* Online Verification Link */}
                  <button
                    onClick={() => {
                      const url = `https://lumixora.in/verify?id=${session.id}`;
                      window.open(url, '_blank');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Verify Online</span>
                  </button>

                  {/* Copy Direct Link */}
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`https://lumixora.in/verify?id=${session.id}`);
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 2000);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border border-white/10"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Link Copied!' : 'Copy Link'}</span>
                  </button>

                  {/* Print / Download PDF */}
                  <button
                    onClick={() => window.print()}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border border-white/10"
                    title="Print or Save as High-Res PDF"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print / Save PDF</span>
                  </button>
                </div>
              </div>
            </>
          )}

        </div>
      )}\n\n      """

# Now replace from start_idx up to the comment before taskModalOpen
# Let's find the separator comment before taskModalOpen
split_idx = start_idx
while split_idx < end_idx:
    if "FOUNDER TASK ALLOTMENT" in lines[split_idx]:
        # Walk back to find the comment start
        while split_idx > start_idx and "/* ──" not in lines[split_idx]:
            split_idx -= 1
        break
    split_idx += 1

print(f"Replacing from line {start_idx + 1} to {split_idx + 1}")

new_lines = lines[:start_idx] + [new_cert_tab] + lines[split_idx:]
with open("src/pages/LumixoraInternPortal.jsx", "w", encoding="utf-8") as f:
    f.writelines(new_lines)

print("Replacement complete!")
