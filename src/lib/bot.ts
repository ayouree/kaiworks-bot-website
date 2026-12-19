/** Basis URL API bot KaiWorks (Express), tanpa trailing slash. */
export function botApiBase(): string {
  return (process.env.BOT_API_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

/**
 * Header autentikasi ke API bot.
 * BOT_API_TOKEN harus sama dengan API_AUTH_TOKEN di .env bot.
 */
export function botAuthHeaders(): Record<string, string> {
  const token = process.env.BOT_API_TOKEN;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export interface BotBuildResponse {
  success?: boolean;
  buildCode?: string;
  createdAt?: number | string;
  expiresAt?: number | string;
  stats?: unknown;
  warnings?: unknown[];
  error?: string;
  errors?: unknown[];
}

export interface BotGuild {
  id: string;
  name: string;
  icon: string | null;
  memberCount: number;
}

export interface BotGuildDetail extends BotGuild {
  ownerId: string;
  counts: {
    channels: number;
    text: number;
    voice: number;
    categories: number;
    roles: number;
  };
}

interface ApiEnvelope<T> {
  success?: boolean;
  data?: T;
  error?: string;
}

export class BotApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "BotApiError";
    this.status = status;
  }
}

async function botFetch<T>(
  path: string,
  actorId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<T> {
  const res = await fetchImpl(`${botApiBase()}${path}`, {
    headers: {
      ...botAuthHeaders(),
      "X-Actor-Id": actorId,
    },
    cache: "no-store",
  });

  const body = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!res.ok || !body?.success || body.data === undefined) {
    throw new BotApiError(
      body?.error ?? `API bot error (${res.status}).`,
      res.status,
    );
  }

  return body.data;
}

export async function fetchBotGuilds(
  actorId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<BotGuild[]> {
  const data = await botFetch<{guilds: BotGuild[]}>(
    "/api/guilds",
    actorId,
    fetchImpl,
  );

  return data.guilds;
}

export async function fetchBotGuild(
  guildId: string,
  actorId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<BotGuildDetail> {
  const data = await botFetch<{guild: BotGuildDetail}>(
    `/api/guilds/${encodeURIComponent(guildId)}`,
    actorId,
    fetchImpl,
  );

  return data.guild;
}
