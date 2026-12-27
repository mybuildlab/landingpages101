import { Pool } from "pg";

const sslMode = (process.env.PGSSLMODE || "").toLowerCase();
const ssl = ["require", "verify-ca", "verify-full"].includes(sslMode)
  ? { rejectUnauthorized: ["verify-ca", "verify-full"].includes(sslMode) }
  : undefined;

const poolOptions = {
  connectionString: process.env.DATABASE_URL,
  ssl,
  max: 8,
  connectionTimeoutMillis: 7000,
  idleTimeoutMillis: 30000,
};

const globalForDatabase = globalThis;

export const db =
  globalForDatabase.odDatabasePool || new Pool(poolOptions);

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.odDatabasePool = db;
}
