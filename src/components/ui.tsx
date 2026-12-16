import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Section({
  title,
  subtitle,
  actions,
  children,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border border-white/8 bg-ink-850", className)}>
      <header className="flex items-start justify-between gap-3 border-b border-white/8 px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-[13px] font-medium text-ink-100">{title}</h2>
          {subtitle ? <p className="mt-0.5 text-[12px] leading-relaxed text-ink-400">{subtitle}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}

export function Meta({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("font-mono text-[11px] text-ink-400", className)}>{children}</span>;
}

export function StatusDot({ tone = "muted" }: { tone?: "muted" | "green" | "red" | "yellow" | "accent" }) {
  const tones = {
    muted: "bg-ink-500",
    green: "bg-dc-green",
    red: "bg-dc-red",
    yellow: "bg-dc-yellow",
    accent: "bg-blurple",
  } as const;
  return <span className={cn("inline-block h-1.5 w-1.5 shrink-0 rounded-full", tones[tone])} />;
}
