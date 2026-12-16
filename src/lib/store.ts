import type { Blueprint } from "./blueprint";
import * as fileStore from "./store-file";
import * as postgresStore from "./store-postgres";
import type { BuildInfo, UpdatePatch } from "./store-types";

export type { BlueprintRecord, BuildInfo, UpdatePatch } from "./store-types";

/**
 * Memilih penyimpanan:
 * - DATABASE_URL / POSTGRES_URL diatur → Postgres (deploy Vercel, Neon, Supabase, dll.)
 * - tidak diatur → file JSON lokal (./data) untuk pengembangan
 */
function impl(): typeof fileStore {
  if (process.env.DATABASE_URL || process.env.POSTGRES_URL) return postgresStore;

  if (process.env.VERCEL) {
    throw new Error(
      "DATABASE_URL belum diatur. Di Vercel, hubungkan database Postgres (Vercel Postgres/Neon/Supabase) lalu set DATABASE_URL.",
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
