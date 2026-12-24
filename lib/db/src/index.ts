import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Supabase needs SSL but uses its own certificate chain, so strip any sslmode
// from the URL and set ssl explicitly. Other hosts (Neon etc.) are unchanged.
const rawUrl = process.env.DATABASE_URL;
const isSupabase = /supabase\.(co|com)/.test(rawUrl);
const connectionString = isSupabase ? rawUrl.replace(/([?&])sslmode=[^&]*&?/, "$1").replace(/[?&]$/, "") : rawUrl;

export const pool = new Pool({
  connectionString,
  ...(isSupabase ? { ssl: { rejectUnauthorized: false } } : {}),
});
export const db = drizzle(pool, { schema });

export * from "./schema";
