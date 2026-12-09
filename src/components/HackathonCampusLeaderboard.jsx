import React, { useState, useMemo, useEffect } from 'react';
import { Trophy, Award, Zap, Plus, Building2, CheckCircle2 } from 'lucide-react';
import { db } from '../config/firebase';
import { collection, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';

const SEED_LEADERBOARD = [
  { id: 'lb1', team: 'Team QuantumPulse', college: 'GPREC', badge: 'Winner', hackathon: 'Smart India Hackathon', points: 980, members: 4 },
  { id: 'lb2', team: 'ByteForge AI', college: 'GPREC', badge: 'Finalist', hackathon: 'Google Solution Challenge', points: 860, members: 4 },
  { id: 'lb3', team: 'Apex Architects', college: 'JNTU', badge: 'Winner', hackathon: 'Flipkart GRiD 6.0', points: 940, members: 3 },
  { id: 'lb4', team: 'NeuralNexus', college: 'IIIT / NIT', badge: 'Top Builder', hackathon: 'ETHIndia / Web3 Sprint', points: 790, members: 3 },
  { id: 'lb5', team: 'CodeVanguard', college: 'GPREC', badge: 'Finalist', hackathon: 'Microsoft Imagine Cup', points: 815, members: 4 },
];

export default function HackathonCampusLeaderboard({ userCollege = 'GPREC', userName = 'Scholar' }) {
  const [collegeFilter, setCollegeFilter] = useState('All Campuses');
  const [entries, setEntries] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('lumixora_campus_leaderboard') || 'null');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {}
    return SEED_LEADERBOARD;
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({
    team: `${userName}'s Squad`,
    college: userCollege,
    badge: 'Finalist',
    hackathon: 'Smart India Hackathon',
  });

  const [cloudEntries, setCloudEntries] = useState([]);

  useEffect(() => {
    try {
      const unsub = onSnapshot(collection(db, 'hackathon_leaderboard'), (snap) => {
        const list = [];
        snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
        setCloudEntries(list);
      }, () => {});
      return () => unsub();
    } catch {
      return undefined;
    }
  }, []);

  const filtered = useMemo(() => {
    const merged = [...cloudEntries, ...entries];
    const seen = new Set();
    return merged
      .filter((item) => {
        const key = `${item.team}_${item.hackathon}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return collegeFilter === 'All Campuses' || item.college.toLowerCase().includes(collegeFilter.toLowerCase());
      })
      .sort((a, b) => b.points - a.points);
  }, [cloudEntries, entries, collegeFilter]);

  const handleLogAchievement = async (e) => {
    e.preventDefault();
    if (!form.team.trim() || !form.hackathon.trim()) return;
    const pts = form.badge === 'Winner' ? 950 : form.badge === 'Finalist' ? 820 : 740;
    const payload = {
      team: form.team.trim(),
      college: form.college.trim() || 'GPREC',
      badge: form.badge,
      hackathon: form.hackathon.trim(),
      points: pts,
      members: 4,
    };
    const next = [{ id: `lb_${Date.now()}`, ...payload }, ...entries];
    setEntries(next);
    try {
      localStorage.setItem('lumixora_campus_leaderboard', JSON.stringify(next));
    } catch {}
    try {
      await addDoc(collection(db, 'hackathon_leaderboard'), { ...payload, createdAt: serverTimestamp() });
    } catch {}
    setShowAddForm(false);
  };

  return (
    <div className="space-y-5">
      {/* Header & Campus Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0E131F] border border-white/10 p-5 rounded-3xl">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">
            Recruiter & TPO Verified Rankings
          </span>
          <h2 className="text-xl font-black text-white mt-0.5 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <span>Campus Hackathon Leaderboard & Badges</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All Campuses', 'GPREC', 'JNTU', 'IIIT / NIT'].map((c) => (
            <button
              key={c}
              onClick={() => setCollegeFilter(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                collegeFilter === c
                  ? 'bg-white text-black border-white'
                  : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
              }`}
            >
              {c}
            </button>
          ))}

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-extrabold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Result</span>
          </button>
        </div>
      </div>

      {/* Add Achievement Form */}
      {showAddForm && (
        <form onSubmit={handleLogAchievement} className="p-5 rounded-3xl bg-[#0E131F] border border-amber-500/30 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="text-[11px] font-mono text-zinc-400 block mb-1">Squad / Builder Name</label>
            <input
              type="text"
              value={form.team}
              onChange={(e) => setForm((p) => ({ ...p, team: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-[11px] font-mono text-zinc-400 block mb-1">Campus</label>
            <input
              type="text"
              value={form.college}
              onChange={(e) => setForm((p) => ({ ...p, college: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
            />
          </div>
          <div>
            <label className="text-[11px] font-mono text-zinc-400 block mb-1">Hackathon & Badge</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.hackathon}
                onChange={(e) => setForm((p) => ({ ...p, hackathon: e.target.value }))}
                className="flex-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white"
              />
              <select
                value={form.badge}
                onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))}
                className="px-2 py-2 rounded-xl bg-black/70 border border-white/15 text-xs text-white"
              >
                <option value="Winner">Winner</option>
                <option value="Finalist">Finalist</option>
                <option value="Top Builder">Top Builder</option>
              </select>
            </div>
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs cursor-pointer">
            Publish to Leaderboard
          </button>
        </form>
      )}

      {/* Leaderboard Table */}
      <div className="rounded-3xl bg-[#0E131F] border border-white/10 overflow-hidden">
        <div className="divide-y divide-white/5">
          {filtered.map((item, idx) => (
            <div key={item.id} className="p-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors">
              <div className="flex items-center gap-4">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm ${
                  idx === 0 ? 'bg-amber-500 text-black' : idx === 1 ? 'bg-zinc-300 text-black' : idx === 2 ? 'bg-amber-700 text-white' : 'bg-white/5 text-zinc-400'
                }`}>
                  #{idx + 1}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{item.team}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${
                      item.badge === 'Winner'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : item.badge === 'Finalist'
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                          : 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                    }`}>
                      {item.badge === 'Winner' ? <Trophy className="w-3 h-3" /> : item.badge === 'Finalist' ? <Award className="w-3 h-3" /> : <Zap className="w-3 h-3" />}
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-2">
                    <span className="flex items-center gap-1"><Building2 className="w-3 h-3" /> {item.college}</span>
                    <span>•</span>
                    <span>{item.hackathon}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-black text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {item.points} pts
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
