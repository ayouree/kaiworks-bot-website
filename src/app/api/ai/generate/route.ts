import { AiNotConfiguredError, generateBlueprint } from "@/lib/ai";
import { blueprintSchema, validateForBot } from "@/lib/blueprint";
import { templateFromPrompt } from "@/lib/templates";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as {
    prompt?: unknown;
    mode?: unknown;
    blueprint?: unknown;
  } | null;

  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) {
    return Response.json({ error: "Prompt wajib diisi." }, { status: 400 });
  }

  const mode = body?.mode === "refine" ? "refine" : "replace";
  const current = body?.blueprint ? blueprintSchema.safeParse(body.blueprint) : null;

  try {
    const result = await generateBlueprint(prompt, {
      mode,
      current: current?.success ? current.data : undefined,
    });
    return Response.json({ ...result, validation: validateForBot(result.blueprint) });
  } catch (error) {
    if (error instanceof AiNotConfiguredError) {
      const fallback = templateFromPrompt(prompt);
      return Response.json({
        blueprint: fallback.blueprint,
        source: "template",
        template: fallback.key,
        validation: validateForBot(fallback.blueprint),
        note: "AI belum dikonfigurasi (AI_API_KEY kosong), jadi saya memakai template terdekat.",
      });
    }
    const message = error instanceof Error ? error.message : "Gagal membuat blueprint.";
    return Response.json({ error: message }, { status: 502 });
  }
}
