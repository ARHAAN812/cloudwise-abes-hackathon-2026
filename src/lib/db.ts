import { neon } from "@neondatabase/serverless";
export function sql(){if(!process.env.DATABASE_URL)throw new Error("DATABASE_URL is not configured");return neon(process.env.DATABASE_URL);}
export async function ensureTable(){const db=sql();await db`CREATE TABLE IF NOT EXISTS scenarios (id text PRIMARY KEY, name text NOT NULL, workload jsonb NOT NULL, result jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`;return db;}
