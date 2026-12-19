import {afterEach, describe, expect, it, vi} from "vitest";
import {BotApiError, fetchBotGuild, fetchBotGuilds} from "./bot";

afterEach(() => vi.unstubAllEnvs());

describe("fetchBotGuilds", () => {
  it("memanggil API bot dengan token dan actor", async () => {
    vi.stubEnv("BOT_API_URL", "https://api.example.com/");
    vi.stubEnv("BOT_API_TOKEN", "secret");

    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: {guilds: [{id: "1", name: "A", icon: null, memberCount: 3}]},
        }),
        {status: 200},
      ),
    );

    const guilds = await fetchBotGuilds("user-1", fetchImpl);

    expect(guilds).toEqual([{id: "1", name: "A", icon: null, memberCount: 3}]);
    expect(fetchImpl).toHaveBeenCalledWith(
      "https://api.example.com/api/guilds",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer secret",
          "X-Actor-Id": "user-1",
        }),
      }),
    );
  });

  it("melempar error saat API membalas gagal", async () => {
    vi.stubEnv("BOT_API_URL", "https://api.example.com");

    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({success: false, error: "Bot client belum siap."}),
        {status: 503},
      ),
    );

    await expect(fetchBotGuilds("user-1", fetchImpl)).rejects.toMatchObject({
      name: "BotApiError",
      status: 503,
    });

    await expect(fetchBotGuilds("user-1", fetchImpl)).rejects.toBeInstanceOf(
      BotApiError,
    );
  });
});

describe("fetchBotGuild", () => {
  it("mengembalikan detail guild", async () => {
    vi.stubEnv("BOT_API_URL", "https://api.example.com");

    const detail = {
      id: "1",
      name: "A",
      icon: null,
      memberCount: 3,
      ownerId: "o",
      counts: {channels: 1, text: 1, voice: 0, categories: 0, roles: 2},
    };

    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({success: true, data: {guild: detail}}), {
        status: 200,
      }),
    );

    await expect(fetchBotGuild("1", "user-1", fetchImpl)).resolves.toEqual(detail);
  });
});
