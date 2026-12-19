export const MANAGE_GUILD = 1n << 5n;

export interface DiscordGuild {
  id: string;
  name: string;
  icon: string | null;
  owner?: boolean;
  permissions?: string;
}

export class DiscordAuthError extends Error {
  constructor() {
    super("Sesi Discord sudah tidak berlaku. Silakan login ulang.");
    this.name = "DiscordAuthError";
  }
}

export function hasManageGuild(guild: DiscordGuild): boolean {
  if (guild.owner) return true;

  try {
    return (BigInt(guild.permissions ?? "0") & MANAGE_GUILD) === MANAGE_GUILD;
  } catch {
    return false;
  }
}

const DISCORD_API = "https://discord.com/api/v10";
const PAGE_SIZE = 200;

export async function fetchUserGuilds(
  accessToken: string,
  fetchImpl: typeof fetch = fetch,
): Promise<DiscordGuild[]> {
  const guilds: DiscordGuild[] = [];
  let after = "0";

  for (;;) {
    const res = await fetchImpl(
      `${DISCORD_API}/users/@me/guilds?limit=${PAGE_SIZE}&after=${after}`,
      {
        headers: {Authorization: `Bearer ${accessToken}`},
        cache: "no-store",
      },
    );

    if (res.status === 401) throw new DiscordAuthError();
    if (!res.ok) throw new Error(`Discord API error (${res.status})`);

    const page = (await res.json()) as DiscordGuild[];
    guilds.push(...page);

    if (page.length < PAGE_SIZE) break;
    after = page[page.length - 1].id;
  }

  return guilds;
}

export function guildIconUrl(
  guild: {id: string; icon: string | null},
  size = 128,
): string | null {
  if (!guild.icon) return null;

  const ext = guild.icon.startsWith("a_") ? "gif" : "png";

  return `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.${ext}?size=${size}`;
}

export interface ServerSummary {
  id: string;
  name: string;
  icon: string | null;
  memberCount: number | null;
  botPresent: boolean;
}

export function mergeServerLists(
  userGuilds: DiscordGuild[],
  botGuilds: Array<{id: string; memberCount: number}>,
): ServerSummary[] {
  const botMap = new Map(botGuilds.map((guild) => [guild.id, guild]));

  return userGuilds
    .filter(hasManageGuild)
    .map((guild) => {
      const bot = botMap.get(guild.id);

      return {
        id: guild.id,
        name: guild.name,
        icon: guild.icon,
        memberCount: bot?.memberCount ?? null,
        botPresent: Boolean(bot),
      };
    })
    .sort(
      (a, b) =>
        Number(b.botPresent) - Number(a.botPresent) ||
        a.name.localeCompare(b.name),
    );
}
