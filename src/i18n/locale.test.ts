import {describe, expect, it} from "vitest";
import {resolveLocale} from "./locale";

describe("resolveLocale", () => {
  it("mengembalikan locale yang didukung", () => {
    expect(resolveLocale("id")).toBe("id");
    expect(resolveLocale("en")).toBe("en");
  });

  it("fallback ke Indonesia untuk nilai kosong atau tidak dikenal", () => {
    expect(resolveLocale(undefined)).toBe("id");
    expect(resolveLocale(null)).toBe("id");
    expect(resolveLocale("fr")).toBe("id");
  });
});
