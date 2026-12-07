import mysql, { type Pool, type PoolConnection, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

/**
 * MySQL connection pool (server-only).
 *
 * Configuration, in priority order:
 *  1. DATABASE_URL — e.g. mysql://user:password@host:3306/yellow_djibouti
 *  2. MYSQL_HOST / MYSQL_PORT / MYSQL_USER / MYSQL_PASSWORD / MYSQL_DATABASE
 *
 * When neither is set the app runs on the bundled seed snapshot
 * (see src/server/data.ts) and write endpoints answer 503 — production
 * deployments must set DATABASE_URL.
 */

export class DatabaseNotConfiguredError extends Error {
  readonly code = "DATABASE_NOT_CONFIGURED";
  constructor() {
    super("Database is not configured (set DATABASE_URL or MYSQL_HOST).");
    this.name = "DatabaseNotConfiguredError";
  }
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim() || process.env.MYSQL_HOST?.trim());
}

function assertConfigured(): void {
  if (!isDatabaseConfigured()) throw new DatabaseNotConfiguredError();
}

type GlobalPool = { __ydjMysqlPool?: Pool };

function createPool(): Pool {
  const base = {
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: "utf8mb4" as const,
    // DATE/DATETIME columns as strings ("2025-02-26 12:00:00") — mapping.ts
    // is written for string dates and avoids timezone shifts.
    dateStrings: true,
  };
  const url = process.env.DATABASE_URL?.trim();
  if (url) return mysql.createPool({ ...base, uri: url });
  return mysql.createPool({
    ...base,
    host: process.env.MYSQL_HOST ?? "127.0.0.1",
    port: Number(process.env.MYSQL_PORT ?? 3306),
    user: process.env.MYSQL_USER ?? "root",
    password: process.env.MYSQL_PASSWORD ?? "",
    database: process.env.MYSQL_DATABASE ?? "yellow_djibouti",
  });
}

/** Lazily created singleton pool (survives HMR via globalThis in dev). */
export function getPool(): Pool {
  assertConfigured();
  const g = globalThis as GlobalPool;
  g.__ydjMysqlPool ??= createPool();
  return g.__ydjMysqlPool;
}

export async function query<T extends RowDataPacket[] = RowDataPacket[]>(
  sql: string,
  params: readonly unknown[] = [],
): Promise<T> {
  const pool = getPool();
  const [rows] = await pool.query<T>(sql, params as unknown[]);
  return rows;
}

export async function execute(
  sql: string,
  params: readonly unknown[] = [],
): Promise<ResultSetHeader> {
  const pool = getPool();
  const [result] = await pool.execute(sql, params as never[]);
  return result as ResultSetHeader;
}

/** Run fn inside a transaction; commits on success, rolls back on throw. */
export async function withTransaction<T>(
  fn: (connection: PoolConnection) => Promise<T>,
): Promise<T> {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await fn(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback().catch(() => undefined);
    throw error;
  } finally {
    connection.release();
  }
}

export async function pingDatabase(): Promise<void> {
  const connection = await getPool().getConnection();
  try {
    await connection.ping();
  } finally {
    connection.release();
  }
}
