import { botApiBase, botAuthHeaders } from "@/lib/bot";

export const dynamic = "force-dynamic";

/**
 * Proxy cek status Build Code ke API bot.
 * Alamat API tidak dikirim ke browser; hanya hasilnya.
 */
export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code")?.trim() ?? "";
  if (!code) return Response.json({ error: "Parameter code wajib diisi." }, { status: 400 });

  try {
    const res = await fetch(`${botApiBase()}/api/build/${encodeURIComponent(code)}/status`, {
      cache: "no-store",
      headers: botAuthHeaders(),
      signal: AbortSignal.timeout(5000),
    });
    const data = (await res.json().catch(() => null)) as
      | { success?: boolean; exists?: boolean; expiresAt?: number | null; error?: string }
      | null;

    if (!res.ok) {
      return Response.json({ error: data?.error ?? "Gagal mengecek Build Code." }, { status: res.status });
    }

    return Response.json({ exists: Boolean(data?.exists), expiresAt: data?.expiresAt ?? null });
  } catch {
    return Response.json({ error: "Tidak bisa menghubungi API bot." }, { status: 502 });
  }
}
