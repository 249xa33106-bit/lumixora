import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, CheckCircle2, X } from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Year, branch & semester', subtitle: 'Tell us where you are in your engineering degree.' },
  { id: 2, title: 'Familiarity with computers', subtitle: 'No previous experience is required.' },
  { id: 3, title: 'Existing knowledge & skills', subtitle: "Let's start with what you know." },
  { id: 4, title: 'Career interests', subtitle: 'You can choose "I\'m not sure" — we will guide you.' },
  { id: 5, title: 'Daily learning time', subtitle: 'Set a realistic daily pace.' }
];

export default function OmiverseGuidedOnboarding({ isOpen, onClose, initialProfile, onComplete }) {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState({
    year: initialProfile?.year || 'Year 1',
    branch: initialProfile?.branch || 'CSE',
    familiarity: initialProfile?.familiarity || 'beginner',
    knowledge: initialProfile?.knowledge || 'complete_beginner',
    interest: initialProfile?.interest || 'not_sure',
    dailyMinutes: initialProfile?.dailyMinutes || '30'
  });

  if (!isOpen) return null;

  const current = STEPS[step - 1];

  const handleNext = () => {
    if (step < 5) {
      setStep(step + 1);
    } else {
      onComplete?.(profile);
      onClose?.();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-[#FAF8F5] text-[#142438] border border-[#142438]/15 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#142438]/10 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#28658F]">
              Step {step} of 5
            </div>
            <h3 className="text-lg font-bold">{current.title}</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-black/5 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-[#475569]">{current.subtitle}</p>

          {step === 1 && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Academic Year</label>
                <select
                  value={profile.year}
                  onChange={(e) => setProfile({ ...profile, year: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#142438]/15 bg-white text-sm"
                >
                  {['Year 1', 'Year 2', 'Year 3', 'Year 4'].map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Branch</label>
                <select
                  value={profile.branch}
                  onChange={(e) => setProfile({ ...profile, branch: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#142438]/15 bg-white text-sm"
                >
                  {['CSE', 'CSM', 'ECE', 'EEE', 'Civil', 'Mechanical'].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-2">
              {[
                { id: 'beginner', label: 'New to learning websites & coding tools', desc: 'Start with Startverse digital literacy & basics.' },
                { id: 'comfortable', label: 'Comfortable using websites & computers', desc: 'Jump into structured coding & academics.' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProfile({ ...profile, familiarity: opt.id })}
                  className={`w-full text-left p-3.5 rounded-xl border cursor-pointer ${
                    profile.familiarity === opt.id ? 'bg-[#142438] text-white border-[#142438]' : 'bg-white border-[#142438]/15'
                  }`}
                >
                  <div className="text-sm font-bold">{opt.label}</div>
                  <div className={`text-xs mt-0.5 ${profile.familiarity === opt.id ? 'text-white/80' : 'text-[#64748B]'}`}>{opt.desc}</div>
                </button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-2">
              {[
                { id: 'complete_beginner', label: "I'm a complete beginner", desc: "I don't know where to start." },
                { id: 'some_basics', label: 'I know some basics', desc: "I've explored a few subjects or skills." },
                { id: 'some_experience', label: 'I have some experience', desc: "I've learned skills or built projects." }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProfile({ ...profile, knowledge: opt.id })}
                  className={`w-full text-left p-3.5 rounded-xl border cursor-pointer ${
                    profile.knowledge === opt.id ? 'bg-[#142438] text-white border-[#142438]' : 'bg-white border-[#142438]/15'
                  }`}
                >
                  <div className="text-sm font-bold">{opt.label}</div>
                  <div className={`text-xs mt-0.5 ${profile.knowledge === opt.id ? 'text-white/80' : 'text-[#64748B]'}`}>{opt.desc}</div>
                </button>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { id: 'not_sure', label: "I'm not sure yet (Guide me)" },
                { id: 'software', label: 'Software Engineering' },
                { id: 'ai_ml', label: 'AI & Machine Learning' },
                { id: 'core', label: 'Core Engineering & Gate' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProfile({ ...profile, interest: opt.id })}
                  className={`p-3 rounded-xl border text-left text-xs font-bold cursor-pointer ${
                    profile.interest === opt.id ? 'bg-[#142438] text-white border-[#142438]' : 'bg-white border-[#142438]/15'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {step === 5 && (
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: '20', label: '20 min / day' },
                { id: '45', label: '45 min / day' },
                { id: '90', label: '90 min / day' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProfile({ ...profile, dailyMinutes: opt.id })}
                  className={`p-3 rounded-xl border text-center text-xs font-bold cursor-pointer ${
                    profile.dailyMinutes === opt.id ? 'bg-[#142438] text-white border-[#142438]' : 'bg-white border-[#142438]/15'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-white border-t border-[#142438]/10 flex items-center justify-between">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep(Math.max(1, step - 1))}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#142438] text-white text-xs font-bold cursor-pointer"
          >
            {step === 5 ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" /> Generate My Journey
              </>
            ) : (
              <>
                Continue <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
