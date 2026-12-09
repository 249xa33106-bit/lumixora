import { db } from '../config/firebase';
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';

export const TASKS_STORAGE_KEY = 'lumixora_cohort_allotted_tasks';
export const DIRECTIVES_STORAGE_KEY = 'lumixora_department_announcements';

/**
 * Strip undefined fields recursively so Firestore never rejects documents.
 */
function sanitizeForFirestore(obj) {
  if (Array.isArray(obj)) {
    return obj.map(item => (item === undefined ? null : sanitizeForFirestore(item)));
  }
  if (obj && typeof obj === 'object') {
    const clean = {};
    Object.keys(obj).forEach((key) => {
      const val = obj[key];
      if (val !== undefined) {
        clean[key] = sanitizeForFirestore(val);
      }
    });
    return clean;
  }
  return obj;
}

export function getCachedAllottedTasks() {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function cacheAllottedTasks(tasks) {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(Array.isArray(tasks) ? tasks : []));
    window.dispatchEvent(new Event('lumixora_tasks_updated'));
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Persist a founder-posted weekly task to Firestore `intern_allotted_tasks`.
 * Updates local cache immediately and returns `{ ok, error }`.
 */
export async function saveAllottedTaskToDb(task) {
  if (!task || !task.id) {
    return { ok: false, error: 'Missing task ID' };
  }
  const cleanTask = sanitizeForFirestore(task);

  const current = getCachedAllottedTasks();
  const idx = current.findIndex(t => t.id === cleanTask.id);
  const nextLocal = idx >= 0
    ? current.map((t, i) => (i === idx ? cleanTask : t))
    : [cleanTask, ...current];
  cacheAllottedTasks(nextLocal);

  try {
    await setDoc(doc(db, 'intern_allotted_tasks', cleanTask.id), cleanTask, { merge: true });
    return { ok: true };
  } catch (err) {
    console.error('[internTasksService] Failed to save task to Firestore:', err);
    return { ok: false, error: err?.message || 'Firestore write failed' };
  }
}

/**
 * Delete a posted weekly task from Firestore `intern_allotted_tasks` and local cache.
 */
export async function deleteAllottedTaskFromDb(taskId) {
  if (!taskId) return { ok: false, error: 'Missing task ID' };

  const current = getCachedAllottedTasks();
  cacheAllottedTasks(current.filter(t => t.id !== taskId));

  try {
    await deleteDoc(doc(db, 'intern_allotted_tasks', taskId));
    return { ok: true };
  } catch (err) {
    console.error('[internTasksService] Failed to delete task from Firestore:', err);
    return { ok: false, error: err?.message || 'Firestore delete failed' };
  }
}

/**
 * Subscribe in real time to Firestore `intern_allotted_tasks`.
 * Trusts live server snapshots so creations, edits, and deletions stay in sync across all devices.
 */
export function subscribeToAllottedTasks(onUpdate, onError) {
  try {
    return onSnapshot(
      collection(db, 'intern_allotted_tasks'),
      (snap) => {
        const cloudTasks = [];
        snap.forEach((d) => {
          const data = d.data();
          if (data && (data.title || data.id)) {
            cloudTasks.push({ id: d.id, ...data });
          }
        });
        cloudTasks.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

        // Always sync server snapshots (including empty when all deleted);
        // for cache-only snapshots avoid wiping unsent local tasks if offline.
        if (!snap.metadata.fromCache || cloudTasks.length > 0) {
          cacheAllottedTasks(cloudTasks);
          if (typeof onUpdate === 'function') onUpdate(cloudTasks);
        } else {
          const local = getCachedAllottedTasks();
          if (typeof onUpdate === 'function') onUpdate(local);
        }
      },
      (err) => {
        console.warn('[internTasksService] Allotted tasks snapshot error:', err);
        if (typeof onError === 'function') onError(err);
      }
    );
  } catch (err) {
    console.warn('[internTasksService] Snapshot subscription setup failed:', err);
    return () => {};
  }
}

/**
 * Persist an intern submission (or founder grade/review update) to Firestore `intern_submissions`.
 */
export async function saveInternSubmissionToDb(submission) {
  if (!submission || !submission.id) {
    return { ok: false, error: 'Missing submission ID' };
  }
  const cleanSub = sanitizeForFirestore(submission);

  try {
    await setDoc(doc(db, 'intern_submissions', cleanSub.id), cleanSub, { merge: true });
    return { ok: true };
  } catch (err) {
    console.error('[internTasksService] Failed to save submission to Firestore:', err);
    return { ok: false, error: err?.message || 'Firestore write failed' };
  }
}

/**
 * Subscribe in real time to Firestore `intern_submissions`.
 * Founders see all submissions; interns see submissions matching their internId/email.
 */
export function subscribeToInternSubmissions({ internId, internEmail, isFounder }, onUpdate, onError) {
  try {
    return onSnapshot(
      collection(db, 'intern_submissions'),
      (snap) => {
        const list = [];
        snap.forEach((d) => {
          const data = d.data();
          if (data) {
            list.push({ id: d.id, ...data });
          }
        });
        const filtered = isFounder
          ? list
          : list.filter(s => {
              const idMatch = internId && (s.internId === internId || s.studentId === internId);
              const emailMatch = internEmail && s.internEmail && s.internEmail.toLowerCase() === internEmail.toLowerCase();
              return Boolean(idMatch || emailMatch);
            });
        filtered.sort((a, b) => (b.submittedAt || b.serverTimestamp || '').localeCompare(a.submittedAt || a.serverTimestamp || ''));
        if (!snap.metadata.fromCache || filtered.length > 0) {
          if (typeof onUpdate === 'function') onUpdate(filtered);
        }
      },
      (err) => {
        console.warn('[internTasksService] Submissions snapshot error:', err);
        if (typeof onError === 'function') onError(err);
      }
    );
  } catch (err) {
    console.warn('[internTasksService] Submissions snapshot setup failed:', err);
    return () => {};
  }
}

/**
 * Persist and subscribe to Department Directives (`intern_department_directives`).
 */
export async function saveDepartmentDirectiveToDb(directive) {
  if (!directive || !directive.id) return { ok: false };
  const clean = sanitizeForFirestore(directive);
  try {
    await setDoc(doc(db, 'intern_department_directives', clean.id), clean, { merge: true });
    return { ok: true };
  } catch (err) {
    console.error('[internTasksService] Failed to save directive to Firestore:', err);
    return { ok: false, error: err?.message };
  }
}

export async function deleteDepartmentDirectiveFromDb(dirId) {
  if (!dirId) return { ok: false };
  try {
    await deleteDoc(doc(db, 'intern_department_directives', dirId));
    return { ok: true };
  } catch (err) {
    console.error('[internTasksService] Failed to delete directive from Firestore:', err);
    return { ok: false, error: err?.message };
  }
}

export function subscribeToDepartmentDirectives(onUpdate) {
  try {
    return onSnapshot(
      collection(db, 'intern_department_directives'),
      (snap) => {
        const list = [];
        snap.forEach((d) => {
          const data = d.data();
          if (data) list.push({ id: d.id, ...data });
        });
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        if (!snap.metadata.fromCache || list.length > 0) {
          try {
            localStorage.setItem(DIRECTIVES_STORAGE_KEY, JSON.stringify(list));
          } catch {}
          if (typeof onUpdate === 'function') onUpdate(list);
        }
      },
      () => {}
    );
  } catch {
    return () => {};
  }
}

export const SPRINT_TIMELINE_STORAGE_KEY = 'lumixora_sprint_timeline_config';

export const DEFAULT_SPRINT_TIMELINE = {
  weekLabel: 'Week 01',
  sprintTitle: 'Week 01 Sprint',
  dateRange: 'Dec 1 – Dec 7',
  fullDateLabel: 'Dec 1 – Dec 7, 2026',
  sprintBadge: 'Sprint 1/6',
  stages: [
    {
      id: 'allocation',
      title: 'Task Allocation',
      date: 'Dec 1',
      status: 'completed',
      detail: 'Sprint tasks allotted across all 4 departments'
    },
    {
      id: 'in_progress',
      title: 'In Progress',
      date: 'Dec 1 – Dec 6',
      status: 'active',
      detail: 'Complete 2 out of 3 assigned deliverables'
    },
    {
      id: 'submission',
      title: 'Submission',
      date: 'Dec 6',
      status: 'auto',
      detail: 'Deliverable links submitted to review vault'
    },
    {
      id: 'evaluation',
      title: 'Evaluation',
      date: 'Dec 7',
      status: 'auto',
      detail: 'Founder Shaik Sowban rubric assessment & score'
    }
  ]
};

export function getCachedSprintTimeline() {
  try {
    const raw = localStorage.getItem(SPRINT_TIMELINE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.stages)) return parsed;
    }
  } catch {}
  return DEFAULT_SPRINT_TIMELINE;
}

export async function saveSprintTimelineToDb(config) {
  const clean = sanitizeForFirestore({
    ...DEFAULT_SPRINT_TIMELINE,
    ...config,
    updatedAt: new Date().toISOString()
  });
  try {
    localStorage.setItem(SPRINT_TIMELINE_STORAGE_KEY, JSON.stringify(clean));
  } catch {}
  try {
    await setDoc(doc(db, 'intern_portal_config', 'sprint_timeline'), clean, { merge: true });
    return { ok: true };
  } catch (err) {
    console.error('[internTasksService] Failed to save sprint timeline:', err);
    return { ok: false, error: err?.message || 'Firestore write failed' };
  }
}

export function subscribeToSprintTimeline(onUpdate) {
  try {
    return onSnapshot(
      doc(db, 'intern_portal_config', 'sprint_timeline'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data && Array.isArray(data.stages)) {
            const merged = { ...DEFAULT_SPRINT_TIMELINE, ...data };
            try {
              localStorage.setItem(SPRINT_TIMELINE_STORAGE_KEY, JSON.stringify(merged));
            } catch {}
            if (typeof onUpdate === 'function') onUpdate(merged);
          }
        }
      },
      () => {}
    );
  } catch {
    return () => {};
  }
}

export const ROSTER_OVERRIDES_STORAGE_KEY = 'lumixora_intern_roster_overrides_v1';

export function getCachedRosterOverrides() {
  try {
    const raw = localStorage.getItem(ROSTER_OVERRIDES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return {};
}

export function applyRosterOverrides(baseList = [], overridesMap = {}) {
  const overrides = overridesMap && typeof overridesMap === 'object' ? overridesMap : {};
  const result = [];
  const seenIds = new Set();

  (Array.isArray(baseList) ? baseList : []).forEach((item) => {
    if (!item || !item.id) return;
    seenIds.add(item.id);
    const ov = overrides[item.id];
    if (ov?.deleted) return;
    result.push(ov ? { ...item, ...ov } : item);
  });

  // Include newly added custom interns stored in overrides
  Object.keys(overrides).forEach((key) => {
    const ov = overrides[key];
    if (ov && !ov.deleted && !seenIds.has(key) && ov.name) {
      result.unshift({ id: key, refId: ov.refId || key, ...ov });
    }
  });

  return result;
}

export async function saveInternProfileToDb(internObj) {
  if (!internObj || !internObj.id) {
    return { ok: false, error: 'Missing Intern ID' };
  }
  const clean = sanitizeForFirestore({
    ...internObj,
    refId: internObj.refId || internObj.id,
    deleted: false,
    updatedAt: new Date().toISOString()
  });

  const current = getCachedRosterOverrides();
  const next = { ...current, [clean.id]: clean };
  try {
    localStorage.setItem(ROSTER_OVERRIDES_STORAGE_KEY, JSON.stringify(next));
  } catch {}

  try {
    await setDoc(doc(db, 'intern_roster', clean.id), clean, { merge: true });
    return { ok: true };
  } catch (err) {
    console.error('[internTasksService] Failed to save intern profile:', err);
    return { ok: false, error: err?.message || 'Firestore write failed' };
  }
}

export async function deleteInternFromDb(internId) {
  if (!internId) return { ok: false, error: 'Missing Intern ID' };
  const tombstone = {
    id: internId,
    deleted: true,
    deletedAt: new Date().toISOString()
  };

  const current = getCachedRosterOverrides();
  const next = { ...current, [internId]: tombstone };
  try {
    localStorage.setItem(ROSTER_OVERRIDES_STORAGE_KEY, JSON.stringify(next));
  } catch {}

  try {
    await setDoc(doc(db, 'intern_roster', internId), tombstone, { merge: true });
    return { ok: true };
  } catch (err) {
    console.error('[internTasksService] Failed to delete intern:', err);
    return { ok: false, error: err?.message || 'Firestore delete failed' };
  }
}

export function subscribeToRosterOverrides(onUpdate) {
  try {
    return onSnapshot(
      collection(db, 'intern_roster'),
      (snap) => {
        const map = {};
        snap.forEach((d) => {
          const data = d.data();
          if (data) map[d.id] = { id: d.id, ...data };
        });
        if (!snap.metadata.fromCache || Object.keys(map).length > 0) {
          try {
            localStorage.setItem(ROSTER_OVERRIDES_STORAGE_KEY, JSON.stringify(map));
          } catch {}
          if (typeof onUpdate === 'function') onUpdate(map);
        }
      },
      () => {}
    );
  } catch {
    return () => {};
  }
}

export async function fetchRosterOverridesOnce() {
  try {
    const snap = await getDocs(collection(db, 'intern_roster'));
    const map = {};
    snap.forEach((d) => {
      const data = d.data();
      if (data) map[d.id] = { id: d.id, ...data };
    });
    try {
      localStorage.setItem(ROSTER_OVERRIDES_STORAGE_KEY, JSON.stringify(map));
    } catch {}
    return map;
  } catch {
    return getCachedRosterOverrides();
  }
}


