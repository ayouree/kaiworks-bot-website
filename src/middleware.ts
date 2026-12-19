import {NextResponse} from "next/server";
import {auth} from "@/auth";

export default auth((req) => {
  const {pathname} = req.nextUrl;

  if (pathname.startsWith("/api/auth")) return;

  if (req.auth) return;

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({error: "Tidak diizinkan."}, {status: 401});
  }

  const url = new URL("/login", req.nextUrl);
  url.searchParams.set("next", pathname);

  return NextResponse.redirect(url);
});

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*"],
};
