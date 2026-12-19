import {hasManageGuild, type DiscordGuild} from "./discord";

export function findManageableGuild(
  guilds: DiscordGuild[],
  guildId: string,
): DiscordGuild | null {
  const guild = guilds.find((item) => item.id === guildId);

  return guild && hasManageGuild(guild) ? guild : null;
}
