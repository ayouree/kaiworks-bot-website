import { NextResponse, type NextRequest } from "next/server";

/**
 * Proteksi opsional dengan HTTP Basic Auth.
 *
 * Aktif hanya jika APP_PASSWORD diatur di environment. Cocok untuk deploy
 * publik karena website ini tidak punya sistem login sendiri.
 *
 * Selalu pakai HTTPS (reverse proxy) jika diaktifkan.
 */
export function middleware(req: NextRequest) {
  const password = process.env.APP_PASSWORD;
  if (!password) return NextResponse.next();

  const username = process.env.APP_USERNAME || "kaiworks";
  const header = req.headers.get("authorization") || "";

  if (header.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6));
      const separator = decoded.indexOf(":");
      const providedUser = decoded.slice(0, separator);
      const providedPassword = decoded.slice(separator + 1);

      if (constantTimeEqual(providedUser, username) && constantTimeEqual(providedPassword, password)) {
        return NextResponse.next();
      }
    } catch {
      // header rusak, jatuh ke 401
    }
  }

  return new NextResponse("Autentikasi diperlukan.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="KaiWorks Blueprint Studio", charset="UTF-8"' },
  });
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
