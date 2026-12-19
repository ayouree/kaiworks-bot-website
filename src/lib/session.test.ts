import {describe, expect, it} from "vitest";
import type {Session} from "next-auth";
import {toPublicSession} from "./session";

describe("toPublicSession", () => {
  it("tidak pernah mengekspos access token Discord ke session publik", () => {
    const session = {user: {name: "A"}, expires: "2099-01-01"} as Session;

    const result = toPublicSession(session, {
      accessToken: "super-secret",
      discordId: "123",
    });

    expect(result.discordId).toBe("123");
    expect("accessToken" in result).toBe(false);
    expect(JSON.stringify(result)).not.toContain("super-secret");
  });
});
