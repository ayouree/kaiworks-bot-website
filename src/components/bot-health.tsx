"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type BotHealth = { state: "checking" | "online" | "offline"; url?: string; service?: string };

/** Hook cek koneksi ke Express API bot lewat proxy /api/bot/health. */
export function useBotHealth() {
  const [health, setHealth] = useState<BotHealth>({ state: "checking" });

  const check = useCallback(async () => {
    setHealth({ state: "checking" });
    try {
      const res = await fetch("/api/bot/health", { cache: "no-store" });
      const data = (await res.json()) as { online?: boolean; url?: string; service?: string };
      setHealth(
        data.online
          ? { state: "online", url: data.url, service: data.service }
          : { state: "offline", url: data.url },
      );
    } catch {
      setHealth({ state: "offline" });
    }
  }, []);

  useEffect(() => {
    void check();
  }, [check]);

  return { health, check };
}

export function BotHealthBadge({ health }: { health: BotHealth }) {
  const map = {
    checking: { dot: "bg-ink-400", text: "Mengecek API bot…" },
    online: { dot: "bg-dc-green", text: "API bot terhubung" },
    offline: { dot: "bg-dc-red", text: "API bot tidak terjangkau" },
  }[health.state];

  return (
    <span className="inline-flex min-w-0 items-center gap-2 font-mono text-[11px] text-ink-300">
      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", map.dot)} />
      <span className="shrink-0">{map.text}</span>
      {health.url && <code className="truncate text-ink-400">{health.url}</code>}
    </span>
  );
}
