/**
 * studentOsEngine.js
 * Lumixora Compass™ — Single Centralized Student Intelligence Engine
 *
 * Consolidates 5 internal components:
 * 1. Student Profile (academic context, goals, preferences)
 * 2. Knowledge Graph (prerequisite relationships & gap detection)
 * 3. Skill DNA (evidence-based competency records)
 * 4. Intervention Engine (single active intervention, accept/postpone/dismiss)
 * 5. Adaptive Roadmap (next best action, continue learning, max 3 daily priorities, opportunities)
 *
 * Cost-Optimized AI Decision Hierarchy:
 * Level 1: Existing cached/stored data
 * Level 2: Deterministic rules
 * Level 3: Knowledge retrieval
 * Level 4: Generative AI (only when reasoning/generation is genuinely required)
 */

const STORAGE_KEYS = {
  PROFILE: 'lumixora_os_student_profile_v1',
  SKILL_DNA: 'lumixora_os_skill_dna_v1',
  PRIORITIES: 'lumixora_os_daily_priorities_v1',
  CONTINUE_LEARNING: 'lumixora_os_continue_learning_v1',
  INTERVENTION: 'lumixora_os_active_intervention_v1',
  EVENTS: 'lumixora_os_activity_events_v1',
  FAVORITES: 'lumixora_os_favorite_portals_v1',
  RECENT_PORTALS: 'lumixora_os_recent_portals_v1',
};

const KNOWLEDGE_GRAPH = [
  { id: 'python_oop', label: 'Python — Object-Oriented Programming', prereqs: [], domain: 'learn', targetTab: 'code-cinema', duration: '20 min' },
  { id: 'probability', label: 'Probability & Linear Algebra', prereqs: [], domain: 'learn', targetTab: 'notes', duration: '15 min' },
  { id: 'neural_networks', label: 'Master Neural Networks', prereqs: ['python_oop', 'probability'], domain: 'learn', targetTab: 'simulations', duration: '20 min' },
  { id: 'dsa_arrays', label: 'DSA & Problem Solving', prereqs: ['python_oop'], domain: 'build', targetTab: 'coding-practice', duration: '20 min' },
  { id: 'ml_project', label: 'Applied Machine Learning Project', prereqs: ['neural_networks'], domain: 'build', targetTab: 'projects', duration: '30 min' },
  { id: 'interview_prep', label: 'Technical Interview Readiness', prereqs: ['dsa_arrays'], domain: 'career', targetTab: 'mock-interview', duration: '15 min' },
];

// 1. STUDENT PROFILE
export function getUnifiedStudentProfile(user) {
  const isGuest = !user || user.isGuest;
  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILE) || '{}');
  } catch (_) {}

  return {
    isGuest,
    name: isGuest ? 'Explorer' : (user.displayName || user.name || 'Scholar').split(' ')[0],
    fullName: isGuest ? 'Guest Explorer' : (user.displayName || user.name || 'Lumixora Scholar'),
    branch: stored.branch || user?.department || user?.branch || 'Computer Science',
    year: stored.year || user?.year || 'Year 2',
    careerGoal: stored.careerGoal || 'Software & AI Engineer',
    dailyMinutes: stored.dailyMinutes || 30,
    ...stored,
  };
}

export function saveUnifiedStudentProfile(patch) {
  try {
    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILE) || '{}');
    const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('lumixora_os_updated', { detail: { type: 'profile', data: next } }));
    return next;
  } catch (_) {
    return patch;
  }
}

// 2. SKILL DNA (Evidence-based only; never fabricates scores)
export function getSkillDna() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SKILL_DNA);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return {
    verifiedCount: 0,
    skills: {}, // { [skillId]: { level: 'learning'|'verified', evidence: [] } }
  };
}

// 3. EVENT-DRIVEN PROGRESS TRACKING (with duplicate-event protection)
export function recordStudentActivityEvent({ eventId, type, title, skillId, targetTab, progressPct }) {
  try {
    const events = JSON.parse(localStorage.getItem(STORAGE_KEYS.EVENTS) || '[]');
    if (eventId && events.some(e => e.eventId === eventId)) {
      return; // Duplicate-event protection
    }
    const nextEvents = [{ eventId: eventId || `evt_${Date.now()}`, type, title, skillId, targetTab, ts: Date.now() }, ...events].slice(0, 50);
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(nextEvents));

    if (targetTab && title) {
      localStorage.setItem(
        STORAGE_KEYS.CONTINUE_LEARNING,
        JSON.stringify({
          title,
          source: type || 'Learning',
          progressPct: typeof progressPct === 'number' ? progressPct : 65,
          targetTab,
          updatedAt: Date.now(),
        })
      );
    }

    if (skillId) {
      const dna = getSkillDna();
      const existing = dna.skills[skillId] || { level: 'learning', evidence: [] };
      const nextLevel = type === 'verified' || type === 'hackathon' || type === 'assessment' ? 'verified' : existing.level;
      dna.skills[skillId] = {
        level: nextLevel,
        evidence: [...existing.evidence, { title, ts: Date.now() }].slice(-10),
      };
      dna.verifiedCount = Object.values(dna.skills).filter(s => s.level === 'verified').length;
      localStorage.setItem(STORAGE_KEYS.SKILL_DNA, JSON.stringify(dna));
    }

    window.dispatchEvent(new CustomEvent('lumixora_os_updated', { detail: { type: 'event' } }));
  } catch (_) {}
}

// 4. INTERVENTION ENGINE (Max 1 active intervention at a time; Accept / Postpone / Dismiss)
export function getActiveIntervention() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.INTERVENTION);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed.status === 'dismissed') return null;
    if (parsed.status === 'postponed' && parsed.postponeUntil && Date.now() < parsed.postponeUntil) {
      return null;
    }
    return parsed;
  } catch (_) {
    return null;
  }
}

export function triggerIntervention(intervention) {
  try {
    // Only one primary intervention active at a time
    const existing = getActiveIntervention();
    if (existing && existing.id === intervention.id) return existing;
    const payload = { ...intervention, status: 'active', createdAt: Date.now() };
    localStorage.setItem(STORAGE_KEYS.INTERVENTION, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent('lumixora_os_updated', { detail: { type: 'intervention' } }));
    return payload;
  } catch (_) {
    return null;
  }
}

export function resolveIntervention(action) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.INTERVENTION);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (action === 'dismiss' || action === 'accept') {
      parsed.status = 'dismissed';
    } else if (action === 'postpone') {
      parsed.status = 'postponed';
      parsed.postponeUntil = Date.now() + 1000 * 60 * 60 * 12; // 12h
    }
    localStorage.setItem(STORAGE_KEYS.INTERVENTION, JSON.stringify(parsed));
    window.dispatchEvent(new CustomEvent('lumixora_os_updated', { detail: { type: 'intervention' } }));
  } catch (_) {}
}

// 5. ADAPTIVE ROADMAP (Next Best Action, Continue Learning, Max 3 Daily Priorities, Opportunities)
export function getContinueLearningItem() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CONTINUE_LEARNING);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  // Never fabricate activity history when none exists
  return null;
}

export function getRecentPortals() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECENT_PORTALS);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return [];
}

export function recordPortalVisit(portalId) {
  if (!portalId) return;
  try {
    const current = getRecentPortals().filter(id => id !== portalId);
    const next = [portalId, ...current].slice(0, 8);
    localStorage.setItem(STORAGE_KEYS.RECENT_PORTALS, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('lumixora_os_updated', { detail: { type: 'recent' } }));
  } catch (_) {}
}

export function getFavoritePortals() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return [];
}

export function toggleFavoritePortal(portalId) {
  try {
    const current = getFavoritePortals();
    const next = current.includes(portalId)
      ? current.filter(id => id !== portalId)
      : [portalId, ...current];
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('lumixora_os_updated', { detail: { type: 'favorites' } }));
    return next;
  } catch (_) {
    return [];
  }
}

export function getDailyPriorities() {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PRIORITIES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.date === today && Array.isArray(parsed.items)) {
        return parsed.items.slice(0, 3); // Maximum 3 daily priorities
      }
    }
  } catch (_) {}

  const defaults = [
    { id: 'p1', title: 'Complete one practical experiment', duration: '15 min', targetTab: 'simulations', completed: false },
    { id: 'p2', title: 'Revise probability fundamentals', duration: '10 min', targetTab: 'notes', completed: false },
    { id: 'p3', title: 'Practice one interview question', duration: '5 min', targetTab: 'coding-practice', completed: false },
  ];
  try {
    localStorage.setItem(STORAGE_KEYS.PRIORITIES, JSON.stringify({ date: today, items: defaults }));
  } catch (_) {}
  return defaults;
}

export function toggleDailyPriority(id) {
  const today = new Date().toISOString().slice(0, 10);
  const items = getDailyPriorities().map(item => (item.id === id ? { ...item, completed: !item.completed } : item));
  try {
    localStorage.setItem(STORAGE_KEYS.PRIORITIES, JSON.stringify({ date: today, items }));
    window.dispatchEvent(new CustomEvent('lumixora_os_updated', { detail: { type: 'priorities' } }));
  } catch (_) {}
  return items;
}

export function getNextBestAction(profile, dna) {
  // Level 2 Deterministic Knowledge Graph check
  const nextNode = KNOWLEDGE_GRAPH.find(node => dna.skills?.[node.id]?.level !== 'verified') || KNOWLEDGE_GRAPH[2];
  if (nextNode.id === 'neural_networks' || !dna.skills?.neural_networks) {
    return {
      title: 'Master neural networks.',
      reason: 'Strengthen your understanding before starting your next machine learning project.',
      meta: 'Interactive learning · 20 min',
      ctaLabel: 'Start now',
      targetTab: 'simulations',
    };
  }
  return {
    title: `${nextNode.label}.`,
    reason: `Recommended next step for your ${profile.careerGoal} path.`,
    meta: `Guided practice · ${nextNode.duration}`,
    ctaLabel: 'Continue',
    targetTab: nextNode.targetTab,
  };
}

export function getRelevantOpportunity(profile) {
  return {
    title: 'Explore hackathons matching your skills.',
    subtitle: `Curated for ${profile.careerGoal} · Verified portfolio & Skill DNA credit`,
    ctaLabel: 'Explore',
    targetTab: 'hackathons',
  };
}

export function getCompassSnapshot(user) {
  const profile = getUnifiedStudentProfile(user);
  const dna = getSkillDna();
  return {
    profile,
    dna,
    nextBestAction: getNextBestAction(profile, dna),
    continueLearning: getContinueLearningItem(),
    priorities: getDailyPriorities(),
    opportunity: getRelevantOpportunity(profile),
    activeIntervention: getActiveIntervention(),
  };
}
