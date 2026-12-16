import type { Blueprint } from "./blueprint";
import * as fileStore from "./store-file";
import * as postgresStore from "./store-postgres";
import * as redisStore from "./store-redis";
import type { BuildInfo, BlueprintRecord, UpdatePatch } from "./store-types";

export type { BlueprintRecord, BuildInfo, UpdatePatch } from "./store-types";

/** Kontrak yang harus dipenuhi semua store. */
interface Store {
  listBlueprints(): Promise<BlueprintRecord[]>;
  getBlueprint(id: string): Promise<BlueprintRecord | null>;
  createBlueprint(blueprint: Blueprint, description?: string): Promise<BlueprintRecord>;
  updateBlueprint(id: string, patch: UpdatePatch): Promise<BlueprintRecord | null>;
  deleteBlueprint(id: string): Promise<boolean>;
  setLastBuild(id: string, build: BuildInfo): Promise<BlueprintRecord | null>;
}

/**
 * Memilih penyimpanan:
 * - REDIS_URL diatur → Redis (mis. Redis server di VPS/Railway, dll.)
 * - DATABASE_URL / POSTGRES_URL diatur → Postgres (deploy Vercel, Neon, Supabase, dll.)
 * - tidak diatur → file JSON lokal (./data) untuk pengembangan
 */
function impl(): Store {
  if (process.env.REDIS_URL) return redisStore;

  if (process.env.DATABASE_URL || process.env.POSTGRES_URL) return postgresStore;

  if (process.env.VERCEL) {
    throw new Error(
      "DATABASE_URL belum diset. Di Vercel, hubungkan database Postgres (Vercel Postgres/Neon/Supabase) atau set REDIS_URL.",
    );
  }

  return fileStore;
}

export async function listBlueprints() {
  return impl().listBlueprints();
}

export async function getBlueprint(id: string) {
  return impl().getBlueprint(id);
}

export async function createBlueprint(blueprint: Blueprint, description = "") {
  return impl().createBlueprint(blueprint, description);
}

export async function updateBlueprint(id: string, patch: UpdatePatch) {
  return impl().updateBlueprint(id, patch);
}

export async function deleteBlueprint(id: string) {
  return impl().deleteBlueprint(id);
}

export async function setLastBuild(id: string, build: BuildInfo) {
  return impl().setLastBuild(id, build);
}
