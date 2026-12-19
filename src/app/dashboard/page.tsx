import {getTranslations} from "next-intl/server";
import {auth} from "@/auth";
import {ServerCard} from "@/components/server-card";
import {fetchBotGuilds} from "@/lib/bot";
import {DiscordAuthError, fetchUserGuilds, mergeServerLists} from "@/lib/discord";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.accessToken) {
    return <p className="text-sm text-dc-red">Sesi Discord tidak ditemukan. Login ulang.</p>;
  }

  const t = await getTranslations("dashboard");

  let userGuilds;

  try {
    userGuilds = await fetchUserGuilds(session.accessToken);
  } catch (error) {
    if (error instanceof DiscordAuthError) {
      return (
        <p className="text-sm text-dc-red">
          {t("sessionExpired")}{" "}
          <a className="underline" href="/api/auth/signin">
            {t("relogin")}
          </a>
        </p>
      );
    }

    throw error;
  }

  const botGuilds = await fetchBotGuilds(session.discordId).catch(() => []);

  const servers = mergeServerLists(userGuilds, botGuilds);

  return (
    <div>
      <header>
        <h1 className="font-display text-[30px] leading-none tracking-tight text-ink-100">
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-ink-300">{t("subtitle")}</p>
      </header>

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
              labels={{manage: t("manage"), invite: t("invite"), noBot: t("noBot")}}
            />
          ))
        )}
      </div>
    </div>
  );
}
