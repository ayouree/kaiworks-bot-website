import { botApiBase, botAuthHeaders } from "@/lib/bot";

export const dynamic = "force-dynamic";

/** Cek apakah Express API bot bisa dijangkau dari server ini. */
export async function GET() {
  const url = botApiBase();
  try {
    const res = await fetch(`${url}/api/health`, {
      cache: "no-store",
      headers: botAuthHeaders(),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return Response.json({ online: false, url, status: res.status });
    const data = (await res.json().catch(() => null)) as { service?: string; status?: string } | null;
    return Response.json({
      online: true,
      url,
      service: data?.service ?? "KaiWorks API",
      status: data?.status ?? "online",
    });
  } catch {
    return Response.json({ online: false, url });
  }
}
