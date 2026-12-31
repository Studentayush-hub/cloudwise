import dotenv from "dotenv";
import pg from "pg";
import path from "path";
import { fileURLToPath } from "url";

// Load .env.local from project root
const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

dotenv.config({
  path: path.resolve(currentDirectory, "../../.env.local"),
});

const { Pool } = pg;

const globalForPostgres = globalThis;

const connectionString = process.env.DATABASE_URL;
const dbUrl = new URL(connectionString);

console.log("CloudWise Database Diagnostics:", {
  hostname: dbUrl.hostname,
  database: dbUrl.pathname,
});

if (!connectionString) {
  throw new Error("DATABASE_URL is missing. Check your .env.local file.");
}

const pool =
  globalForPostgres.postgresPool ||
  new Pool({
    connectionString,
    ssl: {
      rejectUnauthorized: false,
    },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPostgres.postgresPool = pool;
}

export async function query(text, params = []) {
  try {
    return await pool.query(text, params);
  } catch (error) {
    console.error("Database query failed:", error.message);
    throw error;
  }
}

export async function getClient() {
  return await pool.connect();
}

export default pool;
