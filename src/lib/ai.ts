import { promises as fs } from "node:fs";
import path from "node:path";
import { normalizeBlueprint, type Blueprint } from "./blueprint";

/* ────────────────────────────────────────────────────────────────────
 * Generator blueprint dengan LLM (OpenAI-compatible chat completions)
 *
 * Panduan utama diambil dari prompts/kaiworks-blueprint.md
 * (salinan prompt.md milik KaiWorks Bot).
 * ──────────────────────────────────────────────────────────────────── */

export class AiNotConfiguredError extends Error {
  constructor() {
    super("AI_API_KEY belum diatur.");
    this.name = "AiNotConfiguredError";
  }
}

const PROMPT_FILE = path.join(process.cwd(), "prompts", "kaiworks-blueprint.md");

const FALLBACK_PROMPT = `Kamu adalah KaiWorks Blueprint Generator, perancang server Discord.

Balas HANYA dengan JSON valid berbentuk:
{ "version": 1, "server": { "name": "Nama Server" }, "roles": [ { "name": "Admin", "color": "#e74c3c", "permissions": ["Administrator"], "hoist": true, "mentionable": true } ], "categories": [ { "name": "INFORMASI", "channels": [ { "name": "pengumuman", "type": "text", "permissions": [ { "role": "@everyone", "allow": ["ViewChannel", "ReadMessageHistory"], "deny": ["SendMessages"] } ] }, { "name": "Lounge", "type": "voice" } ] } ] }

Aturan:
- version harus 1. type channel hanya "text" atau "voice".
- Maksimal 25 role, 30 kategori, 50 channel per kategori, 100 channel total.
- Jangan membuat role "@everyone" (boleh dipakai di permissions channel).
- role di channel.permissions harus ada di daftar roles atau "@everyone".
- Tiap role di satu channel maksimal satu kali; izin yang sama tidak boleh ada di allow dan deny.
- Izin yang valid: Administrator, ViewChannel, ManageChannels, ManageRoles, ManageGuild, SendMessages, SendMessagesInThreads, CreatePublicThreads, CreatePrivateThreads, ManageMessages, ManageThreads, EmbedLinks, AttachFiles, ReadMessageHistory, MentionEveryone, UseExternalEmojis, UseExternalStickers, Connect, Speak, MuteMembers, DeafenMembers, MoveMembers, KickMembers, BanMembers, ModerateMembers.
- Maksimal 3 role boleh memiliki izin sensitif (Administrator, ManageGuild, ManageRoles, ManageChannels, BanMembers, KickMembers, ModerateMembers).
- Nama role/kategori/channel unik (tidak peka huruf besar-kecil; channel unik per kategori).`;

const API_SUFFIX = `

---

## Instruksi API (tambahan)

Kamu dipanggil lewat API dari web studio KaiWorks.

- Balas HANYA dengan satu objek JSON blueprint. Tanpa markdown, tanpa penjelasan, tanpa file.
- Jangan menambah field di luar struktur yang dijelaskan di atas.
- Jika ada "Blueprint saat ini" dan permintaan perbaikan, pertahankan bagian yang sudah baik dan ubah hanya yang diminta.
- Nama channel teks: huruf kecil dengan tanda hubung. Channel suara boleh Title Case.
- Sesuaikan bahasa nama channel/kategori dengan bahasa permintaan pengguna.`;

let cachedBasePrompt: string | null = null;

async function basePrompt(): Promise<string> {
  if (cachedBasePrompt !== null) return cachedBasePrompt;
  try {
    cachedBasePrompt = await fs.readFile(PROMPT_FILE, "utf8");
  } catch {
    cachedBasePrompt = FALLBACK_PROMPT;
  }
  return cachedBasePrompt;
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

function config() {
  return {
    baseUrl: (process.env.AI_BASE_URL ?? "https://router.bangunweb.com/v1").replace(/\/+$/, ""),
    apiKey: process.env.AI_API_KEY,
    model: process.env.AI_MODEL ?? "bw-swift",
  };
}

async function callModel(messages: ChatMessage[], { jsonMode = true } = {}): Promise<string> {
  const { baseUrl, apiKey, model } = config();
  if (!apiKey) throw new AiNotConfiguredError();

  const body: Record<string, unknown> = { model, messages, temperature: 0.4 };
  if (jsonMode) body.response_format = { type: "json_object" };

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120_000),
  });

  // Sebagian provider menolak response_format; coba sekali tanpa itu.
  if (res.status === 400 && jsonMode) {
    return callModel(messages, { jsonMode: false });
  }

  if (!res.ok) {
    const detail = (await res.text()).slice(0, 300);
    throw new Error(`Layanan AI menolak permintaan (${res.status}). ${detail}`);
  }

  const data = (await res.json()) as { choices?: { message?: { content?: unknown } }[] };
  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("Layanan AI mengembalikan respons kosong.");
  }
  return content;
}

function extractJson(raw: string): unknown {
  const cleaned = raw.replace(/```(?:json)?/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Respons AI tidak mengandung objek JSON.");
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

export interface GenerateOptions {
  current?: Blueprint;
  mode?: "replace" | "refine";
}

export async function generateBlueprint(
  prompt: string,
  { current, mode = "replace" }: GenerateOptions = {},
): Promise<{ blueprint: Blueprint; source: "ai" }> {
  const userContent =
    mode === "refine" && current
      ? `Perbaiki blueprint berikut sesuai permintaan, pertahankan bagian yang sudah baik.\n\nPermintaan: ${prompt}\n\nBlueprint saat ini:\n${JSON.stringify(current, null, 2)}`
      : `Buat blueprint server Discord untuk: ${prompt}`;

  const messages: ChatMessage[] = [
    { role: "system", content: (await basePrompt()) + API_SUFFIX },
    { role: "user", content: userContent },
  ];

  let lastError = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const raw = await callModel(messages);
    try {
      const parsed = normalizeBlueprint(extractJson(raw));
      if (parsed.categories.length === 0) {
        throw new Error("Blueprint tidak memiliki kategori/channel.");
      }
      return { blueprint: parsed, source: "ai" };
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      messages.push(
        { role: "assistant", content: raw.slice(0, 4000) },
        {
          role: "user",
          content: `Output kamu tidak valid: ${lastError.slice(0, 400)}. Balas lagi HANYA dengan JSON valid sesuai bentuk yang diminta.`,
        },
      );
    }
  }

  throw new Error(`AI mengembalikan blueprint yang tidak valid. Coba lagi atau ubah prompt. (${lastError.slice(0, 200)})`);
}
