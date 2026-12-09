-- ==============================================================================
-- LUMIXORA RESOURCE ACADEMY & NOTES — POSTGRESQL SCHEMA & RLS MIGRATION
-- Supports Google Drive Smart Import, PyMuPDF Extraction, Multi-Mode AI Notes,
-- Versioned Publishing, Error Reports, and Cross-Device Student Reading State.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- Helper function: Backend Founder Authorization Check
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_academy_founder()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    lower(COALESCE(auth.jwt() ->> 'email', '')) = 'founder@lumixora.com'
    OR (auth.jwt() -> 'user_metadata' ->> 'role') = 'founder'
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE lower(u.email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
        AND u.role IN ('founder', 'admin', 'faculty_editor')
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ------------------------------------------------------------------------------
-- 1. academy_unit_notes: Verified & Versioned Unit Notes Source of Truth
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.academy_unit_notes (
  id TEXT PRIMARY KEY, -- e.g. "{subject_id}::{unit_id}"
  institution TEXT NOT NULL DEFAULT 'GPREC',
  scheme TEXT NOT NULL DEFAULT 'Scheme-2026',
  branch TEXT NOT NULL,
  semester TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  subject_code TEXT NOT NULL,
  subject_name TEXT NOT NULL,
  unit_id TEXT NOT NULL,
  unit_number TEXT NOT NULL,
  unit_title TEXT NOT NULL,
  official_syllabus TEXT NOT NULL DEFAULT '',
  syllabus_topics JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Source & Import Metadata
  source_type TEXT NOT NULL DEFAULT 'curated', -- 'curated' | 'google_drive' | 'local_upload' | 'ai_generated'
  drive_file_id TEXT,
  drive_url TEXT,
  drive_modified_time TEXT,
  source_hash TEXT, -- SHA-256 hash for deduplication & change detection
  import_mode TEXT NOT NULL DEFAULT 'smart_formatting', -- 'preserve_original' | 'smart_formatting' | 'ai_enhanced'
  original_document_url TEXT,
  original_mime_type TEXT,
  page_count INTEGER NOT NULL DEFAULT 0,

  -- Content Layers (Never overwrite verified original when switching student AI modes)
  smart_markdown TEXT NOT NULL DEFAULT '',
  ai_enhanced_markdown TEXT NOT NULL DEFAULT '',
  mode_variants_json JSONB NOT NULL DEFAULT '{}'::jsonb, -- { detailed, exam, revision, beginner, indepth }
  original_pages_json JSONB NOT NULL DEFAULT '[]'::jsonb, -- Per-page extracted text, tables, image refs, confidence
  extracted_images_json JSONB NOT NULL DEFAULT '[]'::jsonb, -- Preserved figures with captions, dims, page numbers
  formula_sheet_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  exam_bank_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  references_json JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Verification & Publishing Lifecycle
  extraction_warnings_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  academic_flags_json JSONB NOT NULL DEFAULT '[]'::jsonb, -- Suspected errors flagged for founder review
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'verified', 'published', 'unpublished')),
  version INTEGER NOT NULL DEFAULT 1,
  created_by TEXT NOT NULL DEFAULT 'system',
  verified_by TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_academy_notes_lookup
  ON public.academy_unit_notes (subject_id, unit_id, status);
CREATE INDEX IF NOT EXISTS idx_academy_notes_hash
  ON public.academy_unit_notes (source_hash) WHERE source_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_academy_notes_drive
  ON public.academy_unit_notes (drive_file_id) WHERE drive_file_id IS NOT NULL;

-- ------------------------------------------------------------------------------
-- 2. academy_note_versions: Immutable Snapshot History & Rollback
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.academy_note_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  note_id TEXT NOT NULL REFERENCES public.academy_unit_notes(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  import_mode TEXT NOT NULL,
  status TEXT NOT NULL,
  smart_markdown TEXT NOT NULL DEFAULT '',
  ai_enhanced_markdown TEXT NOT NULL DEFAULT '',
  extracted_images_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  formula_sheet_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  exam_bank_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  change_summary TEXT NOT NULL DEFAULT '',
  actor_email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_academy_versions_note
  ON public.academy_note_versions (note_id, version DESC);

-- ------------------------------------------------------------------------------
-- 3. academy_ingest_jobs: Persistent Document Processing & AI Job Tracking
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.academy_ingest_jobs (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL,
  unit_id TEXT NOT NULL,
  job_type TEXT NOT NULL, -- 'drive_import' | 'local_upload' | 'ai_generation' | 'drive_sync'
  source_ref TEXT,
  source_hash TEXT,
  stage TEXT NOT NULL DEFAULT 'queued',
  progress_pct INTEGER NOT NULL DEFAULT 0,
  total_pages INTEGER DEFAULT 0,
  processed_pages INTEGER DEFAULT 0,
  warnings JSONB NOT NULL DEFAULT '[]'::jsonb,
  error_message TEXT,
  status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('queued', 'running', 'completed', 'failed', 'paused')),
  actor_email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 4. academy_error_reports: Student Academic Error Reports Queue
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.academy_error_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject_id TEXT NOT NULL,
  subject_name TEXT NOT NULL,
  unit_id TEXT NOT NULL,
  unit_title TEXT NOT NULL,
  quoted_excerpt TEXT DEFAULT '',
  issue_category TEXT NOT NULL DEFAULT 'factual_or_math', -- 'factual_or_math' | 'broken_equation' | 'missing_diagram' | 'syllabus_mismatch' | 'typo'
  description TEXT NOT NULL,
  reporter_email TEXT NOT NULL,
  reporter_name TEXT DEFAULT 'Scholar',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
  resolution_note TEXT,
  resolved_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_academy_errors_status
  ON public.academy_error_reports (status, created_at DESC);

-- ------------------------------------------------------------------------------
-- 5. academy_student_state: Cross-Device Reading Progress, Bookmarks & Highlights
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.academy_student_state (
  user_email TEXT PRIMARY KEY,
  institution TEXT,
  scheme TEXT,
  branch TEXT,
  semester TEXT,
  last_subject_id TEXT,
  last_unit_id TEXT,
  last_scroll_ratio NUMERIC(5,4) DEFAULT 0,
  recent_subjects JSONB NOT NULL DEFAULT '[]'::jsonb,
  bookmarks_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  highlights_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  completed_units_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  preferred_learning_mode TEXT NOT NULL DEFAULT 'detailed',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- Row Level Security (RLS)
-- ------------------------------------------------------------------------------
ALTER TABLE public.academy_unit_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_note_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_ingest_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_error_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_student_state ENABLE ROW LEVEL SECURITY;

-- Published notes readable by everyone; drafts visible to founders
DROP POLICY IF EXISTS "academy_notes_select" ON public.academy_unit_notes;
CREATE POLICY "academy_notes_select" ON public.academy_unit_notes
  FOR SELECT USING (status = 'published' OR public.is_academy_founder());

DROP POLICY IF EXISTS "academy_notes_founder_write" ON public.academy_unit_notes;
CREATE POLICY "academy_notes_founder_write" ON public.academy_unit_notes
  FOR ALL USING (public.is_academy_founder()) WITH CHECK (public.is_academy_founder());

DROP POLICY IF EXISTS "academy_versions_founder_only" ON public.academy_note_versions;
CREATE POLICY "academy_versions_founder_only" ON public.academy_note_versions
  FOR ALL USING (public.is_academy_founder()) WITH CHECK (public.is_academy_founder());

DROP POLICY IF EXISTS "academy_jobs_founder_only" ON public.academy_ingest_jobs;
CREATE POLICY "academy_jobs_founder_only" ON public.academy_ingest_jobs
  FOR ALL USING (public.is_academy_founder()) WITH CHECK (public.is_academy_founder());

DROP POLICY IF EXISTS "academy_errors_insert_all" ON public.academy_error_reports;
CREATE POLICY "academy_errors_insert_all" ON public.academy_error_reports
  FOR INSERT WITH CHECK (TRUE);

DROP POLICY IF EXISTS "academy_errors_read_resolve" ON public.academy_error_reports;
CREATE POLICY "academy_errors_read_resolve" ON public.academy_error_reports
  FOR SELECT USING (
    public.is_academy_founder()
    OR lower(reporter_email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
  );

DROP POLICY IF EXISTS "academy_errors_founder_update" ON public.academy_error_reports;
CREATE POLICY "academy_errors_founder_update" ON public.academy_error_reports
  FOR UPDATE USING (public.is_academy_founder());

DROP POLICY IF EXISTS "academy_student_state_self" ON public.academy_student_state;
CREATE POLICY "academy_student_state_self" ON public.academy_student_state
  FOR ALL USING (
    lower(user_email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
    OR public.is_academy_founder()
  )
  WITH CHECK (
    lower(user_email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
    OR public.is_academy_founder()
  );
