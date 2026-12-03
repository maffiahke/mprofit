import { neon, NeonQueryFunction } from '@neondatabase/serverless';

/**
 * Neon Postgres access for production (Vercel serverless).
 *
 * When DATABASE_URL is set (production), all persistent state — the admin
 * dashboard data and the admin auth state — is stored in Postgres. When it is
 * absent (local dev / preview), the app keeps its in-memory behaviour, so
 * nothing breaks during development or on a fresh clone.
 */

export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim());
}

export function getSql(): NeonQueryFunction<false, false> | null {
  if (!hasDatabase()) return null;
  return neon(process.env.DATABASE_URL as string);
}

const globalForSchema = globalThis as unknown as {
  __mt5SchemaReady?: Promise<void>;
};

async function createSchema(sql: NeonQueryFunction<false, false>): Promise<void> {
  // Single-document store: the admin dashboard payload is small (dozens of
  // records) and every API route loads/mutates/saves the whole document, so a
  // JSONB row keeps reads/writes atomic and the API logic unchanged.
  await sql`
    CREATE TABLE IF NOT EXISTS admin_state (
      id SMALLINT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS admin_auth (
      id SMALLINT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
}

export function ensureSchema(): Promise<void> {
  if (!globalForSchema.__mt5SchemaReady) {
    const sql = getSql();
    if (!sql) return Promise.resolve();
    globalForSchema.__mt5SchemaReady = createSchema(sql).catch((err) => {
      globalForSchema.__mt5SchemaReady = undefined;
      throw err;
    });
  }
  return globalForSchema.__mt5SchemaReady;
}

export async function loadDashboardDoc(): Promise<unknown | null> {
  const sql = getSql();
  if (!sql) return null;
  await ensureSchema();
  const rows = await sql`SELECT data FROM admin_state WHERE id = 1 LIMIT 1`;
  return rows.length > 0 ? (rows[0].data as unknown) : null;
}

export async function saveDashboardDoc(data: unknown): Promise<void> {
  const sql = getSql();
  if (!sql) return;
  await ensureSchema();
  await sql`
    INSERT INTO admin_state (id, data, updated_at)
    VALUES (1, ${JSON.stringify(data)}::jsonb, now())
    ON CONFLICT (id) DO UPDATE
    SET data = EXCLUDED.data, updated_at = now()
  `;
}

export async function loadAuthDoc(): Promise<unknown | null> {
  const sql = getSql();
  if (!sql) return null;
  await ensureSchema();
  const rows = await sql`SELECT data FROM admin_auth WHERE id = 1 LIMIT 1`;
  return rows.length > 0 ? (rows[0].data as unknown) : null;
}

export async function saveAuthDoc(data: unknown): Promise<void> {
  const sql = getSql();
  if (!sql) return;
  await ensureSchema();
  await sql`
    INSERT INTO admin_auth (id, data, updated_at)
    VALUES (1, ${JSON.stringify(data)}::jsonb, now())
    ON CONFLICT (id) DO UPDATE
    SET data = EXCLUDED.data, updated_at = now()
  `;
}
