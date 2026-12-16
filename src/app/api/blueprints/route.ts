import { normalizeBlueprint, validateForBot } from "@/lib/blueprint";
import { createBlueprint, listBlueprints } from "@/lib/store";
import { getTemplate, TEMPLATES, type TemplateKey } from "@/lib/templates";

export const dynamic = "force-dynamic";

function summarize(r: Awaited<ReturnType<typeof listBlueprints>>[number]) {
  const channels = r.blueprint.categories.reduce((n, c) => n + c.channels.length, 0);
  return {
    id: r.id,
    name: r.blueprint.server.name,
    description: r.description,
    roles: r.blueprint.roles.length,
    categories: r.blueprint.categories.length,
    channels,
    updatedAt: r.updatedAt,
    createdAt: r.createdAt,
    lastBuild: r.lastBuild,
  };
}

export async function GET() {
  const records = await listBlueprints();
  return Response.json({ blueprints: records.map(summarize) });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as {
    blueprint?: unknown;
    template?: string;
    name?: string;
    description?: string;
  } | null;

  let blueprint = null;
  let description = typeof body?.description === "string" ? body.description : "";

  if (body?.template) {
    const key = body.template as TemplateKey;
    const meta = TEMPLATES.find((t) => t.key === key);
    if (!meta) return Response.json({ error: "Template tidak dikenal." }, { status: 400 });
    blueprint = getTemplate(key);
    if (!description) description = meta.description;
  } else if (body?.blueprint) {
    try {
      blueprint = normalizeBlueprint(body.blueprint);
    } catch {
      return Response.json({ error: "Blueprint tidak valid." }, { status: 400 });
    }
  }

  if (!blueprint) {
    return Response.json(
      { error: "Kirim 'blueprint' (JSON) atau 'template' (gaming|study|startup|creator|community)." },
      { status: 400 },
    );
  }

  if (typeof body?.name === "string" && body.name.trim()) {
    blueprint = { ...blueprint, server: { name: body.name.trim().slice(0, 100) } };
  }

  const record = await createBlueprint(blueprint, description);
  return Response.json({ record, validation: validateForBot(record.blueprint) }, { status: 201 });
}
