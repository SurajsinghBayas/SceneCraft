DO $$ BEGIN
	ALTER TABLE "clips" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;
EXCEPTION WHEN duplicate_column THEN NULL; END $$;--> statement-breakpoint

DO $$ BEGIN
	ALTER TABLE "renders" ADD COLUMN "error_message" text;
EXCEPTION WHEN duplicate_column THEN NULL; END $$;--> statement-breakpoint

DO $$ BEGIN
	ALTER TABLE "renders" ADD COLUMN "completed_at" timestamp with time zone;
EXCEPTION WHEN duplicate_column THEN NULL; END $$;--> statement-breakpoint

DO $$ BEGIN
	IF NOT EXISTS (
		SELECT 1 FROM information_schema.table_constraints
		WHERE constraint_schema = 'public' AND table_name = 'clips' AND constraint_name = 'clips_project_id_projects_id_fk'
	) THEN
		ALTER TABLE "clips" ADD CONSTRAINT "clips_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
	END IF;
END $$;--> statement-breakpoint

DO $$ BEGIN
	IF NOT EXISTS (
		SELECT 1 FROM information_schema.table_constraints
		WHERE constraint_schema = 'public' AND table_name = 'projects' AND constraint_name = 'projects_owner_id_users_id_fk'
	) THEN
		ALTER TABLE "projects" ADD CONSTRAINT "projects_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
	END IF;
END $$;--> statement-breakpoint

DO $$ BEGIN
	IF NOT EXISTS (
		SELECT 1 FROM information_schema.table_constraints
		WHERE constraint_schema = 'public' AND table_name = 'renders' AND constraint_name = 'renders_project_id_projects_id_fk'
	) THEN
		ALTER TABLE "renders" ADD CONSTRAINT "renders_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
	END IF;
END $$;--> statement-breakpoint

DO $$ BEGIN
	IF NOT EXISTS (
		SELECT 1 FROM information_schema.table_constraints
		WHERE constraint_schema = 'public' AND table_name = 'renders' AND constraint_name = 'renders_clip_id_clips_id_fk'
	) THEN
		ALTER TABLE "renders" ADD CONSTRAINT "renders_clip_id_clips_id_fk" FOREIGN KEY ("clip_id") REFERENCES "public"."clips"("id") ON DELETE no action ON UPDATE no action;
	END IF;
END $$;