-- Add FKs and new columns to align DB with current Drizzle schema

-- Ensure dependent extension exists for defaults used elsewhere
create extension if not exists pgcrypto;

-- projects.owner_id -> users.id (cascade)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_schema = 'public'
      AND table_name = 'projects'
      AND constraint_name = 'projects_owner_id_fk'
  ) THEN
    ALTER TABLE "projects"
      ADD CONSTRAINT projects_owner_id_fk
      FOREIGN KEY ("owner_id") REFERENCES "users" ("id") ON DELETE CASCADE;
  END IF;
END$$;

-- clips.project_id -> projects.id (cascade)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_schema = 'public'
      AND table_name = 'clips'
      AND constraint_name = 'clips_project_id_fk'
  ) THEN
    ALTER TABLE "clips"
      ADD CONSTRAINT clips_project_id_fk
      FOREIGN KEY ("project_id") REFERENCES "projects" ("id") ON DELETE CASCADE;
  END IF;
END$$;

-- renders.project_id -> projects.id (cascade)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_schema = 'public'
      AND table_name = 'renders'
      AND constraint_name = 'renders_project_id_fk'
  ) THEN
    ALTER TABLE "renders"
      ADD CONSTRAINT renders_project_id_fk
      FOREIGN KEY ("project_id") REFERENCES "projects" ("id") ON DELETE CASCADE;
  END IF;
END$$;

-- renders.clip_id -> clips.id
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_schema = 'public'
      AND table_name = 'renders'
      AND constraint_name = 'renders_clip_id_fk'
  ) THEN
    ALTER TABLE "renders"
      ADD CONSTRAINT renders_clip_id_fk
      FOREIGN KEY ("clip_id") REFERENCES "clips" ("id");
  END IF;
END$$;

-- Add new columns if missing
DO $$ BEGIN
  ALTER TABLE "clips"
    ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;
EXCEPTION WHEN duplicate_column THEN NULL; END $$;

ALTER TABLE "renders"
  ADD COLUMN IF NOT EXISTS "error_message" text,
  ADD COLUMN IF NOT EXISTS "completed_at" timestamp with time zone;
