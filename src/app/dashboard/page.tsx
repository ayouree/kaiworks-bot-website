import Link from "next/link";
import {getTranslations} from "next-intl/server";
import {auth} from "@/auth";
import {ServerCard} from "@/components/server-card";
import {fetchBotGuilds} from "@/lib/bot";
import {DiscordAuthError, fetchUserGuilds, mergeServerLists} from "@/lib/discord";
import {getDiscordAccessToken} from "@/lib/discord-token";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  const t = await getTranslations("dashboard");
  const accessToken = await getDiscordAccessToken();

  if (!session?.discordId || !accessToken) {
    return <p className="text-sm text-dc-red">{t("sessionMissing")}</p>;
  }

  let userGuilds;

  try {
    userGuilds = await fetchUserGuilds(accessToken);
  } catch (error) {
    if (error instanceof DiscordAuthError) {
      return (
        <p className="text-sm text-dc-red">
          {t("sessionExpired")}{" "}
          <Link className="underline" href="/login?expired=1">
            {t("relogin")}
          </Link>
        </p>
      );
    }

    throw error;
  }

  let botGuilds: Awaited<ReturnType<typeof fetchBotGuilds>> = [];
  let botStatusUnknown = false;

  try {
    botGuilds = await fetchBotGuilds(session.discordId);
  } catch (error) {
    console.error("[KaiWorks Web] Failed to fetch bot guilds:", error);
    botStatusUnknown = true;
  }

  const servers = mergeServerLists(userGuilds, botGuilds);

  return (
    <div>
      <header>
        <h1 className="font-display text-[30px] leading-none tracking-tight text-ink-100">
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-ink-300">{t("subtitle")}</p>
      </header>

      {botStatusUnknown ? (
        <p className="mt-6 rounded-lg border border-dc-yellow/30 bg-dc-yellow/10 px-3 py-2 text-[12px] text-dc-yellow">
          {t("botStatusUnavailable")}{" "}
          <Link href="/dashboard" className="underline">
            {t("retry")}
          </Link>
        </p>
      ) : null}

      <div className="mt-8 grid gap-3">
        {servers.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/10 px-6 py-12 text-center text-sm text-ink-300">
            {t("empty")}
          </p>
        ) : (
          servers.map((server) => (
            <ServerCard
              key={server.id}
              server={server}
              clientId={process.env.DISCORD_CLIENT_ID ?? ""}
              botStatusUnknown={botStatusUnknown}
              subtitle={
                botStatusUnknown
                  ? t("statusUnknown")
                  : server.botPresent
                    ? server.memberCount !== null
                      ? t("memberCount", {count: server.memberCount})
                      : t("botOnline")
                    : t("noBot")
              }
              labels={{
                manage: t("manage"),
                invite: t("invite"),
                statusUnknown: t("statusUnknown"),
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}
