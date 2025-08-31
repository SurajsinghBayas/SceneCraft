import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  throw new Error('[DB] DATABASE_URL is not set. Add your Neon Postgres connection string to .env.local as DATABASE_URL=postgres://USER:PASS@HOST/DBNAME?sslmode=require')
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
})
export const db = drizzle(pool)
