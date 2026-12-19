import Link from "next/link";
import {ArrowRight, Plus} from "lucide-react";
import {guildIconUrl, type ServerSummary} from "@/lib/discord";

export function ServerCard({
  server,
  clientId,
  subtitle,
  botStatusUnknown,
  labels,
}: {
  server: ServerSummary;
  clientId: string;
  subtitle: string;
  botStatusUnknown: boolean;
  labels: {manage: string; invite: string; statusUnknown: string};
}) {
  const icon = guildIconUrl(server);

  const inviteUrl =
    `https://discord.com/oauth2/authorize?client_id=${clientId}` +
    `&scope=bot%20applications.commands&guild_id=${server.id}&disable_guild_select=true`;

  return (
    <article className="flex items-center gap-4 rounded-xl border border-white/8 bg-ink-850 p-4 transition-colors hover:border-white/15">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink-700 font-mono text-sm text-ink-300">
        {icon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={icon} alt="" className="h-full w-full object-cover" />
        ) : (
          server.name.slice(0, 2).toUpperCase()
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-medium text-ink-100">{server.name}</h3>
        <p className="mt-0.5 font-mono text-[11px] text-ink-400">{subtitle}</p>
      </div>

      {botStatusUnknown ? (
        <span className="inline-flex h-8 items-center rounded-lg border border-white/8 px-3 text-[12px] text-ink-400">
          {labels.statusUnknown}
        </span>
      ) : server.botPresent ? (
        <Link
          href={`/dashboard/${server.id}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-gold-400/30 bg-gold-400/10 px-3 text-[12px] font-medium text-gold-300 transition-colors hover:bg-gold-400/15"
        >
          {labels.manage}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      ) : (
        <a
          href={inviteUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-ink-100 px-3 text-[12px] font-medium text-ink-950 transition-opacity hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          {labels.invite}
        </a>
      )}
    </article>
  );
}
