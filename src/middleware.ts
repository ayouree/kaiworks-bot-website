import {NextResponse} from "next/server";
import {auth} from "@/auth";
import {isProtectedPath} from "@/lib/route-guard";

export default auth((req) => {
  const {pathname} = req.nextUrl;

  if (pathname.startsWith("/api/auth")) return;

  if (!isProtectedPath(pathname)) return;

  if (req.auth) return;

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({error: "Tidak diizinkan."}, {status: 401});
  }

  const url = new URL("/login", req.nextUrl);
  url.searchParams.set("next", pathname);

  return NextResponse.redirect(url);
});

export const config = {
  matcher: ["/", "/dashboard/:path*", "/blueprints/:path*", "/api/:path*"],
};
