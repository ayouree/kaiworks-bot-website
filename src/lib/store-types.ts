import type { Blueprint } from "./blueprint";

export interface BuildInfo {
  buildCode: string;
  createdAt: string;
  expiresAt: string;
  stats?: unknown;
  warnings?: string[];
}

export interface BlueprintRecord {
  id: string;
  /** Catatan web-only; tidak ikut dikirim ke bot. */
  description: string;
  blueprint: Blueprint;
  createdAt: string;
  updatedAt: string;
  lastBuild?: BuildInfo;
}

export interface UpdatePatch {
  blueprint?: Blueprint;
  description?: string;
}
