import crypto from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { blueprintSchema, type Blueprint } from "./blueprint";
import type { BlueprintRecord, BuildInfo, UpdatePatch } from "./store-types";

/* ────────────────────────────────────────────────────────────────────
 * Penyimpanan file JSON untuk pengembangan lokal.
 * Tidak cocok untuk serverless (Vercel): pakai store-postgres.ts.
 * ──────────────────────────────────────────────────────────────────── */

const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(process.cwd(), "data");
const BLUEPRINTS_FILE = path.join(DATA_DIR, "blueprints.json");

/* Antrian sederhana agar baca-ubah-tulis file tidak saling menimpa. */
let queue: Promise<unknown> = Promise.resolve();
function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = queue.then(fn, fn);
  queue = next.catch(() => undefined);
  return next;
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, value: unknown): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(value, null, 2), "utf8");
  await fs.rename(tmp, file);
}

export function normalizeRecord(raw: unknown): BlueprintRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== "string") return null;
  const parsed = blueprintSchema.safeParse(r.blueprint);
  if (!parsed.success) return null;
  const now = new Date().toISOString();

  let lastBuild: BuildInfo | undefined;
  const b = r.lastBuild as Record<string, unknown> | undefined;
  if (b && typeof b.buildCode === "string" && typeof b.expiresAt === "string") {
    lastBuild = {
      buildCode: b.buildCode,
      createdAt: typeof b.createdAt === "string" ? b.createdAt : now,
      expiresAt: b.expiresAt,
      stats: b.stats,
      warnings: Array.isArray(b.warnings) ? b.warnings.filter((w): w is string => typeof w === "string") : [],
    };
  }

  return {
    id: r.id,
    description: typeof r.description === "string" ? r.description : "",
    blueprint: parsed.data,
    createdAt: typeof r.createdAt === "string" ? r.createdAt : now,
    updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : now,
    lastBuild,
  };
}

async function readRecords(): Promise<BlueprintRecord[]> {
  const raw = await readJson<unknown>(BLUEPRINTS_FILE, []);
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizeRecord).filter((r): r is BlueprintRecord => r !== null);
}

async function writeRecords(records: BlueprintRecord[]): Promise<void> {
  await writeJson(BLUEPRINTS_FILE, records);
}

export async function listBlueprints(): Promise<BlueprintRecord[]> {
  const records = await readRecords();
  return records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getBlueprint(id: string): Promise<BlueprintRecord | null> {
  const records = await readRecords();
  return records.find((r) => r.id === id) ?? null;
}

export async function createBlueprint(blueprint: Blueprint, description = ""): Promise<BlueprintRecord> {
  return withLock(async () => {
    const records = await readRecords();
    const now = new Date().toISOString();
    const record: BlueprintRecord = {
      id: crypto.randomUUID(),
      description: description.slice(0, 500),
      blueprint: blueprintSchema.parse(blueprint),
      createdAt: now,
      updatedAt: now,
    };
    records.push(record);
    await writeRecords(records);
    return record;
  });
}

export async function updateBlueprint(id: string, patch: UpdatePatch): Promise<BlueprintRecord | null> {
  return withLock(async () => {
    const records = await readRecords();
    const index = records.findIndex((r) => r.id === id);
    if (index === -1) return null;
    const current = records[index];
    records[index] = {
      ...current,
      blueprint: patch.blueprint ? blueprintSchema.parse(patch.blueprint) : current.blueprint,
      description: typeof patch.description === "string" ? patch.description.slice(0, 500) : current.description,
      updatedAt: new Date().toISOString(),
    };
    await writeRecords(records);
    return records[index];
  });
}

export async function deleteBlueprint(id: string): Promise<boolean> {
  return withLock(async () => {
    const records = await readRecords();
    const next = records.filter((r) => r.id !== id);
    if (next.length === records.length) return false;
    await writeRecords(next);
    return true;
  });
}

export async function setLastBuild(id: string, build: BuildInfo): Promise<BlueprintRecord | null> {
  return withLock(async () => {
    const records = await readRecords();
    const index = records.findIndex((r) => r.id === id);
    if (index === -1) return null;
    records[index] = { ...records[index], lastBuild: build };
    await writeRecords(records);
    return records[index];
  });
}
