# -*- coding: utf-8 -*-
with open("src/pages/LumixoraInternPortal.jsx", "r", encoding="utf-8") as f:
    text = f.read()

# 1. Update onSaveEvaluation in EvaluatorReviewDrawer
old_eval_save = """        onSaveEvaluation={(updatedSub, evaluatedIntern) => {
          if (evaluatedIntern.id === session.id) {
            setSubmissions(prev => {
              const updated = [...prev.filter(s => s.deliverableId !== updatedSub.deliverableId), updatedSub];
              return updated;
            });
          }
        }}"""

new_eval_save = """        onSaveEvaluation={(updatedSub, evaluatedIntern) => {
          const currentId = session?.id || currentInternId;
          const targetId = evaluatedIntern?.id || evaluatedIntern?.refId;
          if (!targetId || targetId === currentId || evaluatedIntern?.email === session?.email) {
            setSubmissions(prev => {
              const updated = [...prev.filter(s => s.deliverableId !== updatedSub.deliverableId && s.id !== updatedSub.id), updatedSub];
              return updated;
            });
          }
          try {
            const saved = localStorage.getItem(`lumixora_intern_submissions_${currentId}`);
            if (saved) {
              setSubmissions(JSON.parse(saved));
            }
          } catch (_) {}
        }}"""

text = text.replace(old_eval_save, new_eval_save)

# 2. Add 6-Sprint Stepper in the locked certificate screen
old_card_bottom = """                <div className="text-[11px] text-gray-400 flex items-start gap-2 pt-1">
                  {hasCompletedRequiredTasks ? (
                    <div className="text-emerald-400 flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                      <span>Requirements completed (12/12)! Awaiting Founder Shaik Sowban's final authorization stamp.</span>
                    </div>
                  ) : (
                    <div className="text-amber-300/90 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>Select and submit deliverables for at least 12 tasks across your 6-week internship (2 tasks/week) to qualify for certification.</span>
                    </div>
                  )}
                </div>
              </div>"""

new_card_bottom = """                <div className="text-[11px] text-gray-400 flex items-start gap-2 pt-1">
                  {hasCompletedRequiredTasks ? (
                    <div className="text-emerald-400 flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                      <span>Requirements completed (12/12)! Awaiting Founder Shaik Sowban's final authorization stamp.</span>
                    </div>
                  ) : (
                    <div className="text-amber-300/90 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>Select and submit deliverables for at least 12 tasks across your 6-week internship (2 tasks/week) to qualify for certification.</span>
                    </div>
                  )}
                </div>

                {/* 6-Sprint Cohort Stepper */}
                <div className="pt-3 border-t border-white/10 space-y-2">
                  <span className="text-[10px] font-mono font-bold uppercase text-slate-400 block tracking-wider">
                    6-WEEK SPRINT MILESTONE PROGRESSION (2 APPROVED DELIVERABLES / WEEK)
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
                    {[
                      { week: 'W01', label: 'Week 01', minTasks: 2 },
                      { week: 'W02', label: 'Week 02', minTasks: 4 },
                      { week: 'W03', label: 'Week 03', minTasks: 6 },
                      { week: 'W04', label: 'Week 04', minTasks: 8 },
                      { week: 'W05', label: 'Week 05', minTasks: 10 },
                      { week: 'W06', label: 'Week 06', minTasks: 12 }
                    ].map((step, idx) => {
                      const isComplete = approvedTasksCount >= step.minTasks;
                      const isCurrent = approvedTasksCount >= (step.minTasks - 2) && approvedTasksCount < step.minTasks;
                      return (
                        <div
                          key={step.week}
                          className={`p-2 rounded-xl border text-[11px] font-mono transition-all ${
                            isComplete
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                              : isCurrent
                              ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                              : 'bg-white/[0.02] border-white/5 text-slate-500'
                          }`}
                        >
                          <span className="font-bold block text-xs">{step.week}</span>
                          <span className="text-[9px] block">
                            {isComplete ? 'PASSED ✓' : `${Math.min(approvedTasksCount, step.minTasks)}/${step.minTasks}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>"""

text = text.replace(old_card_bottom, new_card_bottom)

with open("src/pages/LumixoraInternPortal.jsx", "w", encoding="utf-8") as f:
    f.write(text)

print("LumixoraInternPortal updated with 6-sprint stepper and robust evaluator callback!")
