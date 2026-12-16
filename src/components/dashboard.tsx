"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { emptyBlueprint } from "@/lib/blueprint";
import { TEMPLATES } from "@/lib/templates";
import { buttonPrimary, cn, inputClass, timeAgo } from "@/lib/utils";

export interface BlueprintSummary {
  id: string;
  name: string;
  description: string;
  roles: number;
  categories: number;
  channels: number;
  updatedAt: string;
  lastBuild?: { buildCode: string; expiresAt: string };
}

export function Dashboard({ initial }: { initial: BlueprintSummary[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [template, setTemplate] = useState("blank");
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const create = async () => {
    if (creating) return;
    setCreating(true);
    setError(null);
    try {
      const serverName = name.trim() || "Server Baru";
      const body = template === "blank" ? { blueprint: emptyBlueprint(serverName) } : { template, name: serverName };
      const res = await fetch("/api/blueprints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal membuat blueprint.");
      router.push(`/blueprints/${data.record.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal membuat blueprint.");
    } finally {
      setCreating(false);
    }
  };

  const remove = async (item: BlueprintSummary) => {
    if (!window.confirm(`Hapus blueprint "${item.name}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    setDeletingId(item.id);
    try {
      const res = await fetch(`/api/blueprints/${item.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Gagal menghapus.");
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menghapus.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-medium tracking-tight text-ink-100 sm:text-[30px]">Blueprint</h1>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-ink-300">
            Rancang struktur server Discord, pratinjau hasilnya, lalu kirim ke bot untuk dibangun.
          </p>
        </div>
        <span className="hidden font-mono text-[11px] text-ink-400 sm:block">
          {String(initial.length).padStart(2, "0")} tersimpan
        </span>
      </header>

      {/* Buat baru */}
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && void create()}
          className={cn(inputClass, "h-10 flex-1")}
          placeholder="Nama server baru"
          aria-label="Nama server"
          maxLength={100}
        />
        <select
          value={template}
          onChange={(e) => setTemplate(e.target.value)}
          aria-label="Template"
          className={cn(inputClass, "h-10 text-ink-300 sm:w-52")}
        >
          <option value="blank">Mulai kosong</option>
          {TEMPLATES.map((t) => (
            <option key={t.key} value={t.key}>
              Template: {t.label}
            </option>
          ))}
        </select>
        <button type="button" onClick={() => void create()} disabled={creating} className={cn(buttonPrimary, "h-10")}>
          {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Buat blueprint
        </button>
      </div>
      {error && <p className="mt-2 font-mono text-[11px] text-dc-red">{error}</p>}

      {/* Daftar */}
      <div className="mt-10 flex items-center justify-between border-b border-white/8 pb-2">
        <h2 className="text-[13px] font-medium text-ink-300">Tersimpan</h2>
        <span className="font-mono text-[11px] text-ink-400">
          {initial.length} blueprint
        </span>
      </div>

      {initial.length === 0 ? (
        <div className="registration-marks mt-3 rounded-xl border border-dashed border-white/10 px-6 py-16 text-center">
          <p className="font-mono text-[11px] uppercase tracking-wide text-ink-400">Kosong</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-ink-300">
            Belum ada blueprint. Buat yang pertama di atas, pilih template atau mulai dari kosong.
          </p>
        </div>
      ) : (
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {initial.map((item) => {
            const expired = item.lastBuild ? new Date(item.lastBuild.expiresAt).getTime() < Date.now() : false;
            return (
              <article
                key={item.id}
                className="group relative rounded-xl border border-white/8 bg-ink-850 p-5 transition-colors duration-150 hover:border-white/15 hover:bg-ink-800"
              >
                <Link
                  href={`/blueprints/${item.id}`}
                  className="absolute inset-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blurple"
                  aria-label={`Buka ${item.name}`}
                />
                <button
                  type="button"
                  onClick={() => void remove(item)}
                  disabled={deletingId === item.id}
                  className="absolute right-3 top-3 z-20 rounded-md p-1.5 text-ink-400 opacity-0 transition-[opacity,color,background-color] duration-150 hover:bg-white/5 hover:text-dc-red focus-visible:opacity-100 group-hover:opacity-100"
                  title="Hapus blueprint"
                >
                  {deletingId === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                </button>

                <div className="pointer-events-none relative z-10">
                  <h3 className="truncate pr-8 text-[15px] font-medium text-ink-100">{item.name}</h3>
                  <p className="mt-1 line-clamp-2 min-h-8 text-[13px] leading-relaxed text-ink-300">
                    {item.description || "Tanpa deskripsi"}
                  </p>

                  <div className="mt-5 flex items-center justify-between font-mono text-[11px] text-ink-400">
                    <span>
                      {item.roles} role · {item.categories} kategori · {item.channels} channel
                    </span>
                    <span className="shrink-0 pl-3">{timeAgo(item.updatedAt)}</span>
                  </div>

                  {item.lastBuild && (
                    <div className="mt-3 flex items-center gap-2 border-t border-white/8 pt-3 font-mono text-[11px]">
                      <span className={cn("h-1.5 w-1.5 rounded-full", expired ? "bg-ink-500" : "bg-dc-green")} />
                      <span className={expired ? "text-ink-400" : "text-ink-300"}>{item.lastBuild.buildCode}</span>
                      <span className="text-ink-400">{expired ? "kedaluwarsa" : "siap"}</span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Alur */}
      <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/8 bg-white/8 sm:grid-cols-3">
        {[
          ["01", "Rancang", "Susun role, kategori, channel, dan izin di editor atau lewat AI."],
          ["02", "Kirim ke bot", "Simpan lalu buat build code lewat API bot KaiWorks."],
          ["03", "Bangun", "Jalankan /setup <kode> di Discord dan server siap."],
        ].map(([n, title, desc]) => (
          <div key={n} className="bg-ink-900 p-5">
            <div className="font-mono text-[11px] text-ink-400">{n}</div>
            <div className="mt-2 text-sm font-medium text-ink-100">{title}</div>
            <p className="mt-1 text-xs leading-relaxed text-ink-400">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
