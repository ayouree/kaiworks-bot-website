import {cookies} from "next/headers";
import {getToken} from "next-auth/jwt";

/**
 * Baca Discord access token dari JWT Auth.js (terenkripsi).
 * Hanya boleh dipakai di server; token tidak pernah masuk ke session
 * yang dikirim ke browser.
 */
export async function getDiscordAccessToken(): Promise<string | null> {
  const cookieStore = await cookies();

  const token = await getToken({
    req: {headers: new Headers({cookie: cookieStore.toString()})},
    secret: process.env.AUTH_SECRET,
    secureCookie: process.env.NODE_ENV === "production",
  });

  return typeof token?.accessToken === "string" ? token.accessToken : null;
}
