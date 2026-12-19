import type {Session} from "next-auth";
import type {JWT} from "next-auth/jwt";

/**
 * Bentuk session yang aman dikirim ke client.
 * Access token Discord TIDAK boleh masuk ke sini: Auth.js
 * menyerialisasi hasil session callback ke GET /api/auth/session.
 */
export function toPublicSession(session: Session, token: JWT): Session {
  session.discordId = typeof token.discordId === "string" ? token.discordId : "";

  return session;
}
