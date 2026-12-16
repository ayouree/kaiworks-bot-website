"use client";

import { useState } from "react";
import { Plus, Shield, Trash2, X } from "lucide-react";
import {
  PERMISSION_GROUPS,
  type Category,
  type Channel,
  type DiscordPermission,
  type PermissionOverride,
} from "@/lib/blueprint";
import { cn, moveItem } from "@/lib/utils";
import { ChannelIcon } from "../channel-icon";
import { MoveButtons } from "./move-buttons";

const field =
  "h-7 rounded-md border border-white/8 bg-ink-950/40 px-2 text-[12px] text-ink-100 outline-none transition-colors duration-150 placeholder:text-ink-400/70 focus:border-blurple/60";

export function ChannelsSection({
  categories,
  roleNames,
  onChange,
}: {
  categories: Category[];
  roleNames: string[];
  onChange: (categories: Category[]) => void;
}) {
  const [openOverrides, setOpenOverrides] = useState<Set<string>>(new Set());

  const updateCategory = (ci: number, patch: Partial<Category>) =>
    onChange(categories.map((c, i) => (i === ci ? { ...c, ...patch } : c)));

  const updateChannel = (ci: number, chi: number, patch: Partial<Channel>) =>
    updateCategory(ci, { channels: categories[ci].channels.map((ch, i) => (i === chi ? { ...ch, ...patch } : ch)) });

  const toggleOverrides = (key: string) =>
    setOpenOverrides((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <div className="space-y-2">
      {categories.map((category, ci) => (
        <div key={ci} className="rounded-lg border border-white/8 bg-ink-900/60">
          <div className="flex items-center gap-2 border-b border-white/8 px-2 py-1.5">
            <MoveButtons
              index={ci}
              length={categories.length}
              onMove={(from, to) => onChange(moveItem(categories, from, to))}
            />
            <input
              value={category.name}
              onChange={(e) => updateCategory(ci, { name: e.target.value })}
              className="min-w-0 flex-1 bg-transparent text-[12px] font-medium text-ink-100 outline-none placeholder:text-ink-400/60"
              placeholder="Nama kategori"
              maxLength={100}
            />
            <button
              type="button"
              title="Tambah channel"
              onClick={() =>
                updateCategory(ci, {
                  channels: [...category.channels, { name: "channel-baru", type: "text", permissions: [] }],
                })
              }
              className="rounded-md p-1 text-ink-400 transition-colors duration-150 hover:bg-white/5 hover:text-ink-100"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Hapus kategori"
              onClick={() => onChange(categories.filter((_, i) => i !== ci))}
              className="rounded-md p-1 text-ink-400 transition-colors duration-150 hover:bg-white/5 hover:text-dc-red"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-1.5 p-2">
            {category.channels.map((channel, chi) => {
              const key = `${ci}-${chi}`;
              const open = openOverrides.has(key);
              return (
                <div key={chi} className="rounded-md border border-white/8 bg-ink-850/80 p-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <ChannelIcon type={channel.type} className="h-3.5 w-3.5 shrink-0 text-ink-400" />
                    <select
                      value={channel.type}
                      onChange={(e) => updateChannel(ci, chi, { type: e.target.value as Channel["type"] })}
                      className={cn(field, "pr-1")}
                      aria-label="Tipe channel"
                    >
                      <option value="text">Teks</option>
                      <option value="voice">Suara</option>
                    </select>
                    <input
                      value={channel.name}
                      onChange={(e) => updateChannel(ci, chi, { name: e.target.value })}
                      className={cn(field, "min-w-0 flex-1")}
                      placeholder={channel.type === "voice" ? "Voice Lounge" : "nama-channel"}
                      maxLength={100}
                    />
                    <MoveButtons
                      index={chi}
                      length={category.channels.length}
                      onMove={(from, to) => updateCategory(ci, { channels: moveItem(category.channels, from, to) })}
                    />
                    <button
                      type="button"
                      onClick={() => toggleOverrides(key)}
                      className={cn(
                        "inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] transition-colors duration-150",
                        channel.permissions.length > 0
                          ? "border-dc-yellow/30 bg-dc-yellow/5 text-dc-yellow"
                          : "border-white/8 text-ink-400 hover:bg-white/5 hover:text-ink-100",
                      )}
                    >
                      <Shield className="h-3 w-3" /> Izin
                      {channel.permissions.length > 0 && (
                        <span className="font-mono text-[10px]">{channel.permissions.length}</span>
                      )}
                    </button>
                    <button
                      type="button"
                      title="Hapus channel"
                      onClick={() => updateCategory(ci, { channels: category.channels.filter((_, i) => i !== chi) })}
                      className="rounded-md p-1 text-ink-400 transition-colors duration-150 hover:bg-white/5 hover:text-dc-red"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>

                  {open && (
                    <OverridesEditor
                      overrides={channel.permissions}
                      roleNames={roleNames}
                      onChange={(permissions) => updateChannel(ci, chi, { permissions })}
                    />
                  )}
                </div>
              );
            })}
            {category.channels.length === 0 && <p className="px-1 py-1 text-[12px] text-ink-400">Belum ada channel.</p>}
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...categories, { name: "Kategori baru", channels: [] }])}
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-dashed border-white/12 px-2.5 text-[12px] text-ink-300 transition-colors duration-150 hover:border-white/25 hover:text-ink-100"
      >
        <Plus className="h-3.5 w-3.5" /> Tambah kategori
      </button>
    </div>
  );
}

/* ── Izin per channel ──────────────────────────────────────────────── */

function OverridesEditor({
  overrides,
  roleNames,
  onChange,
}: {
  overrides: PermissionOverride[];
  roleNames: string[];
  onChange: (overrides: PermissionOverride[]) => void;
}) {
  const targets = ["@everyone", ...roleNames];

  const updateOverride = (i: number, patch: Partial<PermissionOverride>) =>
    onChange(overrides.map((o, idx) => (idx === i ? { ...o, ...patch } : o)));

  const setPermission = (i: number, permission: DiscordPermission, state: "neutral" | "allow" | "deny") => {
    const o = overrides[i];
    updateOverride(i, {
      allow: [...o.allow.filter((p) => p !== permission), ...(state === "allow" ? [permission] : [])],
      deny: [...o.deny.filter((p) => p !== permission), ...(state === "deny" ? [permission] : [])],
    });
  };

  const addOverride = () => {
    const used = new Set(overrides.map((o) => o.role.toLowerCase()));
    const role = targets.find((t) => !used.has(t.toLowerCase()));
    if (!role) return;
    onChange([...overrides, { role, allow: [], deny: [] }]);
  };

  return (
    <div className="mt-1.5 space-y-2 rounded-md border border-white/8 bg-ink-950/40 p-2">
      {overrides.length === 0 && (
        <p className="text-[11px] text-ink-400">Belum ada izin khusus. Anggota mengikuti izin role masing-masing.</p>
      )}
      {overrides.map((o, i) => (
        <div key={i} className="rounded-md border border-white/8 bg-ink-900/70 p-2">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={o.role}
              onChange={(e) => updateOverride(i, { role: e.target.value })}
              className={cn(field, "max-w-40 flex-1")}
              aria-label="Role target"
            >
              {targets.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
              {!targets.includes(o.role) && <option value={o.role}>{o.role} (tidak ada)</option>}
            </select>
            <span className="font-mono text-[10px] text-ink-400">
              {o.allow.length} izin · {o.deny.length} tolak
            </span>
            <button
              type="button"
              onClick={() => onChange(overrides.filter((_, idx) => idx !== i))}
              className="ml-auto rounded p-1 text-ink-400 transition-colors duration-150 hover:bg-white/5 hover:text-dc-red"
              title="Hapus izin role ini"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
          <div className="mt-2 grid max-h-48 gap-x-5 overflow-auto pr-1 sm:grid-cols-2">
            {PERMISSION_GROUPS.map((group) => (
              <div key={group.label} className="mb-2">
                <div className="mb-1 text-[10px] font-medium text-ink-400">{group.label}</div>
                {group.permissions.map((p) => {
                  const state = o.allow.includes(p.name) ? "allow" : o.deny.includes(p.name) ? "deny" : "neutral";
                  return (
                    <div key={p.name} className="flex items-center justify-between gap-2 py-0.5 text-[11px]">
                      <span className="truncate text-ink-300">{p.label}</span>
                      <TriState value={state} onChange={(v) => setPermission(i, p.name, v)} />
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={addOverride}
        className="inline-flex h-7 items-center gap-1 rounded-md border border-dashed border-white/12 px-2 text-[11px] text-ink-300 transition-colors duration-150 hover:border-white/25 hover:text-ink-100"
      >
        <Plus className="h-3 w-3" /> Tambah izin role
      </button>
    </div>
  );
}

function TriState({
  value,
  onChange,
}: {
  value: "neutral" | "allow" | "deny";
  onChange: (v: "neutral" | "allow" | "deny") => void;
}) {
  const base = "grid h-5 w-6 place-items-center text-[10px] font-semibold transition-colors duration-150";
  return (
    <div className="flex shrink-0 overflow-hidden rounded-[4px] border border-white/10">
      <button
        type="button"
        title="Netral"
        onClick={() => onChange("neutral")}
        className={cn(base, value === "neutral" ? "bg-ink-600 text-ink-100" : "text-ink-400 hover:bg-white/5")}
      >
        –
      </button>
      <button
        type="button"
        title="Izinkan"
        onClick={() => onChange("allow")}
        className={cn(base, value === "allow" ? "bg-dc-green text-white" : "text-ink-400 hover:bg-white/5")}
      >
        ✓
      </button>
      <button
        type="button"
        title="Tolak"
        onClick={() => onChange("deny")}
        className={cn(base, value === "deny" ? "bg-dc-red text-white" : "text-ink-400 hover:bg-white/5")}
      >
        ✕
      </button>
    </div>
  );
}
