import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema.js";
const createPool = () => {
  if (!global._postgresPool) {
    const connectionString = process.env.DATABASE_URL?.trim();
    const useSsl = process.env.SQL_SSL === "true" || Boolean(connectionString) && process.env.SQL_SSL !== "false" && !connectionString?.includes("localhost") && !connectionString?.includes("127.0.0.1");
    global._postgresPool = new Pool(
      connectionString ? {
        connectionString,
        ssl: useSsl ? { rejectUnauthorized: false } : false,
        max: 10,
        connectionTimeoutMillis: 15e3
      } : {
        host: process.env.SQL_HOST,
        user: process.env.SQL_USER || process.env.SQL_ADMIN_USER,
        password: process.env.SQL_PASSWORD || process.env.SQL_ADMIN_PASSWORD,
        database: process.env.SQL_DB_NAME,
        ssl: useSsl ? { rejectUnauthorized: false } : void 0,
        max: 10,
        connectionTimeoutMillis: 15e3
      }
    );
    global._postgresPool.on("error", (err) => {
      console.error("Unexpected error on idle SQL pool client:", err);
    });
  }
  return global._postgresPool;
};
const pool = createPool();
const db = drizzle(pool, { schema });
export {
  createPool,
  db
};
