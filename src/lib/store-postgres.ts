import crypto from "node:crypto";
import postgres from "postgres";
import { blueprintSchema, type Blueprint } from "./blueprint";
import type { BlueprintRecord, BuildInfo, UpdatePatch } from "./store-types";

/* ────────────────────────────────────────────────────────────────────
 * Penyimpanan Postgres untuk deploy (Vercel / Neon / Supabase / dll).
 * Aktif otomatis bila ada connection string Postgres di environment.
 * ──────────────────────────────────────────────────────────────────── */

/**
 * Connection string Postgres dari nama env yang biasa dipasang integrasi:
 * - DATABASE_URL / POSTGRES_URL (umum, Neon, Vercel Postgres)
 * - DATABASE_URL_POSTGRES_URL / ..._PRISMA_URL (Supabase di Vercel dengan prefix)
 * - versi NON_POOLING sebagai cadangan
 * Pooler dipakai lebih dulu (lebih aman untuk serverless).
 */
export function databaseUrl(): string | undefined {
  return (
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL ??
    process.env.DATABASE_URL_POSTGRES_URL ??
    process.env.DATABASE_URL_POSTGRES_PRISMA_URL ??
    process.env.POSTGRES_PRISMA_URL ??
    process.env.DATABASE_URL_POSTGRES_URL_NON_POOLING ??
    process.env.POSTGRES_URL_NON_POOLING
  );
}

let client: ReturnType<typeof postgres> | null = null;

function db(): ReturnType<typeof postgres> {
  if (!client) {
    const url = databaseUrl();
    if (!url) throw new Error("Connection string Postgres belum diatur (DATABASE_URL).");
    client = postgres(url, {
      // Aman untuk connection pooler (Neon/PgBouncer) dan serverless.
      prepare: false,
      max: 5,
      idle_timeout: 20,
      connect_timeout: 10,
      ssl: process.env.DATABASE_SSL === "disable" ? false : "require",
    });
  }
  return client;
}

let ready: Promise<void> | null = null;

/** Buat tabel sekali per instance (aman dipanggil berkali-kali). */
function init(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      await db()`
        CREATE TABLE IF NOT EXISTS blueprints (
          id text PRIMARY KEY,
          description text NOT NULL DEFAULT '',
          blueprint jsonb NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now(),
          last_build jsonb
        )
      `;
    })().catch((error) => {
      ready = null;
      throw error;
    });
  }
  return ready;
}

interface Row {
  id: string;
  description: string | null;
  blueprint: unknown;
  created_at: Date | string;
  updated_at: Date | string;
  last_build: BuildInfo | null;
}

function iso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

/** Sebagian driver/pooler mengembalikan jsonb sebagai string; terima keduanya. */
function asObject(value: unknown): unknown {
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }
  return value;
}

function toRecord(row: Row): BlueprintRecord | null {
  const parsed = blueprintSchema.safeParse(asObject(row.blueprint));
  if (!parsed.success) return null;
  const rawBuild = asObject(row.last_build) as BuildInfo | null;
  const lastBuild =
    rawBuild && typeof rawBuild === "object" && typeof rawBuild.buildCode === "string" ? rawBuild : undefined;
  return {
    id: row.id,
    description: row.description ?? "",
    blueprint: parsed.data,
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
    lastBuild,
  };
}

export async function listBlueprints(): Promise<BlueprintRecord[]> {
  await init();
  const rows = (await db()`SELECT * FROM blueprints ORDER BY updated_at DESC`) as unknown as Row[];
  return rows.map(toRecord).filter((r): r is BlueprintRecord => r !== null);
}

export async function getBlueprint(id: string): Promise<BlueprintRecord | null> {
  await init();
  const rows = (await db()`SELECT * FROM blueprints WHERE id = ${id} LIMIT 1`) as unknown as Row[];
  return rows.length > 0 ? toRecord(rows[0]) : null;
}

export async function createBlueprint(blueprint: Blueprint, description = ""): Promise<BlueprintRecord> {
  await init();
  const parsed = blueprintSchema.parse(blueprint);
  const rows = (await db()`
    INSERT INTO blueprints (id, description, blueprint)
    VALUES (${crypto.randomUUID()}, ${description.slice(0, 500)}, ${JSON.stringify(parsed)}::jsonb)
    RETURNING *
  `) as unknown as Row[];
  const record = rows.length > 0 ? toRecord(rows[0]) : null;
  if (!record) throw new Error("Gagal menyimpan blueprint ke database.");
  return record;
}

export async function updateBlueprint(id: string, patch: UpdatePatch): Promise<BlueprintRecord | null> {
  await init();
  const current = await getBlueprint(id);
  if (!current) return null;

  const nextBlueprint = patch.blueprint ? blueprintSchema.parse(patch.blueprint) : current.blueprint;
  const nextDescription =
    typeof patch.description === "string" ? patch.description.slice(0, 500) : current.description;

  const rows = (await db()`
    UPDATE blueprints
    SET blueprint = ${JSON.stringify(nextBlueprint)}::jsonb,
        description = ${nextDescription},
        updated_at = now()
    WHERE id = ${id}
    RETURNING *
  `) as unknown as Row[];

  return rows.length > 0 ? toRecord(rows[0]) : null;
}

export async function deleteBlueprint(id: string): Promise<boolean> {
  await init();
  const result = await db()`DELETE FROM blueprints WHERE id = ${id}`;
  return result.count > 0;
}

export async function setLastBuild(id: string, build: BuildInfo): Promise<BlueprintRecord | null> {
  await init();
  const rows = (await db()`
    UPDATE blueprints
    SET last_build = ${JSON.stringify(build)}::jsonb
    WHERE id = ${id}
    RETURNING *
  `) as unknown as Row[];
  return rows.length > 0 ? toRecord(rows[0]) : null;
}
