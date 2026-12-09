/**
 * Lumixora Resource Academy Store
 * Unified persistence across:
 *   1. Supabase (`academy_unit_notes`, `academy_note_versions`, `academy_error_reports`, `academy_student_state`)
 *   2. Existing Supabase `hub_materials` + `user_progress` fallback (if migration SQL hasn't been executed yet)
 *   3. IndexedDB (`lumixora_academy_offline_v1`) for fast offline access & zero duplicate AI token spend
 */

import { supabase } from '../config/supabase';
import { cloudSync } from './cloudSyncService';
import { isFounderEmail } from '../utils/authSecurity';

const IDB_NAME = 'lumixora_academy_offline_v1';
const IDB_VERSION = 1;
const STORE_NOTES = 'unit_notes';
const STORE_JOBS = 'ingest_jobs';

function openAcademyDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NOTES)) {
        db.createObjectStore(STORE_NOTES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_JOBS)) {
        db.createObjectStore(STORE_JOBS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

async function idbGet(storeName, key) {
  try {
    const db = await openAcademyDB();
    if (!db) return null;
    return await new Promise((resolve) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function idbPut(storeName, value) {
  try {
    const db = await openAcademyDB();
    if (!db) return false;
    return await new Promise((resolve) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(value);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export async function computeFileSha256(arrayBuffer) {
  if (typeof crypto === 'undefined' || !crypto.subtle) return '';
  const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function buildUnitNoteKey(subjectId, unitId) {
  return `${String(subjectId || 'sub').trim()}::${String(unitId || 'unit-1').trim()}`;
}

export async function loadAcademyUnitNote(subjectId, unitId, includeDrafts = false) {
  const noteKey = buildUnitNoteKey(subjectId, unitId);

  // 1. Check dedicated Supabase table first
  try {
    let query = supabase
      .from('academy_unit_notes')
      .select('*')
      .eq('id', noteKey)
      .limit(1);

    if (!includeDrafts) {
      query = query.eq('status', 'published');
    }

    const { data, error } = await query;
    if (!error && Array.isArray(data) && data.length > 0) {
      const row = data[0];
      await idbPut(STORE_NOTES, { id: noteKey, ...row, cachedAt: Date.now() });
      return row;
    }
  } catch {
    // Table may not exist yet — seamless fallback below
  }

  // 2. Fallback: Check existing `hub_materials` JSON resources
  try {
    const { data, error } = await supabase
      .from('hub_materials')
      .select('*')
      .eq('id', subjectId)
      .limit(1);

    if (!error && Array.isArray(data) && data.length > 0) {
      const mat = data[0];
      const match = (mat.resources || []).find(
        (r) => r?.kind === 'academy_unit_note' && r?.noteId === noteKey && (includeDrafts || r?.status === 'published')
      );
      if (match?.payload) {
        await idbPut(STORE_NOTES, { id: noteKey, ...match.payload, cachedAt: Date.now() });
        return match.payload;
      }
    }
  } catch {
    // Fallback to IndexedDB offline cache
  }

  // 3. Offline / fast local cache via IndexedDB
  const cached = await idbGet(STORE_NOTES, noteKey);
  if (cached && (includeDrafts || cached.status === 'published')) {
    return cached;
  }

  // 4. LocalStorage emergency cache for offline browsers without IDB
  try {
    const lsRaw = localStorage.getItem(`lx_academy_note_${noteKey}`);
    if (lsRaw) {
      const parsed = JSON.parse(lsRaw);
      if (includeDrafts || parsed?.status === 'published') return parsed;
    }
  } catch {
    // Ignore
  }

  return null;
}

export async function checkDuplicateImportHash(sourceHash) {
  if (!sourceHash) return null;
  try {
    const { data, error } = await supabase
      .from('academy_unit_notes')
      .select('id, subject_name, unit_title, version, status, updated_at')
      .eq('source_hash', sourceHash)
      .limit(1);
    if (!error && data && data.length > 0) return data[0];
  } catch {
    // Fallback local check
  }
  try {
    const raw = localStorage.getItem(`lx_hash_${sourceHash}`);
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore
  }
  return null;
}

export async function saveAcademyUnitNote(noteRecord, actorEmail = 'founder@lumixora.com', actorRole = 'founder', changeSummary = 'Updated unit notes') {
  const noteKey = buildUnitNoteKey(noteRecord.subject_id, noteRecord.unit_id);
  const nextVersion = (Number(noteRecord.version) || 0) + 1;
  const nowIso = new Date().toISOString();

  const fullRecord = {
    ...noteRecord,
    id: noteKey,
    version: nextVersion,
    updated_at: nowIso,
    created_by: noteRecord.created_by || actorEmail,
    published_at: noteRecord.status === 'published' ? (noteRecord.published_at || nowIso) : noteRecord.published_at || null,
  };

  // Always cache offline cleanly
  await idbPut(STORE_NOTES, { ...fullRecord, cachedAt: Date.now() });
  try {
    localStorage.setItem(`lx_academy_note_${noteKey}`, JSON.stringify(fullRecord));
    if (fullRecord.source_hash) {
      localStorage.setItem(`lx_hash_${fullRecord.source_hash}`, JSON.stringify({
        id: noteKey,
        subject_name: fullRecord.subject_name,
        unit_title: fullRecord.unit_title,
        version: nextVersion,
        status: fullRecord.status,
      }));
    }
  } catch {
    // Ignore quota limits (IndexedDB already stored full payload)
  }

  // Enforce Founder/Contributor persistence rules cleanly (official verified notes vs community/personal posts)
  const isFounder = actorRole === 'founder' || isFounderEmail(actorEmail);
  let savedToSql = false;
  if (isFounder) {
    try {
      const { error } = await supabase.from('academy_unit_notes').upsert(fullRecord, { onConflict: 'id' });
      if (!error) {
        savedToSql = true;
        await supabase.from('academy_note_versions').insert([{
          note_id: noteKey,
          version: nextVersion,
          import_mode: fullRecord.import_mode || 'smart_formatting',
          status: fullRecord.status || 'draft',
          smart_markdown: fullRecord.smart_markdown || '',
          ai_enhanced_markdown: fullRecord.ai_enhanced_markdown || '',
          extracted_images_json: fullRecord.extracted_images_json || [],
          formula_sheet_json: fullRecord.formula_sheet_json || [],
          exam_bank_json: fullRecord.exam_bank_json || {},
          change_summary: changeSummary,
          actor_email: actorEmail,
        }]);
      }
    } catch {
      savedToSql = false;
    }
  }

  // Persist into `hub_materials` for all authenticated note posters when SQL migration isn't active or for contributor uploads
  if (!savedToSql) {
    try {
      const { data: matSnap } = await supabase
        .from('hub_materials')
        .select('*')
        .eq('id', fullRecord.subject_id)
        .limit(1);

      const existingMat = matSnap?.[0] || { id: fullRecord.subject_id, playlists: {}, resources: [] };
      const filteredResources = (existingMat.resources || []).filter(
        (r) => !(r?.kind === 'academy_unit_note' && r?.noteId === noteKey)
      );
      filteredResources.push({
        id: `acad_${noteKey}`,
        kind: 'academy_unit_note',
        noteId: noteKey,
        label: `${fullRecord.unit_number}: ${fullRecord.unit_title} (${fullRecord.status})`,
        status: fullRecord.status,
        version: nextVersion,
        updatedAt: nowIso,
        payload: fullRecord,
      });
      await supabase.from('hub_materials').upsert({
        id: fullRecord.subject_id,
        playlists: existingMat.playlists || {},
        resources: filteredResources,
      });
    } catch {
      // Offline / local fallback already stored
    }
  }

  return { ok: true, savedToSql, record: fullRecord };
}

export async function loadNoteVersions(noteKey) {
  try {
    const { data, error } = await supabase
      .from('academy_note_versions')
      .select('*')
      .eq('note_id', noteKey)
      .order('version', { ascending: false })
      .limit(20);
    if (!error && Array.isArray(data)) return data;
  } catch {
    // Ignore
  }
  return [];
}

export async function submitAcademicErrorReport(report) {
  const payload = {
    subject_id: report.subjectId,
    subject_name: report.subjectName,
    unit_id: report.unitId,
    unit_title: report.unitTitle,
    quoted_excerpt: (report.quotedExcerpt || '').slice(0, 500),
    issue_category: report.issueCategory || 'factual_or_math',
    description: (report.description || '').slice(0, 1500),
    reporter_email: report.reporterEmail || 'anonymous@lumixora.in',
    reporter_name: report.reporterName || 'Scholar',
    status: 'pending',
  };

  try {
    const { error } = await supabase.from('academy_error_reports').insert([payload]);
    if (!error) return { ok: true };
  } catch {
    // Fallback to local queue + cloudSync
  }

  try {
    const list = JSON.parse(localStorage.getItem('lx_academy_error_reports') || '[]');
    list.unshift({ ...payload, id: `err_${Date.now()}`, created_at: new Date().toISOString() });
    localStorage.setItem('lx_academy_error_reports', JSON.stringify(list.slice(0, 100)));
  } catch {
    // Ignore
  }
  return { ok: true, localFallback: true };
}

export async function loadAcademicErrorReports() {
  try {
    const { data, error } = await supabase
      .from('academy_error_reports')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (!error && Array.isArray(data)) return data;
  } catch {
    // Fallback
  }
  try {
    return JSON.parse(localStorage.getItem('lx_academy_error_reports') || '[]');
  } catch {
    return [];
  }
}

export async function resolveAcademicErrorReport(reportId, status, resolutionNote, resolverEmail) {
  try {
    const { error } = await supabase
      .from('academy_error_reports')
      .update({
        status,
        resolution_note: resolutionNote,
        resolved_by: resolverEmail,
        updated_at: new Date().toISOString(),
      })
      .eq('id', reportId);
    if (!error) return { ok: true };
  } catch {
    // Local fallback
  }
  try {
    const list = JSON.parse(localStorage.getItem('lx_academy_error_reports') || '[]');
    const updated = list.map((item) =>
      item.id === reportId
        ? { ...item, status, resolution_note: resolutionNote, resolved_by: resolverEmail }
        : item
    );
    localStorage.setItem('lx_academy_error_reports', JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return { ok: true };
}

export async function loadStudentAcademyState(userEmail) {
  const email = (userEmail || '').toLowerCase().trim();
  const defaultState = {
    institution: '',
    scheme: '',
    branch: '',
    semester: '',
    last_subject_id: '',
    last_unit_id: '',
    last_scroll_ratio: 0,
    recent_subjects: [],
    bookmarks_json: [],
    highlights_json: {},
    completed_units_json: {},
    preferred_learning_mode: 'detailed',
  };

  if (email) {
    try {
      const { data, error } = await supabase
        .from('academy_student_state')
        .select('*')
        .eq('user_email', email)
        .limit(1);
      if (!error && data && data.length > 0) {
        return { ...defaultState, ...data[0] };
      }
    } catch {
      // Fallback to cloudSync / localStorage
    }
    const synced = cloudSync.get(email, 'academy_student_state');
    if (synced) return { ...defaultState, ...synced };
  }

  try {
    const raw = localStorage.getItem(`lx_academy_student_state_${email || 'guest'}`);
    if (raw) return { ...defaultState, ...JSON.parse(raw) };
  } catch {
    // Ignore
  }
  return defaultState;
}

export async function saveStudentAcademyState(userEmail, partialUpdates) {
  const email = (userEmail || '').toLowerCase().trim();
  const current = await loadStudentAcademyState(email);
  const merged = {
    ...current,
    ...partialUpdates,
    user_email: email || 'guest',
    updated_at: new Date().toISOString(),
  };

  try {
    localStorage.setItem(`lx_academy_student_state_${email || 'guest'}`, JSON.stringify(merged));
  } catch {
    // Ignore
  }

  if (email) {
    cloudSync.set(email, 'academy_student_state', merged);
    try {
      await supabase.from('academy_student_state').upsert(merged, { onConflict: 'user_email' });
    } catch {
      // cloudSync & localStorage still succeeded
    }
  }
  return merged;
}

export async function uploadAcademicFileToStorage(subjectId, file) {
  const cleanName = String(file.name || 'document.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `academy_sources/${subjectId}/${Date.now()}_${cleanName}`;
  const { error } = await supabase.storage
    .from('academic_resources')
    .upload(path, file, { cacheControl: '3600', upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from('academic_resources').getPublicUrl(path);
  return data?.publicUrl || '';
}
