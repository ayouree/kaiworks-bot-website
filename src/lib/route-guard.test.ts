import {describe, expect, it} from "vitest";
import {isProtectedPath} from "./route-guard";

describe("isProtectedPath", () => {
  it("melindungi panel, studio, dan API", () => {
    expect(isProtectedPath("/")).toBe(true);
    expect(isProtectedPath("/dashboard")).toBe(true);
    expect(isProtectedPath("/dashboard/123")).toBe(true);
    expect(isProtectedPath("/blueprints/abc")).toBe(true);
    expect(isProtectedPath("/api/guilds")).toBe(true);
  });

  it("membiarkan halaman publik", () => {
    expect(isProtectedPath("/login")).toBe(false);
    expect(isProtectedPath("/_next/static/chunk.js")).toBe(false);
  });
});
