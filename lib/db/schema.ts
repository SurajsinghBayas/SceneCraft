import { pgTable, text, timestamp, varchar, integer, jsonb, uuid, boolean } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: text('id').primaryKey(), // Firebase UID
  email: varchar('email', { length: 320 }).notNull(),
  name: varchar('name', { length: 120 }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
})

export const projects = pgTable('projects', {
  id: uuid('id').defaultRandom().primaryKey(),
  ownerId: text('owner_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 200 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
})

export const videoHistory = pgTable('video_history', {
  id: uuid('id').defaultRandom().primaryKey(),
  prompt: text('prompt').notNull(),
  videoUrl: text('video_url').notNull(),
  timestamp: integer('timestamp').notNull(),
  userId: text('user_id'), // optional, for future multi-user support
});
export const clips = pgTable('clips', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  storagePath: text('storage_path').notNull(),
  duration: integer('duration'),
  width: integer('width'),
  height: integer('height'),
  format: varchar('format', { length: 32 }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
})

export const edits = pgTable('edits', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id').notNull(),
  data: jsonb('data').$type<Record<string, any>>().notNull(), // timeline, in/out, etc
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
})

export const renders = pgTable('renders', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  clipId: uuid('clip_id').references(() => clips.id),
  storagePath: text('storage_path'),
  status: varchar('status', { length: 24 }).default('queued').notNull(), // queued|processing|done|error
  kind: varchar('kind', { length: 24 }).default('scene').notNull(), // scene|export
  payload: jsonb('payload').$type<Record<string, any> | null>().default(null),
  duration: integer('duration'),
  sizeBytes: integer('size_bytes'),
  errorMessage: text('error_message'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
})

export const scenes = pgTable('scenes', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 200 }),
  prompt: text('prompt'),
  manimCode: text('manim_code'),
  status: varchar('status', { length: 24 }).default('pending').notNull(), // pending|queued|processing|completed|error|rejected
  orderIndex: integer('order_index').default(0).notNull(),
  accepted: boolean('accepted').default(true).notNull(),
  renderId: uuid('render_id'),
  clipId: uuid('clip_id').references(() => clips.id),
  storagePath: text('storage_path'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
})
