import "server-only";
import fs from "node:fs";
import path from "node:path";

interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  first<T = unknown>(colName?: string): Promise<T | null>;
  run(): Promise<unknown>;
}

interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
  exec(query: string): Promise<unknown>;
}

let tableEnsured = false;

async function getD1(): Promise<D1DatabaseLike | null> {
  try {
    // Dynamic import so local Next.js dev (without cloudflare:workers) never fails
    const mod = await import("cloudflare:workers");
    const env = (mod as unknown as { env?: { DB?: D1DatabaseLike } }).env;
    if (!env?.DB) return null;

    if (!tableEnsured) {
      await env.DB.exec(
        "CREATE TABLE IF NOT EXISTS tandem_state (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL);"
      );
      tableEnsured = true;
    }
    return env.DB;
  } catch {
    return null;
  }
}

const LOCAL_STATE_FILE = path.join(process.cwd(), ".local-tandem-kv.json");

function readLocalKv(): Record<string, string> {
  try {
    if (!fs.existsSync(LOCAL_STATE_FILE)) return {};
    return JSON.parse(fs.readFileSync(LOCAL_STATE_FILE, "utf8")) as Record<
      string,
      string
    >;
  } catch {
    return {};
  }
}

function writeLocalKv(data: Record<string, string>) {
  try {
    fs.writeFileSync(LOCAL_STATE_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Read-only filesystem fallback
  }
}

export async function loadPersistedState<T>(key: string): Promise<T | null> {
  const db = await getD1();
  if (db) {
    try {
      const row = await db
        .prepare("SELECT value FROM tandem_state WHERE key = ?")
        .bind(key)
        .first<{ value: string }>();
      if (!row?.value) return null;
      return JSON.parse(row.value) as T;
    } catch (err) {
      console.error("[D1] loadPersistedState error:", key, err);
      return null;
    }
  }

  const kv = readLocalKv();
  if (!kv[key]) return null;
  try {
    return JSON.parse(kv[key]) as T;
  } catch {
    return null;
  }
}

export async function savePersistedState<T>(
  key: string,
  value: T
): Promise<void> {
  const serialized = JSON.stringify(value);
  const now = new Date().toISOString();
  const db = await getD1();

  if (db) {
    try {
      await db
        .prepare(
          "INSERT INTO tandem_state (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at"
        )
        .bind(key, serialized, now)
        .run();
      return;
    } catch (err) {
      console.error("[D1] savePersistedState error:", key, err);
      return;
    }
  }

  const kv = readLocalKv();
  kv[key] = serialized;
  writeLocalKv(kv);
}
