import { config } from 'dotenv'
import fs from 'node:fs'
import type { Config } from 'drizzle-kit'

// Load .env.local (override .env) so drizzle-kit uses the Neon URL
config({ path: '.env.local', override: true })

let DATABASE_URL = process.env.DATABASE_URL
if (!DATABASE_URL && fs.existsSync('.env.local')) {
  const raw = fs.readFileSync('.env.local', 'utf-8')
  const match = raw.match(/^DATABASE_URL\s*=\s*['"]?(.+?)['"]?\s*$/m)
  if (match) DATABASE_URL = match[1]
}

if (!DATABASE_URL) {
  throw new Error('DATABASE_URL is not set. Add your Neon pooled connection string to .env.local')
}

export default {
  schema: './lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
  url: DATABASE_URL,
  },
} satisfies Config
