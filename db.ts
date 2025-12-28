import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
// No database tables in schema for this offline-first app, but we keep the connection for convention
// in case future features need it.

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool);
