"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import type { Blueprint } from "@/lib/blueprint";
import { getTemplate, TEMPLATES } from "@/lib/templates";
import { buttonPrimary, cn } from "@/lib/utils";

interface AiResponse {
  blueprint?: Blueprint;
  source?: string;
  note?: string;
  error?: string;
  validation?: string[];
}

const EXAMPLES = ["Server komunitas anime", "Kelas coding online", "Server clan MLBB", "Komunitas startup lokal"];

export function AiPanel({
  blueprint,
  onApply,
}: {
  blueprint: Blueprint;
  onApply: (blueprint: Blueprint) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<"replace" | "refine">("replace");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "warn" | "error"; text: string } | null>(null);

  const run = async () => {
    const p = prompt.trim();
    if (!p || busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: p, mode, blueprint: mode === "refine" ? blueprint : undefined }),
      });
      const data = (await res.json()) as AiResponse;
      if (!res.ok || !data.blueprint) throw new Error(data.error ?? "Gagal membuat blueprint.");
      onApply(data.blueprint);
      const issues = data.validation?.length ?? 0;
      setNotice(
        data.note
          ? { kind: "warn", text: data.note }
          : issues > 0
            ? { kind: "warn", text: `Blueprint dibuat, tapi ada ${issues} catatan validasi bot: ${data.validation?.slice(0, 2).join(" ")}` }
            : {
                kind: "ok",
                text: mode === "refine" ? "Blueprint diperbarui. Cek pratinjau lalu simpan." : "Blueprint baru dibuat. Cek pratinjau lalu simpan.",
              },
      );
      setPrompt("");
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Gagal membuat blueprint." });
    } finally {
      setBusy(false);
    }
  };

  const applyTemplate = (key: (typeof TEMPLATES)[number]["key"]) => {
    onApply(getTemplate(key));
    setNotice({ kind: "ok", text: "Template dimuat. Cek pratinjau lalu simpan." });
  };

  return (
    <div className="space-y-3">
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void run();
        }}
        rows={3}
        placeholder="Contoh: server komunitas gaming Mobile Legends dengan channel cari tim, event turnamen, dan area staf privat"
        className="w-full resize-y rounded-lg border border-white/8 bg-ink-900 px-3 py-2 text-[13px] leading-relaxed text-ink-100 outline-none transition-colors duration-150 placeholder:text-ink-400/70 focus:border-blurple/60 focus:ring-2 focus:ring-blurple/20"
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-lg border border-white/8 p-0.5">
          {(
            [
              { key: "replace", label: "Blueprint baru" },
              { key: "refine", label: "Perbaiki yang ini" },
            ] as const
          ).map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setMode(m.key)}
              className={cn(
                "h-6 rounded-md px-2 text-[11px] transition-colors duration-150",
                mode === m.key ? "bg-white/8 text-ink-100" : "text-ink-400 hover:text-ink-100",
              )}
            >
              {m.label}
            </button>
          ))}
        </div>

        <button type="button" onClick={() => void run()} disabled={busy || !prompt.trim()} className={cn(buttonPrimary, "ml-auto h-8 text-[12px]")}>
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          {busy ? "Membuat…" : "Buat dengan AI"}
        </button>
      </div>

      {notice && (
        <p
          className={cn(
            "flex items-start gap-1.5 font-mono text-[11px] leading-relaxed",
            notice.kind === "ok" && "text-dc-green",
            notice.kind === "warn" && "text-dc-yellow",
            notice.kind === "error" && "text-dc-red",
          )}
        >
          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-current" />
          {notice.text}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="font-mono text-[10px] text-ink-400">Contoh</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => setPrompt(ex)}
            className="text-[11px] text-ink-400 underline-offset-2 transition-colors duration-150 hover:text-ink-100 hover:underline"
          >
            {ex}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-white/8 pt-3">
        <span className="mr-1 font-mono text-[10px] text-ink-400">Template</span>
        {TEMPLATES.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => applyTemplate(t.key)}
            className="h-7 rounded-md border border-white/8 px-2 text-[11px] text-ink-300 transition-colors duration-150 hover:border-white/20 hover:text-ink-100"
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
