-- Phase 3: Dynamic Learning Management, Roadmaps, Academic Mode & Topic Progress
-- Target Project: Sankalp (gfuzdujvzuqboimelmqe)
-- Strictly additive migration preserving all Phase 2 auth, profiles, workspaces, and RLS controls.

-- ---------------------------------------------------------------------------
-- 1. Global Reusable Roadmap Templates (Read-only for ordinary users)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.roadmap_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (char_length(trim(slug)) BETWEEN 1 AND 80),
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 160),
  short_title text NOT NULL CHECK (char_length(trim(short_title)) BETWEEN 1 AND 60),
  category text NOT NULL DEFAULT 'Engineering Core' CHECK (char_length(trim(category)) BETWEEN 1 AND 80),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1000),
  icon_key text NOT NULL DEFAULT 'compass' CHECK (char_length(trim(icon_key)) BETWEEN 1 AND 32),
  accent text NOT NULL DEFAULT 'orange' CHECK (accent IN ('orange', 'teal', 'gold', 'green', 'navy')),
  is_starter boolean NOT NULL DEFAULT true,
  is_published boolean NOT NULL DEFAULT true,
  expected_concept_count integer NOT NULL DEFAULT 20 CHECK (expected_concept_count >= 0),
  source_seeded boolean NOT NULL DEFAULT false,
  source_reference text NOT NULL DEFAULT '' CHECK (char_length(source_reference) <= 240),
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.roadmap_templates ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS roadmap_templates_published_order_idx
  ON public.roadmap_templates (is_published, display_order);

CREATE TABLE IF NOT EXISTS public.roadmap_template_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id uuid NOT NULL REFERENCES public.roadmap_templates(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 160),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1000),
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT roadmap_template_modules_id_template_unique UNIQUE (id, template_id)
);

ALTER TABLE public.roadmap_template_modules ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS roadmap_template_modules_template_order_idx
  ON public.roadmap_template_modules (template_id, display_order);

CREATE TABLE IF NOT EXISTS public.roadmap_template_topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id uuid NOT NULL REFERENCES public.roadmap_templates(id) ON DELETE CASCADE,
  template_module_id uuid NOT NULL,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 200),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 3000),
  difficulty text NOT NULL DEFAULT 'intermediate' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'normal')),
  estimated_minutes integer NOT NULL DEFAULT 30 CHECK (estimated_minutes BETWEEN 5 AND 600),
  prerequisites text[] NOT NULL DEFAULT '{}'::text[],
  source_reference text NOT NULL DEFAULT '' CHECK (char_length(source_reference) <= 240),
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT roadmap_template_topics_module_fk
    FOREIGN KEY (template_module_id, template_id)
    REFERENCES public.roadmap_template_modules (id, template_id)
    ON DELETE CASCADE
);

ALTER TABLE public.roadmap_template_topics ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS roadmap_template_topics_module_order_idx
  ON public.roadmap_template_topics (template_module_id, display_order);

CREATE INDEX IF NOT EXISTS roadmap_template_topics_template_idx
  ON public.roadmap_template_topics (template_id, display_order);

CREATE TABLE IF NOT EXISTS public.roadmap_template_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_topic_id uuid NOT NULL REFERENCES public.roadmap_template_topics(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 200),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 2000),
  activity_type text NOT NULL DEFAULT 'practice' CHECK (activity_type IN ('practice', 'reading', 'exercise', 'project')),
  source_origin text NOT NULL DEFAULT 'suggested_exercise' CHECK (source_origin IN ('curriculum_source', 'suggested_exercise')),
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.roadmap_template_activities ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS roadmap_template_activities_topic_order_idx
  ON public.roadmap_template_activities (template_topic_id, display_order);

-- ---------------------------------------------------------------------------
-- 2. User-Owned Learning Hierarchy (Workspace -> Path -> Subject -> Module -> Topic)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.learning_paths (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 160),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1000),
  path_type text NOT NULL DEFAULT 'custom' CHECK (path_type IN ('starter', 'academic', 'exam', 'skill', 'custom')),
  degree_course text NOT NULL DEFAULT '' CHECK (char_length(degree_course) <= 120),
  branch text NOT NULL DEFAULT '' CHECK (char_length(branch) <= 120),
  semester text NOT NULL DEFAULT '' CHECK (char_length(semester) <= 64),
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  is_archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT learning_paths_id_user_unique UNIQUE (id, user_id),
  CONSTRAINT learning_paths_workspace_owner_fk
    FOREIGN KEY (workspace_id, user_id)
    REFERENCES public.learning_workspaces (id, owner_id)
    ON DELETE CASCADE
);

ALTER TABLE public.learning_paths ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS learning_paths_user_workspace_order_idx
  ON public.learning_paths (user_id, workspace_id, is_archived, display_order);

CREATE TABLE IF NOT EXISTS public.subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL,
  learning_path_id uuid NOT NULL,
  template_id uuid REFERENCES public.roadmap_templates(id) ON DELETE SET NULL,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 160),
  short_title text NOT NULL DEFAULT '' CHECK (char_length(short_title) <= 60),
  category text NOT NULL DEFAULT 'Custom' CHECK (char_length(trim(category)) BETWEEN 1 AND 80),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1000),
  icon_key text NOT NULL DEFAULT 'book' CHECK (char_length(trim(icon_key)) BETWEEN 1 AND 32),
  accent text NOT NULL DEFAULT 'teal' CHECK (accent IN ('orange', 'teal', 'gold', 'green', 'navy')),
  is_academic boolean NOT NULL DEFAULT false,
  degree_course text NOT NULL DEFAULT '' CHECK (char_length(degree_course) <= 120),
  branch text NOT NULL DEFAULT '' CHECK (char_length(branch) <= 120),
  semester text NOT NULL DEFAULT '' CHECK (char_length(semester) <= 64),
  subject_code text NOT NULL DEFAULT '' CHECK (char_length(subject_code) <= 40),
  planned_topics_count integer NOT NULL DEFAULT 0 CHECK (planned_topics_count >= 0),
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  is_archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT subjects_id_user_unique UNIQUE (id, user_id),
  CONSTRAINT subjects_workspace_owner_fk
    FOREIGN KEY (workspace_id, user_id)
    REFERENCES public.learning_workspaces (id, owner_id)
    ON DELETE CASCADE,
  CONSTRAINT subjects_path_user_fk
    FOREIGN KEY (learning_path_id, user_id)
    REFERENCES public.learning_paths (id, user_id)
    ON DELETE CASCADE
);

ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS subjects_user_path_order_idx
  ON public.subjects (user_id, learning_path_id, is_archived, display_order);

CREATE INDEX IF NOT EXISTS subjects_user_workspace_idx
  ON public.subjects (user_id, workspace_id, is_archived);

CREATE INDEX IF NOT EXISTS subjects_template_idx
  ON public.subjects (template_id);

CREATE TABLE IF NOT EXISTS public.modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id uuid NOT NULL,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 160),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1000),
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  is_archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT modules_id_user_unique UNIQUE (id, user_id),
  CONSTRAINT modules_id_subject_user_unique UNIQUE (id, subject_id, user_id),
  CONSTRAINT modules_subject_user_fk
    FOREIGN KEY (subject_id, user_id)
    REFERENCES public.subjects (id, user_id)
    ON DELETE CASCADE
);

ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS modules_user_subject_order_idx
  ON public.modules (user_id, subject_id, is_archived, display_order);

CREATE TABLE IF NOT EXISTS public.topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id uuid NOT NULL,
  module_id uuid NOT NULL,
  template_topic_id uuid REFERENCES public.roadmap_template_topics(id) ON DELETE SET NULL,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 200),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 3000),
  difficulty text NOT NULL DEFAULT 'intermediate' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'normal')),
  estimated_minutes integer NOT NULL DEFAULT 30 CHECK (estimated_minutes BETWEEN 5 AND 600),
  suggested_task text NOT NULL DEFAULT '' CHECK (char_length(suggested_task) <= 1000),
  prerequisites text[] NOT NULL DEFAULT '{}'::text[],
  origin_kind text NOT NULL DEFAULT 'custom' CHECK (origin_kind IN ('curriculum_source', 'suggested_extension', 'custom', 'imported_syllabus')),
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  is_archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT topics_id_user_unique UNIQUE (id, user_id),
  CONSTRAINT topics_module_subject_user_fk
    FOREIGN KEY (module_id, subject_id, user_id)
    REFERENCES public.modules (id, subject_id, user_id)
    ON DELETE CASCADE
);

ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS topics_user_module_order_idx
  ON public.topics (user_id, module_id, is_archived, display_order);

CREATE INDEX IF NOT EXISTS topics_user_subject_idx
  ON public.topics (user_id, subject_id, is_archived);

CREATE INDEX IF NOT EXISTS topics_template_topic_idx
  ON public.topics (template_topic_id);

CREATE TABLE IF NOT EXISTS public.topic_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id uuid NOT NULL,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 200),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 2000),
  activity_type text NOT NULL DEFAULT 'practice' CHECK (activity_type IN ('practice', 'reading', 'exercise', 'project')),
  source_origin text NOT NULL DEFAULT 'suggested_exercise' CHECK (source_origin IN ('curriculum_source', 'suggested_exercise', 'user_custom')),
  completed boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT topic_activities_topic_user_fk
    FOREIGN KEY (topic_id, user_id)
    REFERENCES public.topics (id, user_id)
    ON DELETE CASCADE
);

ALTER TABLE public.topic_activities ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS topic_activities_user_topic_order_idx
  ON public.topic_activities (user_id, topic_id, display_order);

CREATE TABLE IF NOT EXISTS public.user_roadmap_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL,
  template_id uuid NOT NULL REFERENCES public.roadmap_templates(id) ON DELETE CASCADE,
  learning_path_id uuid,
  subject_id uuid,
  enrolled_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT user_roadmap_enrollments_unique_user_template UNIQUE (user_id, template_id),
  CONSTRAINT user_roadmap_enrollments_workspace_fk
    FOREIGN KEY (workspace_id, user_id)
    REFERENCES public.learning_workspaces (id, owner_id)
    ON DELETE CASCADE,
  CONSTRAINT user_roadmap_enrollments_path_fk
    FOREIGN KEY (learning_path_id, user_id)
    REFERENCES public.learning_paths (id, user_id)
    ON DELETE SET NULL,
  CONSTRAINT user_roadmap_enrollments_subject_fk
    FOREIGN KEY (subject_id, user_id)
    REFERENCES public.subjects (id, user_id)
    ON DELETE SET NULL
);

ALTER TABLE public.user_roadmap_enrollments ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS user_roadmap_enrollments_user_idx
  ON public.user_roadmap_enrollments (user_id, enrolled_at DESC);

CREATE INDEX IF NOT EXISTS user_roadmap_enrollments_template_idx
  ON public.user_roadmap_enrollments (template_id);

CREATE INDEX IF NOT EXISTS user_roadmap_enrollments_workspace_idx
  ON public.user_roadmap_enrollments (workspace_id, user_id);

CREATE TABLE IF NOT EXISTS public.topic_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'learning', 'learned', 'mastered')),
  started_at timestamptz,
  completed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT topic_progress_unique_user_topic UNIQUE (user_id, topic_id),
  CONSTRAINT topic_progress_topic_user_fk
    FOREIGN KEY (topic_id, user_id)
    REFERENCES public.topics (id, user_id)
    ON DELETE CASCADE
);

ALTER TABLE public.topic_progress ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS topic_progress_user_status_idx
  ON public.topic_progress (user_id, status);

CREATE INDEX IF NOT EXISTS topic_progress_topic_idx
  ON public.topic_progress (topic_id, user_id);

-- ---------------------------------------------------------------------------
-- 3. Updated-at & Progress Lifecycle Triggers
-- ---------------------------------------------------------------------------

DROP TRIGGER IF EXISTS roadmap_templates_set_updated_at ON public.roadmap_templates;
CREATE TRIGGER roadmap_templates_set_updated_at
  BEFORE UPDATE ON public.roadmap_templates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS roadmap_template_modules_set_updated_at ON public.roadmap_template_modules;
CREATE TRIGGER roadmap_template_modules_set_updated_at
  BEFORE UPDATE ON public.roadmap_template_modules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS roadmap_template_topics_set_updated_at ON public.roadmap_template_topics;
CREATE TRIGGER roadmap_template_topics_set_updated_at
  BEFORE UPDATE ON public.roadmap_template_topics
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS roadmap_template_activities_set_updated_at ON public.roadmap_template_activities;
CREATE TRIGGER roadmap_template_activities_set_updated_at
  BEFORE UPDATE ON public.roadmap_template_activities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS learning_paths_set_updated_at ON public.learning_paths;
CREATE TRIGGER learning_paths_set_updated_at
  BEFORE UPDATE ON public.learning_paths
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS subjects_set_updated_at ON public.subjects;
CREATE TRIGGER subjects_set_updated_at
  BEFORE UPDATE ON public.subjects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS modules_set_updated_at ON public.modules;
CREATE TRIGGER modules_set_updated_at
  BEFORE UPDATE ON public.modules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS topics_set_updated_at ON public.topics;
CREATE TRIGGER topics_set_updated_at
  BEFORE UPDATE ON public.topics
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS topic_activities_set_updated_at ON public.topic_activities;
CREATE TRIGGER topic_activities_set_updated_at
  BEFORE UPDATE ON public.topic_activities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.sync_topic_progress_timestamps()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := timezone('utc', now());

  IF NEW.status IN ('learning', 'learned', 'mastered') AND NEW.started_at IS NULL THEN
    NEW.started_at := timezone('utc', now());
  END IF;

  IF NEW.status IN ('learned', 'mastered') THEN
    IF NEW.completed_at IS NULL THEN
      NEW.completed_at := timezone('utc', now());
    END IF;
  ELSE
    NEW.completed_at := NULL;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.sync_topic_progress_timestamps() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS topic_progress_sync_timestamps ON public.topic_progress;
CREATE TRIGGER topic_progress_sync_timestamps
  BEFORE INSERT OR UPDATE ON public.topic_progress
  FOR EACH ROW EXECUTE FUNCTION public.sync_topic_progress_timestamps();

CREATE OR REPLACE FUNCTION public.handle_new_topic_progress()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.topic_progress (user_id, topic_id, status)
  VALUES (NEW.user_id, NEW.id, 'not_started')
  ON CONFLICT (user_id, topic_id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_topic_progress() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_topic_created_init_progress ON public.topics;
CREATE TRIGGER on_topic_created_init_progress
  AFTER INSERT ON public.topics
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_topic_progress();

-- ---------------------------------------------------------------------------
-- 4. Explicit Least-Privilege Grants
-- ---------------------------------------------------------------------------

REVOKE ALL ON public.roadmap_templates FROM anon;
REVOKE ALL ON public.roadmap_template_modules FROM anon;
REVOKE ALL ON public.roadmap_template_topics FROM anon;
REVOKE ALL ON public.roadmap_template_activities FROM anon;
REVOKE ALL ON public.learning_paths FROM anon;
REVOKE ALL ON public.subjects FROM anon;
REVOKE ALL ON public.modules FROM anon;
REVOKE ALL ON public.topics FROM anon;
REVOKE ALL ON public.topic_activities FROM anon;
REVOKE ALL ON public.user_roadmap_enrollments FROM anon;
REVOKE ALL ON public.topic_progress FROM anon;

GRANT SELECT ON TABLE public.roadmap_templates TO authenticated;
GRANT SELECT ON TABLE public.roadmap_template_modules TO authenticated;
GRANT SELECT ON TABLE public.roadmap_template_topics TO authenticated;
GRANT SELECT ON TABLE public.roadmap_template_activities TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.learning_paths TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.subjects TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.modules TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.topics TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.topic_activities TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_roadmap_enrollments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.topic_progress TO authenticated;

-- ---------------------------------------------------------------------------
-- 5. Row Level Security Policies
-- ---------------------------------------------------------------------------

-- Global templates: readable by authenticated users if published, editable only by admin/owner
DROP POLICY IF EXISTS roadmap_templates_select_published ON public.roadmap_templates;
CREATE POLICY roadmap_templates_select_published
  ON public.roadmap_templates FOR SELECT
  TO authenticated
  USING (is_published = true OR (SELECT public.is_admin_or_owner()));

DROP POLICY IF EXISTS roadmap_templates_admin_insert ON public.roadmap_templates;
CREATE POLICY roadmap_templates_admin_insert
  ON public.roadmap_templates FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin_or_owner()));

DROP POLICY IF EXISTS roadmap_templates_admin_update ON public.roadmap_templates;
CREATE POLICY roadmap_templates_admin_update
  ON public.roadmap_templates FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin_or_owner()))
  WITH CHECK ((SELECT public.is_admin_or_owner()));

DROP POLICY IF EXISTS roadmap_templates_admin_delete ON public.roadmap_templates;
CREATE POLICY roadmap_templates_admin_delete
  ON public.roadmap_templates FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin_or_owner()));

DROP POLICY IF EXISTS roadmap_template_modules_select_published ON public.roadmap_template_modules;
CREATE POLICY roadmap_template_modules_select_published
  ON public.roadmap_template_modules FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.roadmap_templates rt
      WHERE rt.id = template_id AND (rt.is_published = true OR (SELECT public.is_admin_or_owner()))
    )
  );

DROP POLICY IF EXISTS roadmap_template_modules_admin_insert ON public.roadmap_template_modules;
CREATE POLICY roadmap_template_modules_admin_insert
  ON public.roadmap_template_modules FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin_or_owner()));

DROP POLICY IF EXISTS roadmap_template_modules_admin_update ON public.roadmap_template_modules;
CREATE POLICY roadmap_template_modules_admin_update
  ON public.roadmap_template_modules FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin_or_owner()))
  WITH CHECK ((SELECT public.is_admin_or_owner()));

DROP POLICY IF EXISTS roadmap_template_modules_admin_delete ON public.roadmap_template_modules;
CREATE POLICY roadmap_template_modules_admin_delete
  ON public.roadmap_template_modules FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin_or_owner()));

DROP POLICY IF EXISTS roadmap_template_topics_select_published ON public.roadmap_template_topics;
CREATE POLICY roadmap_template_topics_select_published
  ON public.roadmap_template_topics FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.roadmap_templates rt
      WHERE rt.id = template_id AND (rt.is_published = true OR (SELECT public.is_admin_or_owner()))
    )
  );

DROP POLICY IF EXISTS roadmap_template_topics_admin_insert ON public.roadmap_template_topics;
CREATE POLICY roadmap_template_topics_admin_insert
  ON public.roadmap_template_topics FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin_or_owner()));

DROP POLICY IF EXISTS roadmap_template_topics_admin_update ON public.roadmap_template_topics;
CREATE POLICY roadmap_template_topics_admin_update
  ON public.roadmap_template_topics FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin_or_owner()))
  WITH CHECK ((SELECT public.is_admin_or_owner()));

DROP POLICY IF EXISTS roadmap_template_topics_admin_delete ON public.roadmap_template_topics;
CREATE POLICY roadmap_template_topics_admin_delete
  ON public.roadmap_template_topics FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin_or_owner()));

DROP POLICY IF EXISTS roadmap_template_activities_select_published ON public.roadmap_template_activities;
CREATE POLICY roadmap_template_activities_select_published
  ON public.roadmap_template_activities FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.roadmap_template_topics rtt
      JOIN public.roadmap_templates rt ON rt.id = rtt.template_id
      WHERE rtt.id = template_topic_id AND (rt.is_published = true OR (SELECT public.is_admin_or_owner()))
    )
  );

DROP POLICY IF EXISTS roadmap_template_activities_admin_insert ON public.roadmap_template_activities;
CREATE POLICY roadmap_template_activities_admin_insert
  ON public.roadmap_template_activities FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin_or_owner()));

DROP POLICY IF EXISTS roadmap_template_activities_admin_update ON public.roadmap_template_activities;
CREATE POLICY roadmap_template_activities_admin_update
  ON public.roadmap_template_activities FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin_or_owner()))
  WITH CHECK ((SELECT public.is_admin_or_owner()));

DROP POLICY IF EXISTS roadmap_template_activities_admin_delete ON public.roadmap_template_activities;
CREATE POLICY roadmap_template_activities_admin_delete
  ON public.roadmap_template_activities FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin_or_owner()));

-- learning_paths
DROP POLICY IF EXISTS learning_paths_select_own ON public.learning_paths;
CREATE POLICY learning_paths_select_own
  ON public.learning_paths FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS learning_paths_insert_own ON public.learning_paths;
CREATE POLICY learning_paths_insert_own
  ON public.learning_paths FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS learning_paths_update_own ON public.learning_paths;
CREATE POLICY learning_paths_update_own
  ON public.learning_paths FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS learning_paths_delete_own ON public.learning_paths;
CREATE POLICY learning_paths_delete_own
  ON public.learning_paths FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- subjects
DROP POLICY IF EXISTS subjects_select_own ON public.subjects;
CREATE POLICY subjects_select_own
  ON public.subjects FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS subjects_insert_own ON public.subjects;
CREATE POLICY subjects_insert_own
  ON public.subjects FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = (SELECT auth.uid())
    )
    AND EXISTS (
      SELECT 1 FROM public.learning_paths lp
      WHERE lp.id = learning_path_id AND lp.user_id = (SELECT auth.uid()) AND lp.workspace_id = workspace_id
    )
  );

DROP POLICY IF EXISTS subjects_update_own ON public.subjects;
CREATE POLICY subjects_update_own
  ON public.subjects FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = (SELECT auth.uid())
    )
    AND EXISTS (
      SELECT 1 FROM public.learning_paths lp
      WHERE lp.id = learning_path_id AND lp.user_id = (SELECT auth.uid()) AND lp.workspace_id = workspace_id
    )
  );

DROP POLICY IF EXISTS subjects_delete_own ON public.subjects;
CREATE POLICY subjects_delete_own
  ON public.subjects FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- modules
DROP POLICY IF EXISTS modules_select_own ON public.modules;
CREATE POLICY modules_select_own
  ON public.modules FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS modules_insert_own ON public.modules;
CREATE POLICY modules_insert_own
  ON public.modules FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.subjects s
      WHERE s.id = subject_id AND s.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS modules_update_own ON public.modules;
CREATE POLICY modules_update_own
  ON public.modules FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.subjects s
      WHERE s.id = subject_id AND s.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS modules_delete_own ON public.modules;
CREATE POLICY modules_delete_own
  ON public.modules FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- topics
DROP POLICY IF EXISTS topics_select_own ON public.topics;
CREATE POLICY topics_select_own
  ON public.topics FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS topics_insert_own ON public.topics;
CREATE POLICY topics_insert_own
  ON public.topics FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.modules m
      WHERE m.id = module_id AND m.subject_id = subject_id AND m.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS topics_update_own ON public.topics;
CREATE POLICY topics_update_own
  ON public.topics FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.modules m
      WHERE m.id = module_id AND m.subject_id = subject_id AND m.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS topics_delete_own ON public.topics;
CREATE POLICY topics_delete_own
  ON public.topics FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- topic_activities
DROP POLICY IF EXISTS topic_activities_select_own ON public.topic_activities;
CREATE POLICY topic_activities_select_own
  ON public.topic_activities FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS topic_activities_insert_own ON public.topic_activities;
CREATE POLICY topic_activities_insert_own
  ON public.topic_activities FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.topics t
      WHERE t.id = topic_id AND t.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS topic_activities_update_own ON public.topic_activities;
CREATE POLICY topic_activities_update_own
  ON public.topic_activities FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.topics t
      WHERE t.id = topic_id AND t.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS topic_activities_delete_own ON public.topic_activities;
CREATE POLICY topic_activities_delete_own
  ON public.topic_activities FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- user_roadmap_enrollments
DROP POLICY IF EXISTS user_roadmap_enrollments_select_own ON public.user_roadmap_enrollments;
CREATE POLICY user_roadmap_enrollments_select_own
  ON public.user_roadmap_enrollments FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS user_roadmap_enrollments_insert_own ON public.user_roadmap_enrollments;
CREATE POLICY user_roadmap_enrollments_insert_own
  ON public.user_roadmap_enrollments FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.learning_workspaces w
      WHERE w.id = workspace_id AND w.owner_id = (SELECT auth.uid())
    )
    AND EXISTS (
      SELECT 1 FROM public.roadmap_templates rt
      WHERE rt.id = template_id AND rt.is_published = true
    )
  );

DROP POLICY IF EXISTS user_roadmap_enrollments_update_own ON public.user_roadmap_enrollments;
CREATE POLICY user_roadmap_enrollments_update_own
  ON public.user_roadmap_enrollments FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS user_roadmap_enrollments_delete_own ON public.user_roadmap_enrollments;
CREATE POLICY user_roadmap_enrollments_delete_own
  ON public.user_roadmap_enrollments FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- topic_progress
DROP POLICY IF EXISTS topic_progress_select_own ON public.topic_progress;
CREATE POLICY topic_progress_select_own
  ON public.topic_progress FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS topic_progress_insert_own ON public.topic_progress;
CREATE POLICY topic_progress_insert_own
  ON public.topic_progress FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.topics t
      WHERE t.id = topic_id AND t.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS topic_progress_update_own ON public.topic_progress;
CREATE POLICY topic_progress_update_own
  ON public.topic_progress FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.topics t
      WHERE t.id = topic_id AND t.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS topic_progress_delete_own ON public.topic_progress;
CREATE POLICY topic_progress_delete_own
  ON public.topic_progress FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- 6. RPCs: Safe Enrollment & Syllabus Import
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.enroll_in_roadmap(
  p_template_id uuid,
  p_workspace_id uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_template public.roadmap_templates%ROWTYPE;
  v_workspace_id uuid;
  v_path_id uuid;
  v_subject_id uuid;
  v_mod public.roadmap_template_modules%ROWTYPE;
  v_new_mod_id uuid;
  v_topic public.roadmap_template_topics%ROWTYPE;
  v_new_topic_id uuid;
  v_act public.roadmap_template_activities%ROWTYPE;
  v_next_subject_order integer;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_template
  FROM public.roadmap_templates
  WHERE id = p_template_id AND is_published = true;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Roadmap template not found or unpublished' USING ERRCODE = 'P0002';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.user_roadmap_enrollments
    WHERE user_id = v_user_id AND template_id = p_template_id
  ) THEN
    RAISE EXCEPTION 'Already enrolled in this roadmap' USING ERRCODE = '23505';
  END IF;

  IF p_workspace_id IS NOT NULL THEN
    SELECT id INTO v_workspace_id
    FROM public.learning_workspaces
    WHERE id = p_workspace_id AND owner_id = v_user_id;

    IF v_workspace_id IS NULL THEN
      RAISE EXCEPTION 'Workspace not owned by authenticated user' USING ERRCODE = '42501';
    END IF;
  ELSE
    SELECT id INTO v_workspace_id
    FROM public.learning_workspaces
    WHERE owner_id = v_user_id AND is_default = true
    LIMIT 1;

    IF v_workspace_id IS NULL THEN
      SELECT id INTO v_workspace_id
      FROM public.learning_workspaces
      WHERE owner_id = v_user_id
      ORDER BY created_at ASC
      LIMIT 1;
    END IF;

    IF v_workspace_id IS NULL THEN
      INSERT INTO public.learning_workspaces (owner_id, name, workspace_type, is_default)
      VALUES (v_user_id, 'My Learning Workspace', 'personal', true)
      RETURNING id INTO v_workspace_id;
    END IF;
  END IF;

  SELECT id INTO v_path_id
  FROM public.learning_paths
  WHERE user_id = v_user_id
    AND workspace_id = v_workspace_id
    AND path_type = 'starter'
    AND is_archived = false
  ORDER BY display_order ASC, created_at ASC
  LIMIT 1;

  IF v_path_id IS NULL THEN
    INSERT INTO public.learning_paths (
      user_id, workspace_id, title, description, path_type, display_order
    )
    VALUES (
      v_user_id,
      v_workspace_id,
      'Starter Engineering Roadmaps',
      'Enrolled starter roadmaps customized privately in your workspace.',
      'starter',
      0
    )
    RETURNING id INTO v_path_id;
  END IF;

  SELECT COALESCE(MAX(display_order), -1) + 1 INTO v_next_subject_order
  FROM public.subjects
  WHERE user_id = v_user_id AND learning_path_id = v_path_id;

  INSERT INTO public.subjects (
    user_id, workspace_id, learning_path_id, template_id,
    title, short_title, category, description, icon_key, accent,
    is_academic, planned_topics_count, display_order
  )
  VALUES (
    v_user_id,
    v_workspace_id,
    v_path_id,
    v_template.id,
    v_template.title,
    v_template.short_title,
    v_template.category,
    v_template.description,
    v_template.icon_key,
    v_template.accent,
    false,
    v_template.expected_concept_count,
    v_next_subject_order
  )
  RETURNING id INTO v_subject_id;

  FOR v_mod IN
    SELECT * FROM public.roadmap_template_modules
    WHERE template_id = v_template.id
    ORDER BY display_order ASC, created_at ASC
  LOOP
    INSERT INTO public.modules (user_id, subject_id, title, description, display_order)
    VALUES (v_user_id, v_subject_id, v_mod.title, v_mod.description, v_mod.display_order)
    RETURNING id INTO v_new_mod_id;

    FOR v_topic IN
      SELECT * FROM public.roadmap_template_topics
      WHERE template_module_id = v_mod.id
      ORDER BY display_order ASC, created_at ASC
    LOOP
      INSERT INTO public.topics (
        user_id, subject_id, module_id, template_topic_id,
        title, description, difficulty, priority, estimated_minutes,
        prerequisites, origin_kind, display_order
      )
      VALUES (
        v_user_id,
        v_subject_id,
        v_new_mod_id,
        v_topic.id,
        v_topic.title,
        v_topic.description,
        v_topic.difficulty,
        v_topic.priority,
        v_topic.estimated_minutes,
        v_topic.prerequisites,
        'curriculum_source',
        v_topic.display_order
      )
      RETURNING id INTO v_new_topic_id;

      FOR v_act IN
        SELECT * FROM public.roadmap_template_activities
        WHERE template_topic_id = v_topic.id
        ORDER BY display_order ASC, created_at ASC
      LOOP
        INSERT INTO public.topic_activities (
          user_id, topic_id, title, description, activity_type, source_origin, display_order
        )
        VALUES (
          v_user_id,
          v_new_topic_id,
          v_act.title,
          v_act.description,
          v_act.activity_type,
          v_act.source_origin,
          v_act.display_order
        );
      END LOOP;
    END LOOP;
  END LOOP;

  INSERT INTO public.user_roadmap_enrollments (
    user_id, workspace_id, template_id, learning_path_id, subject_id
  )
  VALUES (
    v_user_id, v_workspace_id, v_template.id, v_path_id, v_subject_id
  );

  RETURN v_subject_id;
END;
$$;

REVOKE ALL ON FUNCTION public.enroll_in_roadmap(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.enroll_in_roadmap(uuid, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.import_syllabus_into_subject(
  p_subject_id uuid,
  p_modules jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_subject_owner uuid;
  v_mod_item jsonb;
  v_topic_item jsonb;
  v_mod_id uuid;
  v_topic_id uuid;
  v_mod_order integer;
  v_topic_order integer;
  v_modules_created integer := 0;
  v_topics_created integer := 0;
  v_mod_title text;
  v_topic_title text;
  v_diff text;
  v_prio text;
  v_mins integer;
  v_task text;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  SELECT user_id INTO v_subject_owner
  FROM public.subjects
  WHERE id = p_subject_id;

  IF v_subject_owner IS NULL OR v_subject_owner <> v_user_id THEN
    RAISE EXCEPTION 'Subject not found or not owned by user' USING ERRCODE = '42501';
  END IF;

  IF p_modules IS NULL OR jsonb_typeof(p_modules) <> 'array' THEN
    RAISE EXCEPTION 'Syllabus modules payload must be a JSON array' USING ERRCODE = '22023';
  END IF;

  SELECT COALESCE(MAX(display_order), -1) + 1 INTO v_mod_order
  FROM public.modules
  WHERE subject_id = p_subject_id AND user_id = v_user_id;

  FOR v_mod_item IN SELECT * FROM jsonb_array_elements(p_modules)
  LOOP
    v_mod_title := left(trim(COALESCE(v_mod_item ->> 'title', '')), 160);
    IF v_mod_title = '' THEN
      CONTINUE;
    END IF;

    INSERT INTO public.modules (user_id, subject_id, title, description, display_order)
    VALUES (
      v_user_id,
      p_subject_id,
      v_mod_title,
      left(COALESCE(v_mod_item ->> 'description', ''), 1000),
      v_mod_order
    )
    RETURNING id INTO v_mod_id;

    v_mod_order := v_mod_order + 1;
    v_modules_created := v_modules_created + 1;
    v_topic_order := 0;

    IF jsonb_typeof(v_mod_item -> 'topics') = 'array' THEN
      FOR v_topic_item IN SELECT * FROM jsonb_array_elements(v_mod_item -> 'topics')
      LOOP
        v_topic_title := left(trim(COALESCE(v_topic_item ->> 'title', '')), 200);
        IF v_topic_title = '' THEN
          CONTINUE;
        END IF;

        v_diff := CASE
          WHEN (v_topic_item ->> 'difficulty') IN ('beginner', 'intermediate', 'advanced')
            THEN (v_topic_item ->> 'difficulty')
          ELSE 'intermediate'
        END;

        v_prio := CASE
          WHEN (v_topic_item ->> 'priority') IN ('high', 'medium', 'normal')
            THEN (v_topic_item ->> 'priority')
          ELSE 'medium'
        END;

        v_mins := GREATEST(
          5,
          LEAST(
            600,
            COALESCE(NULLIF(left(regexp_replace(COALESCE(v_topic_item ->> 'estimated_minutes', ''), '[^0-9]', '', 'g'), 6), '')::integer, 30)
          )
        );

        v_task := left(trim(COALESCE(v_topic_item ->> 'suggested_task', '')), 1000);

        INSERT INTO public.topics (
          user_id, subject_id, module_id, title, description,
          difficulty, priority, estimated_minutes, suggested_task,
          origin_kind, display_order
        )
        VALUES (
          v_user_id,
          p_subject_id,
          v_mod_id,
          v_topic_title,
          left(COALESCE(v_topic_item ->> 'description', ''), 3000),
          v_diff,
          v_prio,
          v_mins,
          v_task,
          'imported_syllabus',
          v_topic_order
        )
        RETURNING id INTO v_topic_id;

        IF v_task <> '' THEN
          INSERT INTO public.topic_activities (
            user_id, topic_id, title, activity_type, source_origin, display_order
          )
          VALUES (
            v_user_id,
            v_topic_id,
            left(v_task, 200),
            'practice',
            'user_custom',
            0
          );
        END IF;

        v_topic_order := v_topic_order + 1;
        v_topics_created := v_topics_created + 1;
      END LOOP;
    END IF;
  END LOOP;

  RETURN jsonb_build_object(
    'modules_created', v_modules_created,
    'topics_created', v_topics_created
  );
END;
$$;

REVOKE ALL ON FUNCTION public.import_syllabus_into_subject(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.import_syllabus_into_subject(uuid, jsonb) TO authenticated;

-- ---------------------------------------------------------------------------
-- 7. Seed 7 Reusable Starter Roadmap Template Shells (No Invented Topics)
--    Actual 140 topics load from the verified Master Concepts PDF when provided.
-- ---------------------------------------------------------------------------

INSERT INTO public.roadmap_templates (
  slug, title, short_title, category, description, icon_key, accent,
  is_starter, is_published, expected_concept_count, source_seeded, source_reference, display_order
)
VALUES
  (
    'dsa',
    'Data Structures & Algorithms',
    'DSA',
    'Engineering Core',
    'Starter engineering roadmap covering 20 core Data Structures & Algorithms concepts.',
    'code',
    'orange',
    true,
    true,
    20,
    false,
    'Master Concepts PDF — DSA (20 concepts; pending verified source file)',
    1
  ),
  (
    'system-design',
    'System Design',
    'System Design',
    'Engineering Core',
    'Starter engineering roadmap covering 20 core System Design & scalability concepts.',
    'network',
    'teal',
    true,
    true,
    20,
    false,
    'Master Concepts PDF — System Design (20 concepts; pending verified source file)',
    2
  ),
  (
    'sql',
    'SQL & Relational Databases',
    'SQL',
    'Engineering Core',
    'Starter engineering roadmap covering 20 core SQL & relational querying concepts.',
    'database',
    'green',
    true,
    true,
    20,
    false,
    'Master Concepts PDF — SQL (20 concepts; pending verified source file)',
    3
  ),
  (
    'apis',
    'APIs & Integration Design',
    'APIs',
    'Engineering Core',
    'Starter engineering roadmap covering 20 core API design, contracts, and integration concepts.',
    'plug',
    'gold',
    true,
    true,
    20,
    false,
    'Master Concepts PDF — APIs (20 concepts; pending verified source file)',
    4
  ),
  (
    'microservices',
    'Microservices & Messaging',
    'Microservices',
    'Engineering Core',
    'Starter engineering roadmap covering 20 core distributed microservices concepts.',
    'boxes',
    'orange',
    true,
    true,
    20,
    false,
    'Master Concepts PDF — Microservices (20 concepts; pending verified source file)',
    5
  ),
  (
    'computer-networks',
    'Computer Networks',
    'Networks',
    'Engineering Core',
    'Starter engineering roadmap covering 20 core Computer Networks & protocol concepts.',
    'globe',
    'teal',
    true,
    true,
    20,
    false,
    'Master Concepts PDF — Computer Networks (20 concepts; pending verified source file)',
    6
  ),
  (
    'linux',
    'Linux & Systems CLI',
    'Linux',
    'Engineering Core',
    'Starter engineering roadmap covering 20 core Linux OS & command-line concepts.',
    'terminal',
    'navy',
    true,
    true,
    20,
    false,
    'Master Concepts PDF — Linux (20 concepts; pending verified source file)',
    7
  )
ON CONFLICT (slug) DO NOTHING;
