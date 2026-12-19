import {describe, expect, it} from "vitest";
import {findManageableGuild} from "./guild-access";

const guilds = [
  {id: "1", name: "Alpha", icon: null, permissions: "32"},
  {id: "2", name: "Beta", icon: null, permissions: "0"},
];

describe("findManageableGuild", () => {
  it("menemukan guild yang boleh dikelola", () => {
    expect(findManageableGuild(guilds, "1")?.name).toBe("Alpha");
  });

  it("menolak guild tanpa Manage Guild", () => {
    expect(findManageableGuild(guilds, "2")).toBeNull();
  });

  it("menolak guild yang tidak dikenal", () => {
    expect(findManageableGuild(guilds, "999")).toBeNull();
  });
});
