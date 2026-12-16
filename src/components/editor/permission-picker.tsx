"use client";

import { PERMISSION_GROUPS, type DiscordPermission } from "@/lib/blueprint";

/** Dropdown multi-pilih izin untuk sebuah role. */
export function PermissionPicker({
  permissions,
  onChange,
}: {
  permissions: DiscordPermission[];
  onChange: (next: DiscordPermission[]) => void;
}) {
  const toggle = (p: DiscordPermission) =>
    onChange(permissions.includes(p) ? permissions.filter((x) => x !== p) : [...permissions, p]);

  return (
    <details className="relative">
      <summary className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-white/8 px-2 text-[11px] text-ink-300 transition-colors duration-150 hover:bg-white/5 hover:text-ink-100">
        Izin
        <span className="font-mono text-[10px] text-ink-400">{permissions.length}</span>
      </summary>
      <div className="absolute right-0 z-30 mt-1.5 max-h-72 w-72 overflow-auto rounded-lg border border-white/8 bg-ink-800 p-3 shadow-xl shadow-black/40">
        {PERMISSION_GROUPS.map((group) => (
          <div key={group.label} className="mb-2.5 last:mb-0">
            <div className="mb-1 text-[11px] font-medium text-ink-400">{group.label}</div>
            {group.permissions.map((p) => (
              <label
                key={p.name}
                className="flex cursor-pointer items-center gap-2 rounded px-1 py-0.5 text-[12px] text-ink-300 hover:bg-white/5"
              >
                <input
                  type="checkbox"
                  checked={permissions.includes(p.name)}
                  onChange={() => toggle(p.name)}
                  className="accent-blurple"
                />
                {p.label}
              </label>
            ))}
          </div>
        ))}
      </div>
    </details>
  );
}
