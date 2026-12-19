import Link from "next/link";
import {notFound, redirect} from "next/navigation";
import {getTranslations} from "next-intl/server";
import {auth} from "@/auth";
import {BotApiError, fetchBotGuild} from "@/lib/bot";

export default async function GuildOverviewPage({
  params,
}: {
  params: Promise<{guildId: string}>;
}) {
  const {guildId} = await params;
  const session = await auth();
  const t = await getTranslations("overview");

  if (!session?.discordId) redirect("/login");

  let guild;

  try {
    guild = await fetchBotGuild(guildId, session.discordId);
  } catch (error) {
    if (error instanceof BotApiError && error.status === 404) notFound();

    return (
      <div className="rounded-xl border border-white/8 bg-ink-850 p-6">
        <p className="text-sm text-ink-300">{t("apiDown")}</p>
        <Link
          href={`/dashboard/${guildId}`}
          className="mt-3 inline-block text-[13px] text-gold-300 underline"
        >
          {t("retry")}
        </Link>
      </div>
    );
  }

  const stats = [
    [t("member"), guild.memberCount],
    [t("channels"), guild.counts.channels],
    [t("roles"), guild.counts.roles],
    [t("categories"), guild.counts.categories],
  ] as const;

  return (
    <div>
      <h1 className="font-display text-[30px] leading-none tracking-tight">{guild.name}</h1>
      <p className="mt-2 text-sm text-ink-300">{t("subtitle")}</p>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-white/8 bg-ink-850 p-4">
            <div className="font-mono text-[11px] uppercase tracking-wide text-ink-400">
              {label}
            </div>
            <div className="mt-2 text-[22px] font-medium text-ink-100">{value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
