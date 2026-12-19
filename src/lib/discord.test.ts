import {describe, expect, it, vi} from "vitest";
import {
  DiscordAuthError,
  fetchUserGuilds,
  guildIconUrl,
  hasManageGuild,
  mergeServerLists,
} from "./discord";

describe("hasManageGuild", () => {
  it("mengizinkan owner walau permissions kosong", () => {
    expect(
      hasManageGuild({id: "1", name: "A", icon: null, owner: true, permissions: "0"}),
    ).toBe(true);
  });

  it("mengecek bit Manage Guild (0x20)", () => {
    expect(hasManageGuild({id: "1", name: "A", icon: null, permissions: "32"})).toBe(true);
    expect(hasManageGuild({id: "1", name: "A", icon: null, permissions: "8"})).toBe(false);
    expect(hasManageGuild({id: "1", name: "A", icon: null})).toBe(false);
  });
});

describe("fetchUserGuilds", () => {
  it("memaginasi daftar guild sampai halaman terakhir", async () => {
    const page1 = Array.from({length: 200}, (_, i) => ({
      id: String(i + 1).padStart(18, "0"),
      name: `G${i}`,
      icon: null,
    }));
    const page2 = [{id: "999999999999999999", name: "Last", icon: null}];

    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(page1), {status: 200}))
      .mockResolvedValueOnce(new Response(JSON.stringify(page2), {status: 200}));

    const guilds = await fetchUserGuilds("token", fetchImpl);

    expect(guilds).toHaveLength(201);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(fetchImpl.mock.calls[1][0]).toContain(`after=${page1[199].id}`);
  });

  it("melempar DiscordAuthError saat token ditolak", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(new Response("unauthorized", {status: 401}));

    await expect(fetchUserGuilds("expired", fetchImpl)).rejects.toBeInstanceOf(
      DiscordAuthError,
    );
  });
});

describe("guildIconUrl", () => {
  it("mengembalikan null tanpa icon dan CDN URL dengan icon", () => {
    expect(guildIconUrl({id: "1", icon: null})).toBeNull();
    expect(guildIconUrl({id: "1", icon: "abc"}, 64)).toBe(
      "https://cdn.discordapp.com/icons/1/abc.png?size=64",
    );
    expect(guildIconUrl({id: "1", icon: "a_abc"})).toContain("a_abc.gif");
  });
});

describe("mergeServerLists", () => {
  it("hanya menampilkan guild yang bisa dikelola dan menandai bot hadir", () => {
    const result = mergeServerLists(
      [
        {id: "1", name: "Alpha", icon: null, permissions: "32"},
        {id: "2", name: "Beta", icon: null, permissions: "0"},
        {id: "3", name: "Gamma", icon: null, owner: true, permissions: "0"},
      ],
      [{id: "1", memberCount: 10}],
    );

    expect(result).toEqual([
      {id: "1", name: "Alpha", icon: null, memberCount: 10, botPresent: true},
      {id: "3", name: "Gamma", icon: null, memberCount: null, botPresent: false},
    ]);
  });
});
