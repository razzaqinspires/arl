import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var arlPool: Pool | undefined;
}

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;
  return new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 5_000,
    ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: true } : undefined,
  });
}

export const db = globalThis.arlPool ?? createPool();

if (db && process.env.NODE_ENV !== "production") globalThis.arlPool = db;

export function requireDb() {
  if (!db) throw new Error("DATABASE_URL is not configured");
  return db;
}
