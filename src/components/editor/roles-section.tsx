"use client";

import { Plus, Trash2 } from "lucide-react";
import type { DiscordPermission, Role } from "@/lib/blueprint";
import { cn, moveItem } from "@/lib/utils";
import { MoveButtons } from "./move-buttons";
import { PermissionPicker } from "./permission-picker";

const rowInput =
  "h-7 min-w-0 flex-1 rounded-md border border-white/8 bg-ink-950/40 px-2 text-[13px] text-ink-100 outline-none transition-colors duration-150 placeholder:text-ink-400/70 focus:border-blurple/60";

export function RolesSection({ roles, onChange }: { roles: Role[]; onChange: (roles: Role[]) => void }) {
  const update = (index: number, patch: Partial<Role>) =>
    onChange(roles.map((r, i) => (i === index ? { ...r, ...patch } : r)));

  return (
    <div className="space-y-1.5">
      {roles.map((role, i) => (
        <div key={i} className="rounded-lg border border-white/8 bg-ink-900/60 p-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-white/8" style={{ backgroundColor: role.color }} title="Warna role">
              <input
                type="color"
                value={role.color}
                onChange={(e) => update(i, { color: e.target.value })}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </label>
            <input
              value={role.name}
              onChange={(e) => update(i, { name: e.target.value })}
              className={rowInput}
              placeholder="Nama role"
              maxLength={100}
            />
            <MoveButtons index={i} length={roles.length} onMove={(from, to) => onChange(moveItem(roles, from, to))} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <ToggleChip active={role.hoist} onClick={() => update(i, { hoist: !role.hoist })}>
              Tampil terpisah
            </ToggleChip>
            <ToggleChip active={role.mentionable} onClick={() => update(i, { mentionable: !role.mentionable })}>
              Bisa di-mention
            </ToggleChip>
            <PermissionPicker
              permissions={role.permissions}
              onChange={(permissions: DiscordPermission[]) => update(i, { permissions })}
            />
            <button
              type="button"
              onClick={() => onChange(roles.filter((_, idx) => idx !== i))}
              className="ml-auto rounded-md p-1.5 text-ink-400 transition-colors duration-150 hover:bg-white/5 hover:text-dc-red"
              title="Hapus role"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange([
            ...roles,
            { name: `Role ${roles.length + 1}`, color: "#99aab5", permissions: [], hoist: false, mentionable: false },
          ])
        }
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-dashed border-white/12 px-2.5 text-[12px] text-ink-300 transition-colors duration-150 hover:border-white/25 hover:text-ink-100"
      >
        <Plus className="h-3.5 w-3.5" /> Tambah role
      </button>
    </div>
  );
}

function ToggleChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-7 rounded-md border px-2 text-[11px] transition-colors duration-150",
        active
          ? "border-white/15 bg-white/8 text-ink-100"
          : "border-white/8 text-ink-400 hover:bg-white/5 hover:text-ink-100",
      )}
    >
      {children}
    </button>
  );
}
