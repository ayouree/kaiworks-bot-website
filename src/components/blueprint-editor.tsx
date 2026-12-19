"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  Check,
  Clock,
  Loader2,
  Save,
  Send,
  Upload,
} from "lucide-react";
import { blueprintStats, normalizeBlueprint, type Blueprint } from "@/lib/blueprint";
import type { BuildInfo } from "@/lib/store";
import { buttonGhost, buttonPrimary, cn, inputClass } from "@/lib/utils";
import { BlueprintPreview } from "@/components/blueprint-preview";
import { BotHealthBadge, useBotHealth } from "@/components/bot-health";
import { Section } from "@/components/ui";
import { AiPanel } from "@/components/editor/ai-panel";
import { ChannelsSection } from "@/components/editor/channels-section";
import { RolesSection } from "@/components/editor/roles-section";

interface EditorProps {
  id: string;
  initial: Blueprint;
  initialDescription: string;
  lastBuild?: BuildInfo;
}

export function BlueprintEditor({ id, initial, initialDescription, lastBuild: initialBuild }: EditorProps) {
  const router = useRouter();
  const [blueprint, setBlueprint] = useState<Blueprint>(initial);
  const [description, setDescription] = useState(initialDescription);
  const [saved, setSaved] = useState({ blueprint: initial, description: initialDescription });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const [lastBuild, setLastBuild] = useState<BuildInfo | undefined>(initialBuild);
  const [building, setBuilding] = useState(false);
  const [buildError, setBuildError] = useState<{ text: string; errors: string[] } | null>(null);
  const [codeStatus, setCodeStatus] = useState<"unknown" | "checking" | "active" | "used" | "expired">("unknown");
  const { health } = useBotHealth();

  /* Cek keberadaan Build Code tiap 1 menit; berhenti saat kode tidak ada lagi. */
  useEffect(() => {
    const code = lastBuild?.buildCode;
    if (!code) {
      setCodeStatus("unknown");
      return;
    }

    const expiresAt = lastBuild?.expiresAt ? new Date(lastBuild.expiresAt).getTime() : 0;
    let stopped = false;
    let timer: ReturnType<typeof setInterval> | undefined;

    const checkStatus = async () => {
      try {
        const res = await fetch(`/api/bot/build-status?code=${encodeURIComponent(code)}`, { cache: "no-store" });
        const data = (await res.json()) as { exists?: boolean };
        if (stopped) return;

        if (res.ok && data.exists === false) {
          setCodeStatus(expiresAt && expiresAt < Date.now() ? "expired" : "used");
          if (timer) clearInterval(timer);
          return;
        }

        if (res.ok && data.exists === true) setCodeStatus("active");
      } catch {
        /* jaringan bermasalah: coba lagi pada interval berikutnya */
      }
    };

    setCodeStatus("checking");
    void checkStatus();
    timer = setInterval(() => void checkStatus(), 60_000);

    return () => {
      stopped = true;
      if (timer) clearInterval(timer);
    };
  }, [lastBuild?.buildCode, lastBuild?.expiresAt]);

  const stats = blueprintStats(blueprint);
  const dirty =
    JSON.stringify(blueprint) !== JSON.stringify(saved.blueprint) || description !== saved.description;

  const save = async ({ silent = false } = {}): Promise<boolean> => {
    if (!blueprint.server.name.trim()) {
      setMessage({ kind: "error", text: "Nama server tidak boleh kosong." });
      return false;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/blueprints/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blueprint, description }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal menyimpan blueprint.");
      setBlueprint(data.record.blueprint);
      setDescription(data.record.description);
      setSaved({ blueprint: data.record.blueprint, description: data.record.description });
      if (!silent) setMessage({ kind: "ok", text: "Blueprint tersimpan" });
      router.refresh();
      return true;
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "Gagal menyimpan." });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const build = async () => {
    setBuildError(null);
    const ok = await save({ silent: true });
    if (!ok) return;
    setBuilding(true);
    try {
      const res = await fetch("/api/bot/build", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setBuildError({
          text: data.error ?? "Gagal membuat build code.",
          errors: Array.isArray(data.errors) ? data.errors.map(errorMessage) : [],
        });
      } else {
        setLastBuild(data.build);
        setMessage({ kind: "ok", text: `Build code ${data.build.buildCode} dibuat` });
        router.refresh();
      }
    } catch {
      setBuildError({ text: "Tidak bisa menghubungi server web.", errors: [] });
    } finally {
      setBuilding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <Link href="/" className="inline-flex items-center gap-1 text-[12px] text-ink-400 transition-colors duration-150 hover:text-ink-100">
            <ArrowLeft className="h-3 w-3" /> Blueprint
          </Link>
          <input
            value={blueprint.server.name}
            onChange={(e) => setBlueprint({ ...blueprint, server: { name: e.target.value } })}
            maxLength={100}
            className="mt-2 block w-full max-w-xl bg-transparent text-[26px] font-medium tracking-tight text-ink-100 outline-none placeholder:text-ink-400 sm:text-[30px]"
            placeholder="Nama server"
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
            className="mt-1 block w-full max-w-xl bg-transparent text-[13px] text-ink-400 outline-none placeholder:text-ink-400/60"
            placeholder="Deskripsi singkat (opsional, hanya tersimpan di web)"
          />
          <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[11px] text-ink-400">
            <span>{stats.roles} role</span>
            <span className="text-ink-600">·</span>
            <span>{stats.categories} kategori</span>
            <span className="text-ink-600">·</span>
            <span>{stats.totalChannels} channel</span>
            {dirty && <span className="text-dc-yellow">· belum disimpan</span>}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          {dirty ? (
            <button type="button" onClick={() => void save()} disabled={saving} className={buttonPrimary}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Simpan
            </button>
          ) : (
            <span className="inline-flex h-9 items-center gap-1.5 px-1 font-mono text-[11px] text-ink-400">
              <Check className="h-3.5 w-3.5 text-dc-green" /> tersimpan
            </span>
          )}
          {message && (
            <span className={cn("max-w-xs text-right font-mono text-[11px]", message.kind === "ok" ? "text-dc-green" : "text-dc-red")}>
              {message.text}
            </span>
          )}
        </div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
        {/* Kolom editor */}
        <div className="min-w-0 space-y-3">
          <Section
            title="Kirim ke bot"
            subtitle="Blueprint disimpan, divalidasi, lalu dibuatkan build code oleh API bot."
          >
            <div className="flex flex-wrap items-center gap-2">
              <BotHealthBadge health={health} />
              <button
                type="button"
                onClick={() => void build()}
                disabled={building || health.state === "offline"}
                className={cn(buttonPrimary, "ml-auto h-8 text-[12px]")}
                title={health.state === "offline" ? "API bot tidak terjangkau" : "Simpan lalu buat build code"}
              >
                {building ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                {building ? "Mengirim…" : "Simpan & kirim"}
              </button>
            </div>

            {buildError && (
              <div className="mt-3 rounded-md border border-dc-red/20 bg-dc-red/[0.06] p-2.5 text-[12px] text-dc-red">
                <p className="flex items-start gap-1.5">
                  <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" /> {buildError.text}
                </p>
                {buildError.errors.length > 0 && (
                  <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[11px]">
                    {buildError.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {lastBuild && (
              <div className="mt-3 rounded-lg border border-white/8 bg-ink-900 p-3">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-ink-400">
                  <span>Build code</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {codeStatus === "used" ? (
                      <span className="text-dc-red">kode tersebut sudah terpakai</span>
                    ) : codeStatus === "expired" || new Date(lastBuild.expiresAt).getTime() < Date.now() ? (
                      "kedaluwarsa"
                    ) : (
                      `berlaku sampai ${formatTime(lastBuild.expiresAt)}`
                    )}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <code
                    className={cn(
                      "font-mono text-[20px] font-semibold tracking-[0.04em]",
                      codeStatus === "used" ? "text-ink-400 line-through" : "text-ink-100",
                    )}
                  >
                    {lastBuild.buildCode}
                  </code>
                </div>
                {codeStatus === "used" ? (
                  <p className="mt-2 text-[12px] leading-relaxed text-ink-400">
                    Kode ini sudah dipakai di Discord, jadi tidak bisa dipakai lagi.
                  </p>
                ) : (
                  <p className="mt-2 text-[12px] leading-relaxed text-ink-300">
                    Buka Discord, lalu jalankan{" "}
                    <code className="rounded bg-white/8 px-1 py-0.5 font-mono text-[11px] text-ink-100">
                      /setup {lastBuild.buildCode}
                    </code>{" "}
                    di server tujuan.
                  </p>
                )}
                {lastBuild.warnings && lastBuild.warnings.length > 0 && (
                  <ul className="mt-2 space-y-0.5 border-t border-white/8 pt-2 text-[11px] leading-relaxed text-ink-400">
                    {lastBuild.warnings.map((w, i) => (
                      <li key={i} className="flex gap-1.5">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-dc-yellow/80" />
                        {w}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </Section>

          <Section title="Asisten AI" subtitle="Panduan AI memakai prompt.md milik KaiWorks Bot.">
            <AiPanel blueprint={blueprint} onApply={(bp) => setBlueprint(bp)} />
          </Section>

          <Section title="Role" subtitle="Urutan atas ke bawah menentukan hierarki role.">
            <RolesSection roles={blueprint.roles} onChange={(roles) => setBlueprint({ ...blueprint, roles })} />
          </Section>

          <Section title="Kategori & channel" subtitle="Channel teks dan suara, lengkap dengan izin khusus per role.">
            <ChannelsSection
              categories={blueprint.categories}
              roleNames={blueprint.roles.map((r) => r.name)}
              onChange={(categories) => setBlueprint({ ...blueprint, categories })}
            />
          </Section>

          <Section title="Impor JSON" subtitle="Tempel blueprint (format bot) untuk menggantikan isi editor.">
            <ImportSection onImport={(bp) => setBlueprint(bp)} />
          </Section>
        </div>

        {/* Kolom pratinjau */}
        <div className="min-w-0 xl:sticky xl:top-20">
          <BlueprintPreview blueprint={blueprint} description={description} />
        </div>
      </div>
    </div>
  );
}

/* ── Sub-komponen ──────────────────────────────────────────────────── */

function ImportSection({ onImport }: { onImport: (bp: Blueprint) => void }) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const importJson = () => {
    try {
      const parsed = JSON.parse(text);
      const bp = normalizeBlueprint(parsed);
      onImport(bp);
      setText("");
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "JSON tidak valid.");
    }
  };

  return (
    <div className="space-y-2">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        placeholder='{ "version": 1, "server": { "name": "..." }, "roles": [], "categories": [] }'
        className={cn(inputClass, "h-auto resize-y py-2 font-mono text-[11px] leading-relaxed")}
      />
      {error && <p className="font-mono text-[11px] text-dc-red">{error}</p>}
      <button type="button" onClick={importJson} disabled={!text.trim()} className={cn(buttonGhost, "h-8 text-[12px]")}>
        <Upload className="h-3.5 w-3.5" /> Impor dari teks
      </button>
    </div>
  );
}

function errorMessage(error: unknown): string {
  if (typeof error === "string") return error;
  if (error && typeof error === "object" && "message" in error) return String((error as { message: unknown }).message);
  return JSON.stringify(error);
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}
