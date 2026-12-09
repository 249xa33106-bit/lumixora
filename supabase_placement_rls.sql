-- ==============================================================================
-- GPREC PLACEMENT SUITE & STUDENT PLACEMENT DATABASE
-- Supabase PostgreSQL Schema with Row Level Security (RLS) & Audit Policies
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUM TYPES FOR STRICT INTEGRITY
DO $$ BEGIN
  CREATE TYPE placement_pipeline_status AS ENUM (
    'registered',
    'applied',
    'shortlisted',
    'selected',
    'offer-received',
    'joined'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE placement_audit_action AS ENUM (
    'STATUS_UPDATE',
    'OFFER_VERIFIED',
    'ELIGIBILITY_OVERRIDE',
    'ACADEMIC_CORRECTION',
    'EXCEL_IMPORT',
    'TPO_NOTE_UPDATED',
    'RECORD_DELETED'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 3. PLACEMENT STUDENTS TABLE (Single Source of Truth)
CREATE TABLE IF NOT EXISTS public.placement_students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  roll_number TEXT NOT NULL UNIQUE,
  roll_lower TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  department TEXT NOT NULL, -- 'CSM', 'CSE', 'CSD', 'ECE', 'EEE', 'MECH', 'CIVIL'
  batch_year TEXT NOT NULL, -- e.g. '2022-2026', '2021-2025'
  placement_season TEXT NOT NULL DEFAULT '2025-2026',
  is_graduated BOOLEAN NOT NULL DEFAULT FALSE,
  
  -- Academic Records
  cgpa NUMERIC(4,2) NOT NULL DEFAULT 0.00,
  tenth_percent NUMERIC(5,2) DEFAULT 0.00,
  inter_percent NUMERIC(5,2) DEFAULT 0.00,
  active_backlogs INTEGER NOT NULL DEFAULT 0,
  cleared_backlogs INTEGER NOT NULL DEFAULT 0,
  attendance_pct INTEGER NOT NULL DEFAULT 0,
  
  -- Eligibility Flag
  is_drive_eligible BOOLEAN GENERATED ALWAYS AS (
    cgpa >= 6.50 AND active_backlogs = 0 AND attendance_pct >= 75
  ) STORED,

  -- Recruitment Funnel Status
  pipeline_status placement_pipeline_status NOT NULL DEFAULT 'registered',
  
  -- Verified Placement Offer Details
  placed_company TEXT,
  placed_ctc NUMERIC(5,2), -- In LPA (e.g. 9.00, 24.00)
  placed_role TEXT,
  offers_count INTEGER DEFAULT 0,
  offer_ref_id TEXT,
  offer_date DATE,
  is_offer_verified BOOLEAN DEFAULT FALSE,
  verified_by TEXT, -- Email of TPO Officer who verified

  -- Technical & Career Profile
  skills TEXT[] DEFAULT '{}',
  certifications JSONB DEFAULT '[]'::jsonb,
  projects JSONB DEFAULT '[]'::jsonb,
  internships JSONB DEFAULT '[]'::jsonb,
  placement_history JSONB DEFAULT '[]'::jsonb,
  ats_resume_score INTEGER DEFAULT 0,
  
  -- Confidential TPO Records
  tpo_notes TEXT,
  private_notes_visible_to_student BOOLEAN DEFAULT FALSE,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. PLACEMENT AUDIT LOGS TABLE (Immutable Compliance Trail)
CREATE TABLE IF NOT EXISTS public.placement_audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actor_email TEXT NOT NULL,
  actor_role TEXT NOT NULL, -- 'tpo_admin', 'tpo_officer', 'faculty'
  target_roll TEXT NOT NULL,
  target_name TEXT NOT NULL,
  action_type placement_audit_action NOT NULL,
  previous_value JSONB,
  new_value JSONB,
  reason TEXT NOT NULL, -- Mandatory justification for every override or status change
  season TEXT NOT NULL DEFAULT '2025-2026',
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. INDEXES FOR HIGH-PERFORMANCE SCREENING & REPORTING
CREATE INDEX IF NOT EXISTS idx_placement_students_roll_lower ON public.placement_students(roll_lower);
CREATE INDEX IF NOT EXISTS idx_placement_students_dept ON public.placement_students(department);
CREATE INDEX IF NOT EXISTS idx_placement_students_season ON public.placement_students(placement_season);
CREATE INDEX IF NOT EXISTS idx_placement_students_status ON public.placement_students(pipeline_status);
CREATE INDEX IF NOT EXISTS idx_placement_students_eligible ON public.placement_students(is_drive_eligible);
CREATE INDEX IF NOT EXISTS idx_placement_audit_target_roll ON public.placement_audit_logs(target_roll);
CREATE INDEX IF NOT EXISTS idx_placement_audit_timestamp ON public.placement_audit_logs(timestamp DESC);

-- 6. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.placement_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.placement_audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function: Check if current authenticated user is a TPO Officer or Admin
CREATE OR REPLACE FUNCTION public.is_tpo_officer()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    (auth.jwt() ->> 'email') IN (
      'dean.placements@gprec.ac.in',
      'tpo@gprec.ac.in',
      'placement@gprec.ac.in',
      'mohammedsowban44@gmail.com'
    )
    OR (auth.jwt() -> 'app_metadata' ->> 'role') IN ('tpo_admin', 'tpo_officer', 'founder')
    OR (auth.jwt() -> 'user_metadata' ->> 'isOfficer') = 'true'
    OR (auth.jwt() -> 'user_metadata' ->> 'isTpo') = 'true'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function: Check if current authenticated user is a Faculty member
CREATE OR REPLACE FUNCTION public.is_gprec_faculty()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'faculty'
    OR (auth.jwt() -> 'user_metadata' ->> 'isFaculty') = 'true'
    OR (auth.jwt() ->> 'email') LIKE '%faculty@gprec.ac.in'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- RLS POLICIES FOR placement_students
-- ==============================================================================

-- 1. Student Privacy Isolation: A student can ONLY view their own profile.
-- Never expose another student's academic records, backlog counts, or offers.
DROP POLICY IF EXISTS "students_view_own_record" ON public.placement_students;
CREATE POLICY "students_view_own_record"
  ON public.placement_students
  FOR SELECT
  TO authenticated
  USING (
    email = (auth.jwt() ->> 'email')
    OR roll_lower = LOWER(SPLIT_PART(auth.jwt() ->> 'email', '@', 1))
  );

-- 2. TPO Officers: Complete Institutional Access (SELECT, INSERT, UPDATE, DELETE)
DROP POLICY IF EXISTS "tpo_full_management_access" ON public.placement_students;
CREATE POLICY "tpo_full_management_access"
  ON public.placement_students
  FOR ALL
  TO authenticated
  USING (public.is_tpo_officer())
  WITH CHECK (public.is_tpo_officer());

-- 3. Faculty: Read-only access within their own academic department
DROP POLICY IF EXISTS "faculty_department_readonly" ON public.placement_students;
CREATE POLICY "faculty_department_readonly"
  ON public.placement_students
  FOR SELECT
  TO authenticated
  USING (
    public.is_gprec_faculty() 
    AND (
      department = (auth.jwt() -> 'user_metadata' ->> 'department')
      OR (auth.jwt() -> 'user_metadata' ->> 'department') IS NULL
    )
  );

-- ==============================================================================
-- RLS POLICIES FOR placement_audit_logs
-- ==============================================================================

-- 1. TPO Officers & Management can inspect the complete audit trail
DROP POLICY IF EXISTS "tpo_view_audit_logs" ON public.placement_audit_logs;
CREATE POLICY "tpo_view_audit_logs"
  ON public.placement_audit_logs
  FOR SELECT
  TO authenticated
  USING (public.is_tpo_officer());

-- 2. Any authenticated system operation can APPEND audit logs (Immutable log)
DROP POLICY IF EXISTS "authenticated_insert_audit_logs" ON public.placement_audit_logs;
CREATE POLICY "authenticated_insert_audit_logs"
  ON public.placement_audit_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (TRUE);

-- 3. Strict immutability: No one (not even TPO) can UPDATE or DELETE audit records!
DROP POLICY IF EXISTS "no_update_audit_logs" ON public.placement_audit_logs;
CREATE POLICY "no_update_audit_logs"
  ON public.placement_audit_logs
  FOR UPDATE
  TO authenticated
  USING (FALSE);

DROP POLICY IF EXISTS "no_delete_audit_logs" ON public.placement_audit_logs;
CREATE POLICY "no_delete_audit_logs"
  ON public.placement_audit_logs
  FOR DELETE
  TO authenticated
  USING (FALSE);

-- ==============================================================================
-- AUTOMATIC AUDIT TRIGGER ON placement_students MODIFICATIONS
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.log_placement_student_change()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'UPDATE') THEN
    IF (
      OLD.pipeline_status IS DISTINCT FROM NEW.pipeline_status
      OR OLD.cgpa IS DISTINCT FROM NEW.cgpa
      OR OLD.active_backlogs IS DISTINCT FROM NEW.active_backlogs
      OR OLD.placed_company IS DISTINCT FROM NEW.placed_company
      OR OLD.placed_ctc IS DISTINCT FROM NEW.placed_ctc
    ) THEN
      INSERT INTO public.placement_audit_logs (
        actor_email,
        actor_role,
        target_roll,
        target_name,
        action_type,
        previous_value,
        new_value,
        reason,
        season
      ) VALUES (
        COALESCE(auth.jwt() ->> 'email', 'system_tpo@gprec.ac.in'),
        CASE WHEN public.is_tpo_officer() THEN 'TPO Officer' ELSE 'System Operator' END,
        NEW.roll_number,
        NEW.full_name,
        CASE 
          WHEN OLD.placed_company IS DISTINCT FROM NEW.placed_company OR OLD.placed_ctc IS DISTINCT FROM NEW.placed_ctc THEN 'OFFER_VERIFIED'::placement_audit_action
          WHEN OLD.cgpa IS DISTINCT FROM NEW.cgpa OR OLD.active_backlogs IS DISTINCT FROM NEW.active_backlogs THEN 'ACADEMIC_CORRECTION'::placement_audit_action
          ELSE 'STATUS_UPDATE'::placement_audit_action
        END,
        jsonb_build_object(
          'pipeline_status', OLD.pipeline_status,
          'cgpa', OLD.cgpa,
          'active_backlogs', OLD.active_backlogs,
          'placed_company', OLD.placed_company,
          'placed_ctc', OLD.placed_ctc
        ),
        jsonb_build_object(
          'pipeline_status', NEW.pipeline_status,
          'cgpa', NEW.cgpa,
          'active_backlogs', NEW.active_backlogs,
          'placed_company', NEW.placed_company,
          'placed_ctc', NEW.placed_ctc
        ),
        'Automated database trigger logged modification on record update',
        NEW.placement_season
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_log_placement_student_change ON public.placement_students;
CREATE TRIGGER trg_log_placement_student_change
  AFTER UPDATE ON public.placement_students
  FOR EACH ROW
  EXECUTE FUNCTION public.log_placement_student_change();
