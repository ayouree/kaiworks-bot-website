export function isProtectedPath(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/blueprints") ||
    pathname.startsWith("/api/")
  );
}
