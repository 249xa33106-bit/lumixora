# -*- coding: utf-8 -*-
with open("src/components/internPortal/NexusSubmissionStudio.jsx", "r", encoding="utf-8") as f:
    text = f.read()

# 1. Add normalizeUrl and draft restoration
old_state_block = """  const [selectedTaskId, setSelectedTaskId] = useState(initialTask?.id || '');
  const [formData, setFormData] = useState({
    title: initialTask?.title || '',
    driveUrl: '',
    githubUrl: '',
    pdfUrl: '',
    loomUrl: '',
    notes: '',
    hours: 15
  });

  const [aiAuditing, setAiAuditing] = useState(false);"""

new_state_block = """  const [selectedTaskId, setSelectedTaskId] = useState(initialTask?.id || '');
  const [formData, setFormData] = useState(() => {
    try {
      const draftKey = `lumixora_submission_draft_${session?.id || 'intern'}`;
      const saved = localStorage.getItem(draftKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            title: initialTask?.title || parsed.title || '',
            driveUrl: parsed.driveUrl || '',
            githubUrl: parsed.githubUrl || '',
            pdfUrl: parsed.pdfUrl || '',
            loomUrl: parsed.loomUrl || '',
            notes: parsed.notes || '',
            hours: parsed.hours || 15
          };
        }
      }
    } catch (_) {}
    return {
      title: initialTask?.title || '',
      driveUrl: '',
      githubUrl: '',
      pdfUrl: '',
      loomUrl: '',
      notes: '',
      hours: 15
    };
  });

  // URL Auto-normalizer
  const normalizeUrl = (val) => {
    if (!val) return '';
    let trimmed = val.trim();
    if (trimmed && !/^https?:\/\//i.test(trimmed)) {
      return `https://${trimmed}`;
    }
    return trimmed;
  };

  // Auto-save draft on any change
  const updateField = (field, val) => {
    setFormData(prev => {
      const next = { ...prev, [field]: val };
      try {
        const draftKey = `lumixora_submission_draft_${session?.id || 'intern'}`;
        localStorage.setItem(draftKey, JSON.stringify(next));
      } catch (_) {}
      return next;
    });
  };

  const [aiAuditing, setAiAuditing] = useState(false);"""

text = text.replace(old_state_block, new_state_block)

# 2. Update form inputs to use normalizeUrl and updateField
old_inputs = """              <div>
                <label className="text-slate-300 font-bold block mb-1.5 flex items-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Google Drive Archive / Folder URL</span>
                </label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/..."
                  value={formData.driveUrl}
                  onChange={e => setFormData({ ...formData, driveUrl: e.target.value })}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400 transition-all"
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1.5 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-purple-400" />
                  <span>GitHub Repository / PR URL</span>
                </label>
                <input
                  type="url"
                  placeholder="https://github.com/..."
                  value={formData.githubUrl}
                  onChange={e => setFormData({ ...formData, githubUrl: e.target.value })}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-purple-400 transition-all"
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1.5 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Public PDF / Document Report URL</span>
                </label>
                <input
                  type="url"
                  placeholder="https://... / report.pdf"
                  value={formData.pdfUrl}
                  onChange={e => setFormData({ ...formData, pdfUrl: e.target.value })}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-emerald-400 transition-all"
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1.5 flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-pink-400" />
                  <span>Loom / YouTube Demo Video URL</span>
                </label>
                <input
                  type="url"
                  placeholder="https://loom.com/share/..."
                  value={formData.loomUrl}
                  onChange={e => setFormData({ ...formData, loomUrl: e.target.value })}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-pink-400 transition-all"
                />
              </div>"""

new_inputs = """              <div>
                <label className="text-slate-300 font-bold block mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Google Drive Archive / Folder URL</span>
                  </span>
                  {formData.driveUrl && formData.driveUrl.includes('drive.google.com') && (
                    <span className="text-[10px] text-cyan-300 font-mono">✓ Drive Link Detected</span>
                  )}
                </label>
                <input
                  type="text"
                  placeholder="https://drive.google.com/..."
                  value={formData.driveUrl}
                  onChange={e => updateField('driveUrl', e.target.value)}
                  onBlur={e => updateField('driveUrl', normalizeUrl(e.target.value))}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-cyan-400 transition-all text-xs"
                />
                {formData.driveUrl && (
                  <p className="text-[10px] text-amber-300/80 mt-1">
                    Tip: Ensure access is set to <strong>"Anyone with the link can view"</strong> so Founder Shaik Sowban can grade.
                  </p>
                )}
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 text-purple-400" />
                    <span>GitHub Repository / PR URL</span>
                  </span>
                  {formData.githubUrl && formData.githubUrl.includes('github.com') && (
                    <span className="text-[10px] text-purple-300 font-mono">✓ GitHub Link Detected</span>
                  )}
                </label>
                <input
                  type="text"
                  placeholder="https://github.com/..."
                  value={formData.githubUrl}
                  onChange={e => updateField('githubUrl', e.target.value)}
                  onBlur={e => updateField('githubUrl', normalizeUrl(e.target.value))}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-purple-400 transition-all text-xs"
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1.5 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Public PDF / Document Report URL</span>
                </label>
                <input
                  type="text"
                  placeholder="https://... / report.pdf"
                  value={formData.pdfUrl}
                  onChange={e => updateField('pdfUrl', e.target.value)}
                  onBlur={e => updateField('pdfUrl', normalizeUrl(e.target.value))}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-emerald-400 transition-all text-xs"
                />
              </div>

              <div>
                <label className="text-slate-300 font-bold block mb-1.5 flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-pink-400" />
                  <span>Loom / YouTube Demo Video URL</span>
                </label>
                <input
                  type="text"
                  placeholder="https://loom.com/share/..."
                  value={formData.loomUrl}
                  onChange={e => updateField('loomUrl', e.target.value)}
                  onBlur={e => updateField('loomUrl', normalizeUrl(e.target.value))}
                  className="w-full bg-white/[0.05] border border-white/15 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-pink-400 transition-all text-xs"
                />
              </div>"""

text = text.replace(old_inputs, new_inputs)

# 3. Clear draft upon successful submit
old_submit_success = """    setSubmitSuccess(true);
    setTimeout(() => setSubmitSuccess(false), 4000);"""

new_submit_success = """    // Clear saved draft on successful submission
    try {
      const draftKey = `lumixora_submission_draft_${session?.id || 'intern'}`;
      localStorage.removeItem(draftKey);
    } catch (_) {}

    setSubmitSuccess(true);
    setTimeout(() => setSubmitSuccess(false), 4000);"""

text = text.replace(old_submit_success, new_submit_success)

# 4. Update notes textarea
old_textarea = """              <textarea
                rows={3}
                placeholder="Detail your approach, edge cases handled, deliverables generated, and key findings for reviewer evaluation..."
                value={formData.notes}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl p-3 text-white outline-none focus:border-cyan-400 transition-all resize-none"
              />"""

new_textarea = """              <textarea
                rows={3}
                placeholder="Detail your approach, edge cases handled, deliverables generated, and key findings for reviewer evaluation..."
                value={formData.notes}
                onChange={e => updateField('notes', e.target.value)}
                className="w-full bg-white/[0.05] border border-white/15 rounded-xl p-3 text-white outline-none focus:border-cyan-400 transition-all resize-none"
              />"""

text = text.replace(old_textarea, new_textarea)

with open("src/components/internPortal/NexusSubmissionStudio.jsx", "w", encoding="utf-8") as f:
    f.write(text)

print("NexusSubmissionStudio patched with draft persistence and URL normalizer!")
