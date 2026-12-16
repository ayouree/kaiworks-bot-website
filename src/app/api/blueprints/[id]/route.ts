import { normalizeBlueprint, validateForBot } from "@/lib/blueprint";
import { deleteBlueprint, getBlueprint, updateBlueprint } from "@/lib/store";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  const record = await getBlueprint(id);
  if (!record) return Response.json({ error: "Blueprint tidak ditemukan." }, { status: 404 });
  return Response.json({ record, validation: validateForBot(record.blueprint) });
}

export async function PUT(req: Request, { params }: Params) {
  const { id } = await params;
  const body = (await req.json().catch(() => null)) as {
    blueprint?: unknown;
    description?: unknown;
  } | null;

  const patch: { blueprint?: ReturnType<typeof normalizeBlueprint>; description?: string } = {};
  if (body?.blueprint !== undefined) {
    try {
      patch.blueprint = normalizeBlueprint(body.blueprint);
    } catch {
      return Response.json({ error: "Blueprint tidak valid." }, { status: 400 });
    }
  }
  if (typeof body?.description === "string") patch.description = body.description;

  if (!patch.blueprint && patch.description === undefined) {
    return Response.json({ error: "Kirim 'blueprint' atau 'description'." }, { status: 400 });
  }

  const record = await updateBlueprint(id, patch);
  if (!record) return Response.json({ error: "Blueprint tidak ditemukan." }, { status: 404 });
  return Response.json({ record, validation: validateForBot(record.blueprint) });
}

export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  const deleted = await deleteBlueprint(id);
  if (!deleted) return Response.json({ error: "Blueprint tidak ditemukan." }, { status: 404 });
  return Response.json({ ok: true });
}
