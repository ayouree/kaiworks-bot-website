"use client";

import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  Headphones,
  Mic,
  Plus,
  Settings,
  Shield,
  Smile,
  Volume2,
} from "lucide-react";
import {
  blueprintStats,
  PERMISSION_LABEL,
  type Blueprint,
  type Channel,
  type Role,
} from "@/lib/blueprint";
import { cn } from "@/lib/utils";
import { ChannelIcon } from "./channel-icon";

/* ────────────────────────────────────────────────────────────────────
 * Pratinjau ala Discord: channel, chat, role, dan JSON (format bot)
 * ──────────────────────────────────────────────────────────────────── */

const FAKE_NAMES = ["Nadia", "Rizky", "Sasha", "Bima", "Maya", "Dani", "Luna", "Arif"];

const CHATTER = [
  "Halo semuanya",
  "Ide bagus, aku setuju",
  "Ada yang mau mabar nanti malam?",
  "Sudah aku pin di atas ya",
  "Jangan lupa baca aturan dulu",
  "Keren banget update barunya",
  "Nanti aku bantu cek ya",
  "Selamat datang di server",
];

type Member = { name: string; role: Role };

function initialsOf(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "DC"
  );
}

export function BlueprintPreview({ blueprint, description = "" }: { blueprint: Blueprint; description?: string }) {
  const [tab, setTab] = useState<"preview" | "roles" | "json">("preview");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState(false);

  const stats = blueprintStats(blueprint);
  const serverName = blueprint.server.name;
  const json = useMemo(() => JSON.stringify(blueprint, null, 2), [blueprint]);

  const flat = useMemo(
    () =>
      blueprint.categories.flatMap((c, ci) =>
        c.channels.map((channel, chi) => ({ channel, ci, chi, key: `${ci}-${chi}` })),
      ),
    [blueprint.categories],
  );
  const selected = flat.find((f) => f.key === selectedKey) ?? flat[0] ?? null;

  const members = useMemo<Member[]>(
    () => blueprint.roles.slice(0, 8).map((role, i) => ({ name: FAKE_NAMES[i % FAKE_NAMES.length], role })),
    [blueprint.roles],
  );

  const messages = useMemo(() => {
    if (!selected) return [];
    const base = selected.ci * 2 + selected.chi;
    return members.slice(0, 3).map((m, i) => ({
      ...m,
      text: CHATTER[(base + i) % CHATTER.length],
      time: `Hari ini ${String(9 + i).padStart(2, "0")}:${["12", "27", "41", "53"][i % 4]}`,
    }));
  }, [selected, members]);

  const toggleCategory = (ci: number) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(ci)) next.delete(ci);
      else next.add(ci);
      return next;
    });
  };

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard tidak tersedia */
    }
  };

  const downloadJson = () => {
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${serverName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "blueprint"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { key: typeof tab; label: string; count?: number }[] = [
    { key: "preview", label: "Pratinjau" },
    { key: "roles", label: "Role", count: stats.roles },
    { key: "json", label: "JSON" },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-4 border-b border-white/8">
        <div className="flex items-center gap-4">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "-mb-px flex items-center gap-1.5 border-b py-2 text-[13px] transition-colors duration-150",
                tab === t.key
                  ? "border-blurple text-ink-100"
                  : "border-transparent text-ink-400 hover:text-ink-100",
              )}
            >
              {t.label}
              {t.count !== undefined && <span className="font-mono text-[11px] text-ink-400">{t.count}</span>}
            </button>
          ))}
        </div>
        <div className="hidden items-center gap-2 pb-2 font-mono text-[11px] text-ink-400 sm:flex">
          <span>{stats.categories} kategori</span>
          <span className="text-ink-600">/</span>
          <span>{stats.totalChannels} channel</span>
          <span className="text-ink-600">/</span>
          <span>{stats.overrides} izin</span>
        </div>
      </div>

      {tab === "preview" && (
        <div className="@container overflow-hidden rounded-xl border border-white/8 bg-dc-dark">
          <div className="flex h-[560px]">
            {/* Server rail */}
            <aside className="hidden w-14 shrink-0 flex-col items-center gap-2 bg-dc-darkest py-3 @sm:flex">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-blurple text-[13px] font-bold text-white">
                {initialsOf(serverName)}
              </div>
              <div className="h-px w-6 bg-white/10" />
              <button
                type="button"
                title="Tambah server (dekorasi)"
                className="grid h-10 w-10 place-items-center rounded-2xl bg-dc-darker text-dc-green transition-colors duration-150 hover:bg-dc-green hover:text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </aside>

            {/* Sidebar channel */}
            <aside className="hidden w-52 shrink-0 flex-col bg-dc-darker @xl:flex">
              <div className="flex h-12 items-center justify-between border-b border-black/20 px-3">
                <span className="truncate text-[14px] font-semibold text-white">{serverName}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-dc-muted" />
              </div>
              <div className="flex-1 overflow-y-auto px-1.5 py-1.5">
                {blueprint.categories.map((cat, ci) => {
                  const isCollapsed = collapsed.has(ci);
                  return (
                    <div key={ci}>
                      <button
                        type="button"
                        onClick={() => toggleCategory(ci)}
                        className="group mt-2 flex h-7 w-full items-center gap-0.5 px-1 text-[11px] font-semibold uppercase tracking-wide text-dc-muted transition-colors duration-150 hover:text-dc-text"
                      >
                        <ChevronDown className={cn("h-3 w-3 transition-transform duration-150", isCollapsed && "-rotate-90")} />
                        <span className="truncate">{cat.name}</span>
                        <Plus className="ml-auto h-3.5 w-3.5 opacity-0 group-hover:opacity-100" />
                      </button>
                      {!isCollapsed &&
                        cat.channels.map((ch, chi) => {
                          const key = `${ci}-${chi}`;
                          const active = selected?.key === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setSelectedKey(key)}
                              className={cn(
                                "flex h-8 w-full items-center gap-1.5 rounded px-2 text-[14px] transition-colors duration-150",
                                active
                                  ? "bg-white/10 text-white"
                                  : "text-dc-muted hover:bg-white/[0.04] hover:text-dc-text",
                              )}
                            >
                              <ChannelIcon type={ch.type} className="h-4 w-4 shrink-0 opacity-80" />
                              <span className="truncate">{ch.name}</span>
                              {ch.permissions.length > 0 && (
                                <Shield className="ml-auto h-3 w-3 shrink-0 text-dc-yellow/80" />
                              )}
                            </button>
                          );
                        })}
                    </div>
                  );
                })}
                {blueprint.categories.length === 0 && (
                  <p className="px-2 py-4 text-xs text-dc-muted">Belum ada channel.</p>
                )}
              </div>
              <div className="flex items-center gap-2 bg-dc-darkest/60 px-2 py-1.5">
                <div className="grid h-7 w-7 place-items-center rounded-full bg-blurple text-[10px] font-bold text-white">K</div>
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-semibold text-white">Kamu</div>
                  <div className="text-[10px] text-dc-muted">online</div>
                </div>
                <div className="ml-auto flex gap-1 text-dc-muted">
                  <Mic className="h-3.5 w-3.5" />
                  <Headphones className="h-3.5 w-3.5" />
                  <Settings className="h-3.5 w-3.5" />
                </div>
              </div>
            </aside>

            {/* Area utama */}
            <section className="flex min-w-0 flex-1 flex-col bg-dc-dark">
              {selected ? (
                <>
                  <header className="flex h-12 shrink-0 items-center gap-1.5 border-b border-black/20 px-3 shadow-sm">
                    <ChannelIcon type={selected.channel.type} className="h-5 w-5 shrink-0 text-dc-muted" />
                    <span className="truncate text-[14px] font-semibold text-white">{selected.channel.name}</span>
                  </header>
                  {selected.channel.type === "voice" ? (
                    <VoiceView members={members} />
                  ) : (
                    <ChatView channel={selected.channel} messages={messages} />
                  )}
                </>
              ) : (
                <WelcomeView name={serverName} description={description} stats={stats} />
              )}
            </section>

            {/* Daftar anggota */}
            <aside className="hidden w-48 shrink-0 bg-dc-darker px-2.5 py-3 @4xl:block">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-dc-muted">
                Online — {members.length + 1}
              </div>
              <div className="mt-2 space-y-0.5">
                {members.map((m, i) => (
                  <div key={i} className="flex items-center gap-2 rounded px-1 py-1 hover:bg-white/5">
                    <div className="relative">
                      <div
                        className="grid h-7 w-7 place-items-center rounded-full text-[9px] font-bold text-white"
                        style={{ backgroundColor: m.role.color }}
                      >
                        {m.name.slice(0, 2)}
                      </div>
                      <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-dc-darker bg-dc-green" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[12px] font-medium" style={{ color: m.role.color }}>
                        {m.name}
                      </div>
                      <div className="truncate text-[10px] text-dc-muted">{m.role.name}</div>
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>
      )}

      {tab === "roles" && (
        <div className="overflow-hidden rounded-xl border border-white/8 bg-ink-850">
          <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
            <span className="text-[13px] font-medium text-ink-100">Role server</span>
            <span className="font-mono text-[11px] text-ink-400">{stats.roles} role</span>
          </div>
          <div className="max-h-[520px] divide-y divide-white/5 overflow-y-auto">
            {blueprint.roles.length === 0 && <p className="p-4 text-sm text-ink-400">Belum ada role.</p>}
            {blueprint.roles.map((role, i) => {
              const shown = role.permissions.filter((p) => p !== "Administrator").slice(0, 8);
              const rest = role.permissions.length - shown.length - (role.permissions.includes("Administrator") ? 1 : 0);
              return (
                <div key={i} className="flex items-start gap-3 px-4 py-3">
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: role.color }} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="text-[13px] font-medium" style={{ color: role.color }}>
                        {role.name}
                      </span>
                      <span className="font-mono text-[10px] text-ink-400">
                        {role.hoist ? "terpisah" : "tersembunyi"}
                        {role.mentionable ? " · mention" : ""}
                        {role.permissions.includes("Administrator") ? " · administrator" : ""}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                      {role.permissions.length === 0 && <span className="text-[12px] text-ink-400">Tanpa izin khusus</span>}
                      {shown.map((p) => (
                        <span key={p} className="text-[12px] text-ink-300">
                          {PERMISSION_LABEL[p] ?? p}
                        </span>
                      ))}
                      {rest > 0 && <span className="text-[12px] text-ink-400">+{rest} lagi</span>}
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="px-4 py-3 font-mono text-[11px] text-ink-400">@everyone selalu ada di setiap server</div>
          </div>
        </div>
      )}

      {tab === "json" && (
        <div className="overflow-hidden rounded-xl border border-white/8 bg-ink-850">
          <div className="flex items-center justify-between gap-2 border-b border-white/8 px-4 py-2.5">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-[12px] text-ink-100">blueprint.json</span>
              <span className="font-mono text-[10px] text-ink-400">KaiWorks Bot v1</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copyJson}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/8 px-2 text-[11px] text-ink-300 transition-colors duration-150 hover:bg-white/5 hover:text-ink-100"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-dc-green" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Tersalin" : "Salin"}
              </button>
              <button
                type="button"
                onClick={downloadJson}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/8 px-2 text-[11px] text-ink-300 transition-colors duration-150 hover:bg-white/5 hover:text-ink-100"
              >
                <Download className="h-3.5 w-3.5" /> Unduh
              </button>
            </div>
          </div>
          <pre className="max-h-[520px] overflow-auto p-4 font-mono text-[12px] leading-relaxed text-ink-300">{json}</pre>
        </div>
      )}
    </div>
  );
}

/* ── Sub-tampilan ───────────────────────────────────────────────────── */

function ChatView({
  channel,
  messages,
}: {
  channel: Channel;
  messages: (Member & { text: string; time: string })[];
}) {
  return (
    <>
      <div className="flex-1 space-y-4 overflow-y-auto px-3 py-4">
        <div className="border-b border-white/5 pb-3">
          <div className="text-[16px] font-bold text-white">Selamat datang di #{channel.name}</div>
          <p className="mt-1 text-[13px] text-dc-muted">
            {channel.permissions.length > 0
              ? `${channel.permissions.length} pengaturan izin role berlaku di channel ini.`
              : "Ini awal dari channel ini."}
          </p>
        </div>
        {messages.map((m, i) => (
          <div key={i} className="flex gap-2.5">
            <div
              className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white"
              style={{ backgroundColor: m.role.color }}
            >
              {m.name.slice(0, 2)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-[13px] font-semibold" style={{ color: m.role.color }}>
                  {m.name}
                </span>
                {i === 0 && (
                  <span className="rounded bg-blurple px-1 py-px text-[9px] font-semibold text-white">{m.role.name}</span>
                )}
                <span className="font-mono text-[10px] text-dc-muted">{m.time}</span>
              </div>
              <p className="text-[13px] leading-relaxed text-dc-text">{m.text}</p>
            </div>
          </div>
        ))}
        {messages.length === 0 && <p className="text-sm text-dc-muted">Belum ada anggota dengan role.</p>}
      </div>
      <div className="px-3 pb-3">
        <div className="flex h-10 items-center gap-2 rounded-lg bg-dc-card px-3">
          <Plus className="h-4 w-4 shrink-0 text-dc-muted" />
          <span className="flex-1 truncate text-[13px] text-dc-muted">Kirim pesan ke #{channel.name}</span>
          <Smile className="h-4 w-4 shrink-0 text-dc-muted" />
        </div>
      </div>
    </>
  );
}

function VoiceView({ members }: { members: Member[] }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-full bg-dc-green/15 text-dc-green">
        <Volume2 className="h-7 w-7" />
      </div>
      <div>
        <div className="text-[16px] font-semibold text-white">Channel suara</div>
        <p className="mt-1 text-[13px] text-dc-muted">Bergabung dan ngobrol bareng.</p>
      </div>
      <div className="w-full max-w-xs space-y-2 rounded-xl bg-dc-darker p-3 text-left">
        {members.slice(0, 3).map((m, i) => (
          <div key={i} className="flex items-center gap-2">
            <div
              className="grid h-6 w-6 place-items-center rounded-full text-[9px] font-bold text-white"
              style={{ backgroundColor: m.role.color }}
            >
              {m.name.slice(0, 2)}
            </div>
            <span className="text-[12px]" style={{ color: m.role.color }}>
              {m.name}
            </span>
            {i === 0 && <Mic className="ml-auto h-3 w-3 text-dc-muted" />}
          </div>
        ))}
        {members.length === 0 && <p className="text-xs text-dc-muted">Belum ada anggota.</p>}
      </div>
      <button type="button" className="rounded-lg bg-dc-green px-4 py-2 text-[13px] font-semibold text-white">
        Gabung Voice
      </button>
    </div>
  );
}

function WelcomeView({
  name,
  description,
  stats,
}: {
  name: string;
  description: string;
  stats: ReturnType<typeof blueprintStats>;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
      <div className="grid h-16 w-16 place-items-center rounded-2xl bg-blurple text-xl font-bold text-white">
        {initialsOf(name)}
      </div>
      <h3 className="mt-4 text-xl font-semibold text-white">{name}</h3>
      <p className="mt-1 max-w-sm text-[13px] text-dc-muted">{description || "Blueprint server Discord."}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 font-mono text-[11px] text-dc-muted">
        <span>{stats.roles} role</span>
        <span>{stats.categories} kategori</span>
        <span>{stats.textChannels} teks</span>
        <span>{stats.voiceChannels} suara</span>
      </div>
    </div>
  );
}
