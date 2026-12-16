import crypto from "node:crypto";
import Redis from "ioredis";
import { blueprintSchema, type Blueprint } from "./blueprint";
import { normalizeRecord } from "./store-file";
import type { BlueprintRecord, BuildInfo, UpdatePatch } from "./store-types";

/* ────────────────────────────────────────────────────────────────────
 * Penyimpanan Redis untuk deploy (Vercel, Railway, dll.) dan untuk
 * penggunaan lokal dengan Redis server (mis. REDIS_URL=redis://...).
 *
 * Data model (sederhana, satu record = satu key):
 * - `blueprint:ids`  → Redis set berisi semua id blueprint
 * - `blueprint:<id>` → JSON string berisi satu BlueprintRecord
 * ──────────────────────────────────────────────────────────────────── */

const IDS_KEY = "blueprint:ids";
const keyFor = (id: string) => `blueprint:${id}`;

type RedisClient = InstanceType<typeof Redis>;

let client: RedisClient | null = null;

function getClient(): RedisClient {
  if (!client) {
    const url = process.env.REDIS_URL ?? "redis://127.0.0.1:6379";
    client = new Redis(url);
  }
  return client;
}

/* Antrian sederhana agar operasi baca-ubah-tulis tidak saling menimpa. */
let queue: Promise<unknown> = Promise.resolve();
function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = queue.then(fn, fn);
  queue = next.catch(() => undefined);
  return next;
}

async function readRecord(id: string): Promise<BlueprintRecord | null> {
  const raw = await getClient().get(keyFor(id));
  if (raw === null) return null;
  try {
    return normalizeRecord(JSON.parse(raw));
  } catch {
    return null;
  }
}

/* ────────────────────────────────────────────────────────────────────
 * Interface sama dengan store-file.ts / store-postgres.ts
 * ──────────────────────────────────────────────────────────────────── */

export async function listBlueprints(): Promise<BlueprintRecord[]> {
  const client = getClient();
  const ids = await client.smembers(IDS_KEY);
  const records: BlueprintRecord[] = [];
  for (const id of ids) {
    const record = await readRecord(id);
    if (record) records.push(record);
  }
  return records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getBlueprint(id: string): Promise<BlueprintRecord | null> {
  return readRecord(id);
}

export async function createBlueprint(blueprint: Blueprint, description = ""): Promise<BlueprintRecord> {
  return withLock(async () => {
    const parsed = blueprintSchema.parse(blueprint);
    const now = new Date().toISOString();
    const record: BlueprintRecord = {
      id: crypto.randomUUID(),
      description: description.slice(0, 500),
      blueprint: parsed,
      createdAt: now,
      updatedAt: now,
    };
    const client = getClient();
    await client.set(keyFor(record.id), JSON.stringify(record));
    await client.sadd(IDS_KEY, record.id);
    return record;
  });
}

export async function updateBlueprint(id: string, patch: UpdatePatch): Promise<BlueprintRecord | null> {
  return withLock(async () => {
    const current = await readRecord(id);
    if (!current) return null;
    const next: BlueprintRecord = {
      ...current,
      blueprint: patch.blueprint ? blueprintSchema.parse(patch.blueprint) : current.blueprint,
      description: typeof patch.description === "string" ? patch.description.slice(0, 500) : current.description,
      updatedAt: new Date().toISOString(),
    };
    const client = getClient();
    await client.set(keyFor(id), JSON.stringify(next));
    return next;
  });
}

export async function deleteBlueprint(id: string): Promise<boolean> {
  return withLock(async () => {
    const raw = await getClient().get(keyFor(id));
    if (raw === null) return false;
    const client = getClient();
    await client.del(keyFor(id));
    await client.srem(IDS_KEY, id);
    return true;
  });
}

export async function setLastBuild(id: string, build: BuildInfo): Promise<BlueprintRecord | null> {
  return withLock(async () => {
    const current = await readRecord(id);
    if (!current) return null;
    const next: BlueprintRecord = { ...current, lastBuild: build };
    const client = getClient();
    await client.set(keyFor(id), JSON.stringify(next));
    return next;
  });
}
