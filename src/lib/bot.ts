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
