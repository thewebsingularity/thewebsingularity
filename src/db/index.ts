import { Pool } from "pg";
import { env } from "../config.js";

if (!env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required for DB operations");
}

export const pool = new Pool({
  connectionString: env.DATABASE_URL
});

export async function query<T = unknown>(text: string, params?: any[]): Promise<T[]> {
  const result = await pool.query(text, params);
  return result.rows as T[];
}
