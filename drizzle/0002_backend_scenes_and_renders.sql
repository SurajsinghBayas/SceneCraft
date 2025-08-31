-- Add scenes table and extend renders for kind/payload, make storage_path nullable
DO $$ BEGIN
  ALTER TABLE renders ADD COLUMN IF NOT EXISTS kind varchar(24) DEFAULT 'scene' NOT NULL;
EXCEPTION WHEN duplicate_column THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE renders ADD COLUMN IF NOT EXISTS payload jsonb DEFAULT NULL;
EXCEPTION WHEN duplicate_column THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE renders ALTER COLUMN storage_path DROP NOT NULL;
EXCEPTION WHEN undefined_column THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS scenes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title varchar(200),
  prompt text,
  manim_code text,
  status varchar(24) NOT NULL DEFAULT 'pending',
  order_index integer NOT NULL DEFAULT 0,
  accepted boolean NOT NULL DEFAULT true,
  render_id uuid,
  clip_id uuid REFERENCES clips(id),
  storage_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Optional index helpers
CREATE INDEX IF NOT EXISTS idx_scenes_project_id ON scenes(project_id);
CREATE INDEX IF NOT EXISTS idx_scenes_project_order ON scenes(project_id, order_index);
CREATE INDEX IF NOT EXISTS idx_renders_project_status ON renders(project_id, status);
