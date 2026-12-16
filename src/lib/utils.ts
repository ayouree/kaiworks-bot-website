export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function moveItem<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  if (from < 0 || from >= next.length || to < 0 || to >= next.length) return next;
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Math.max(0, Date.now() - then);
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} hari lalu`;
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

/* Kelas bersama untuk kontrol dan permukaan */

export const inputClass =
  "h-9 w-full rounded-lg border border-white/8 bg-ink-900 px-3 text-sm text-ink-100 outline-none transition-colors duration-150 placeholder:text-ink-400 focus:border-blurple/60 focus:ring-2 focus:ring-blurple/20";

export const buttonPrimary =
  "inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-ink-100 px-4 text-[13px] font-medium text-ink-950 transition-[background-color,opacity,transform] duration-150 hover:bg-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40";

export const buttonGhost =
  "inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-white/8 bg-transparent px-3 text-[13px] font-medium text-ink-300 transition-colors duration-150 hover:bg-white/5 hover:text-ink-100 disabled:cursor-not-allowed disabled:opacity-40";

export const chipClass =
  "inline-flex items-center gap-1.5 rounded-md border border-white/8 bg-white/[0.02] px-2 py-1 font-mono text-[11px] text-ink-300";

export const surfaceClass = "rounded-xl border border-white/8 bg-ink-850";
