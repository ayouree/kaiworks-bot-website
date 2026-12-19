import {notFound, redirect} from "next/navigation";
import type {ReactNode} from "react";
import {auth} from "@/auth";
import {DiscordAuthError, fetchUserGuilds} from "@/lib/discord";
import {getDiscordAccessToken} from "@/lib/discord-token";
import {findManageableGuild} from "@/lib/guild-access";

export default async function GuildLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{guildId: string}>;
}) {
  const {guildId} = await params;
  const session = await auth();
  const accessToken = await getDiscordAccessToken();

  if (!session?.discordId || !accessToken) redirect("/login");

  let guilds;

  try {
    guilds = await fetchUserGuilds(accessToken);
  } catch (error) {
    if (error instanceof DiscordAuthError) redirect("/login?expired=1");
    throw error;
  }

  if (!findManageableGuild(guilds, guildId)) notFound();

  return children;
}
