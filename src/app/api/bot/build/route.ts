import { botApiBase, botAuthHeaders, type BotBuildResponse } from "@/lib/bot";
import { validateForBot } from "@/lib/blueprint";
import { getBlueprint, setLastBuild, type BuildInfo } from "@/lib/store";

export const dynamic = "force-dynamic";

function toIso(value: number | string | undefined, fallback: number): string {
  if (typeof value === "number") return new Date(value).toISOString();
  if (typeof value === "string") {
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  return new Date(fallback).toISOString();
}

/**
 * Kirim blueprint tersimpan ke Express API bot (POST /api/build).
 * Bot membalas buildCode yang nanti dipakai lewat /setup <kode> di Discord.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { id?: unknown } | null;
  const id = typeof body?.id === "string" ? body.id : "";
  if (!id) return Response.json({ success: false, error: "Kirim 'id' blueprint." }, { status: 400 });

  const record = await getBlueprint(id);
  if (!record) return Response.json({ success: false, error: "Blueprint tidak ditemukan." }, { status: 404 });

  /* Validasi lokal dulu, persis aturan bot, supaya errornya jelas. */
  const errors = validateForBot(record.blueprint);
  if (errors.length > 0) {
    return Response.json(
      { success: false, error: "Blueprint belum lolos validasi bot. Perbaiki dulu:", errors },
      { status: 400 },
    );
  }

  const base = botApiBase();
  let res: Response;
  try {
    res = await fetch(`${base}/api/build`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...botAuthHeaders() },
      body: JSON.stringify({ blueprint: record.blueprint }),
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    return Response.json(
      {
        success: false,
        error: `Tidak bisa menghubungi API bot di ${base}. Pastikan bot API berjalan (npm start di repo bot) dan BOT_API_URL benar.`,
      },
      { status: 502 },
    );
  }

  const data = (await res.json().catch(() => null)) as BotBuildResponse | null;

  if (!res.ok || !data?.success) {
    return Response.json(
      {
        success: false,
        error: data?.error ?? `API bot menolak permintaan (${res.status}).`,
        errors: data?.errors ?? [],
        warnings: data?.warnings ?? [],
      },
      { status: 400 },
    );
  }

  const now = Date.now();
  const build: BuildInfo = {
    buildCode: String(data.buildCode),
    createdAt: toIso(data.createdAt, now),
    expiresAt: toIso(data.expiresAt, now + 60 * 60 * 1000),
    stats: data.stats,
    warnings: Array.isArray(data.warnings)
      ? data.warnings.map((w) => (typeof w === "string" ? w : ((w as { message?: string })?.message ?? ""))).filter(Boolean)
      : [],
  };

  await setLastBuild(id, build);
  return Response.json({ success: true, build });
}
