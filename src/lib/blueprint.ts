import { z } from "zod";

/* ────────────────────────────────────────────────────────────────────
 * Skema blueprint KaiWorks Bot (version 1)
 *
 * Format ini HARUS sama dengan schemas/blueprintSchema.js di repo bot:
 *   { version: 1, server: { name }, roles[], categories[].channels[] }
 * ──────────────────────────────────────────────────────────────────── */

export const CHANNEL_TYPES = ["text", "voice"] as const;
export type ChannelType = (typeof CHANNEL_TYPES)[number];

export const CHANNEL_TYPE_LABEL: Record<ChannelType, string> = {
  text: "Teks",
  voice: "Suara",
};

/** Permission yang diterima validator bot (VALID_PERMISSION_NAMES). */
export const DISCORD_PERMISSIONS = [
  "Administrator",
  "ViewChannel",
  "ManageChannels",
  "ManageRoles",
  "ManageGuild",
  "SendMessages",
  "SendMessagesInThreads",
  "CreatePublicThreads",
  "CreatePrivateThreads",
  "ManageMessages",
  "ManageThreads",
  "EmbedLinks",
  "AttachFiles",
  "ReadMessageHistory",
  "MentionEveryone",
  "UseExternalEmojis",
  "UseExternalStickers",
  "Connect",
  "Speak",
  "MuteMembers",
  "DeafenMembers",
  "MoveMembers",
  "KickMembers",
  "BanMembers",
  "ModerateMembers",
] as const;

export type DiscordPermission = (typeof DISCORD_PERMISSIONS)[number];

export const PERMISSION_GROUPS: {
  label: string;
  permissions: { name: DiscordPermission; label: string }[];
}[] = [
  {
    label: "Umum & server",
    permissions: [
      { name: "ViewChannel", label: "Lihat channel" },
      { name: "ManageChannels", label: "Kelola channel" },
      { name: "ManageRoles", label: "Kelola role" },
      { name: "ManageGuild", label: "Kelola server" },
      { name: "Administrator", label: "Administrator" },
    ],
  },
  {
    label: "Pesan",
    permissions: [
      { name: "SendMessages", label: "Kirim pesan" },
      { name: "SendMessagesInThreads", label: "Kirim pesan di thread" },
      { name: "CreatePublicThreads", label: "Buat thread publik" },
      { name: "CreatePrivateThreads", label: "Buat thread privat" },
      { name: "ManageMessages", label: "Kelola pesan" },
      { name: "ManageThreads", label: "Kelola thread" },
      { name: "EmbedLinks", label: "Sematkan tautan" },
      { name: "AttachFiles", label: "Lampirkan file" },
      { name: "ReadMessageHistory", label: "Baca riwayat pesan" },
      { name: "MentionEveryone", label: "Mention @everyone" },
      { name: "UseExternalEmojis", label: "Emoji eksternal" },
      { name: "UseExternalStickers", label: "Stiker eksternal" },
    ],
  },
  {
    label: "Suara",
    permissions: [
      { name: "Connect", label: "Masuk voice" },
      { name: "Speak", label: "Bicara" },
      { name: "MuteMembers", label: "Bisukan anggota" },
      { name: "DeafenMembers", label: "Deafen anggota" },
      { name: "MoveMembers", label: "Pindahkan anggota" },
    ],
  },
  {
    label: "Anggota",
    permissions: [
      { name: "KickMembers", label: "Kick anggota" },
      { name: "BanMembers", label: "Ban anggota" },
      { name: "ModerateMembers", label: "Timeout anggota" },
    ],
  },
];

export const PERMISSION_LABEL: Record<string, string> = Object.fromEntries(
  PERMISSION_GROUPS.flatMap((g) => g.permissions.map((p) => [p.name, p.label])),
);

export const BLUEPRINT_LIMITS = {
  maxRoles: 25,
  maxCategories: 30,
  maxChannelsPerCategory: 50,
  maxTotalChannels: 100,
} as const;

/** Izin sensitif menurut utils/blueprintSafety.js di repo bot. */
export const DANGEROUS_PERMISSIONS = [
  "Administrator",
  "ManageGuild",
  "ManageRoles",
  "ManageChannels",
  "BanMembers",
  "KickMembers",
  "ModerateMembers",
] as const;

export const MAX_DANGEROUS_ROLES = 3;

/* ────────────────────────────────────────────────────────────────────
 * Skema zod
 * ──────────────────────────────────────────────────────────────────── */

const permissionSchema = z.enum(DISCORD_PERMISSIONS);
const colorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Warna harus format #RRGGBB");

export const roleSchema = z.object({
  name: z.string().trim().min(1).max(100),
  color: colorSchema.default("#99aab5"),
  permissions: z.array(permissionSchema).default([]),
  hoist: z.boolean().default(false),
  mentionable: z.boolean().default(false),
});

export const permissionOverrideSchema = z.object({
  role: z.string().trim().min(1),
  allow: z.array(permissionSchema).default([]),
  deny: z.array(permissionSchema).default([]),
});

export const channelSchema = z.object({
  name: z.string().trim().min(1).max(100),
  type: z.enum(CHANNEL_TYPES).default("text"),
  permissions: z.array(permissionOverrideSchema).default([]),
});

export const categorySchema = z.object({
  name: z.string().trim().min(1).max(100),
  channels: z.array(channelSchema).default([]),
});

export const blueprintSchema = z.object({
  version: z.literal(1),
  server: z.object({ name: z.string().trim().min(1).max(100) }),
  roles: z.array(roleSchema).default([]),
  categories: z.array(categorySchema).default([]),
});

export type Role = z.infer<typeof roleSchema>;
export type PermissionOverride = z.infer<typeof permissionOverrideSchema>;
export type Channel = z.infer<typeof channelSchema>;
export type Category = z.infer<typeof categorySchema>;
export type Blueprint = z.infer<typeof blueprintSchema>;

/* ────────────────────────────────────────────────────────────────────
 * Helper
 * ──────────────────────────────────────────────────────────────────── */

export function emptyBlueprint(name = "Server Baru"): Blueprint {
  return {
    version: 1,
    server: { name },
    roles: [
      { name: "Admin", color: "#e74c3c", permissions: ["Administrator"], hoist: true, mentionable: true },
      { name: "Member", color: "#3498db", permissions: [], hoist: true, mentionable: false },
    ],
    categories: [
      {
        name: "INFORMASI",
        channels: [
          { name: "selamat-datang", type: "text", permissions: [] },
          { name: "pengumuman", type: "text", permissions: [] },
          { name: "aturan", type: "text", permissions: [] },
        ],
      },
      {
        name: "UMUM",
        channels: [
          { name: "obrolan", type: "text", permissions: [] },
          { name: "voice-lounge", type: "voice", permissions: [] },
        ],
      },
    ],
  };
}

export interface BlueprintStats {
  roles: number;
  categories: number;
  textChannels: number;
  voiceChannels: number;
  totalChannels: number;
  overrides: number;
}

export function blueprintStats(bp: Blueprint): BlueprintStats {
  const channels = bp.categories.flatMap((c) => c.channels);
  const textChannels = channels.filter((c) => c.type === "text").length;
  const voiceChannels = channels.filter((c) => c.type === "voice").length;
  return {
    roles: bp.roles.length,
    categories: bp.categories.length,
    textChannels,
    voiceChannels,
    totalChannels: channels.length,
    overrides: channels.reduce((n, c) => n + c.permissions.length, 0),
  };
}

export function cloneBlueprint(bp: Blueprint): Blueprint {
  return structuredClone(bp);
}

/* ────────────────────────────────────────────────────────────────────
 * Normalisasi input (output AI / import JSON / blueprint dari bot)
 * ──────────────────────────────────────────────────────────────────── */

const PERMISSION_LOOKUP = new Map<string, DiscordPermission>(
  DISCORD_PERMISSIONS.map((p) => [p.toLowerCase(), p]),
);

function fixPermissions(value: unknown): DiscordPermission[] {
  if (!Array.isArray(value)) return [];
  const out = new Set<DiscordPermission>();
  for (const item of value) {
    if (typeof item !== "string") continue;
    const key = item.replace(/[\s_-]/g, "").toLowerCase();
    const match = PERMISSION_LOOKUP.get(key);
    if (match) out.add(match);
  }
  return [...out];
}

function fixColor(value: unknown): string {
  if (typeof value !== "string") return "#99aab5";
  let v = value.trim().toLowerCase();
  const named: Record<string, string> = {
    red: "#e74c3c",
    blue: "#3498db",
    green: "#2ecc71",
    yellow: "#f1c40f",
    purple: "#9b59b6",
    pink: "#e91e63",
    orange: "#e67e22",
    gray: "#95a5a6",
    grey: "#95a5a6",
    white: "#ffffff",
    black: "#000000",
    blurple: "#5865f2",
  };
  if (named[v]) return named[v];
  if (!v.startsWith("#")) v = `#${v}`;
  if (/^#[0-9a-f]{3}$/.test(v)) {
    v = `#${v.slice(1).split("").map((ch) => ch + ch).join("")}`;
  }
  return /^#[0-9a-f]{6}$/.test(v) ? v : "#99aab5";
}

function fixChannelType(value: unknown): ChannelType {
  const v = typeof value === "string" ? value.toLowerCase() : "";
  if (v.includes("voice") || v.includes("suara") || v === "stage") return "voice";
  return "text";
}

/**
 * Ubah input apa pun menjadi Blueprint yang valid menurut skema bot:
 * - buang role @everyone, gabungkan nama ganda, buang izin tak dikenal
 * - channel forum/announcement dari AI lama dipetakan ke text/voice
 * - izin yang bentrok allow/deny diselesaikan (deny menang, seperti Discord)
 * - potong sesuai batas bot
 */
export function normalizeBlueprint(input: unknown): Blueprint {
  const src = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const serverRaw = (src.server && typeof src.server === "object" ? src.server : {}) as Record<string, unknown>;
  const serverName = (
    typeof serverRaw.name === "string" && serverRaw.name.trim()
      ? serverRaw.name.trim()
      : typeof src.server === "string" && src.server.trim()
        ? src.server.trim()
        : typeof src.name === "string" && src.name.trim()
          ? src.name.trim()
          : "Server Baru"
  ).slice(0, 100);

  const usedRoleNames = new Set<string>();
  const uniqueRoleName = (raw: unknown): string | null => {
    const base = typeof raw === "string" ? raw.trim() : "";
    if (!base || base.toLowerCase() === "@everyone") return null;
    let candidate = base.slice(0, 100);
    let i = 2;
    while (usedRoleNames.has(candidate.toLowerCase())) {
      candidate = `${base.slice(0, 95)} ${i++}`;
    }
    usedRoleNames.add(candidate.toLowerCase());
    return candidate;
  };

  const roles = (Array.isArray(src.roles) ? src.roles : [])
    .filter((r): r is Record<string, unknown> => !!r && typeof r === "object")
    .map((r) => {
      const name = uniqueRoleName(r.name);
      if (!name) return null;
      return {
        name,
        color: fixColor(r.color),
        permissions: fixPermissions(r.permissions),
        hoist: Boolean(r.hoist),
        mentionable: Boolean(r.mentionable),
      };
    })
    .filter((r): r is Role => r !== null)
    .slice(0, BLUEPRINT_LIMITS.maxRoles);

  const roleKeys = new Set(roles.map((r) => r.name.toLowerCase()));

  const fixOverrides = (value: unknown): PermissionOverride[] => {
    if (!Array.isArray(value)) return [];
    const merged = new Map<string, { role: string; allow: Set<DiscordPermission>; deny: Set<DiscordPermission> }>();
    for (const raw of value) {
      if (!raw || typeof raw !== "object") continue;
      const o = raw as Record<string, unknown>;
      const role = typeof o.role === "string" ? o.role.trim() : "";
      if (!role) continue;
      const isEveryone = role.toLowerCase() === "@everyone";
      if (!isEveryone && !roleKeys.has(role.toLowerCase())) continue;
      const key = isEveryone ? "@everyone" : role.toLowerCase();
      const entry = merged.get(key) ?? {
        role: isEveryone ? "@everyone" : role,
        allow: new Set<DiscordPermission>(),
        deny: new Set<DiscordPermission>(),
      };
      for (const p of fixPermissions(o.allow)) entry.allow.add(p);
      for (const p of fixPermissions(o.deny)) entry.deny.add(p);
      merged.set(key, entry);
    }
    return [...merged.values()].map((o) => ({
      role: o.role,
      allow: [...o.allow].filter((p) => !o.deny.has(p)),
      deny: [...o.deny],
    }));
  };

  const usedCategoryNames = new Set<string>();
  let totalChannels = 0;

  const categories = (Array.isArray(src.categories) ? src.categories : [])
    .filter((c): c is Record<string, unknown> => !!c && typeof c === "object")
    .map((c) => {
      const base = typeof c.name === "string" && c.name.trim() ? c.name.trim() : "KATEGORI";
      let name = base.slice(0, 100);
      let i = 2;
      while (usedCategoryNames.has(name.toLowerCase())) name = `${base.slice(0, 95)} ${i++}`;
      usedCategoryNames.add(name.toLowerCase());

      const usedChannelNames = new Set<string>();
      const channels = (Array.isArray(c.channels) ? c.channels : [])
        .filter((ch): ch is Record<string, unknown> => !!ch && typeof ch === "object")
        .map((ch) => {
          const rawName = typeof ch.name === "string" ? ch.name.trim() : "";
          if (!rawName) return null;
          let channelName = rawName.slice(0, 100);
          let n = 2;
          while (usedChannelNames.has(channelName.toLowerCase())) {
            channelName = `${rawName.slice(0, 95)} ${n++}`;
          }
          usedChannelNames.add(channelName.toLowerCase());
          return {
            name: channelName,
            type: fixChannelType(ch.type),
            permissions: fixOverrides(ch.permissions ?? ch.overrides),
          };
        })
        .filter((ch): ch is Channel => ch !== null)
        .slice(0, BLUEPRINT_LIMITS.maxChannelsPerCategory);

      totalChannels += channels.length;
      return { name, channels };
    })
    .slice(0, BLUEPRINT_LIMITS.maxCategories);

  // Potong total channel sesuai batas bot.
  let budget = BLUEPRINT_LIMITS.maxTotalChannels;
  for (const category of categories) {
    category.channels = category.channels.slice(0, Math.max(0, budget));
    budget -= category.channels.length;
  }

  return blueprintSchema.parse({
    version: 1,
    server: { name: serverName },
    roles,
    categories,
  });
}

/* ────────────────────────────────────────────────────────────────────
 * Validasi persis seperti bot (pesan ramah untuk pengguna)
 * ──────────────────────────────────────────────────────────────────── */

export function validateForBot(bp: Blueprint): string[] {
  const errors: string[] = [];
  const push = (msg: string) => {
    if (!errors.includes(msg)) errors.push(msg);
  };

  if (bp.version !== 1) push("Version blueprint harus 1.");

  if (!bp.server?.name?.trim()) push("Nama server wajib diisi.");

  /* Role */
  if (bp.roles.length > BLUEPRINT_LIMITS.maxRoles) push(`Maksimal ${BLUEPRINT_LIMITS.maxRoles} role.`);
  const roleNames = new Set<string>();
  for (const role of bp.roles) {
    const key = role.name.trim().toLowerCase();
    if (!key) push("Ada role tanpa nama.");
    if (key === "@everyone") push(`Role "@everyone" tidak boleh dibuat lewat blueprint.`);
    if (roleNames.has(key)) push(`Nama role ganda: "${role.name}".`);
    roleNames.add(key);
    if (!/^#[0-9A-Fa-f]{6}$/.test(role.color)) push(`Warna role "${role.name}" harus format #RRGGBB.`);
    for (const p of role.permissions) {
      if (!DISCORD_PERMISSIONS.includes(p)) push(`Role "${role.name}" memakai izin tidak dikenal: ${p}.`);
    }
  }

  /* Kategori & channel */
  if (bp.categories.length > BLUEPRINT_LIMITS.maxCategories) push(`Maksimal ${BLUEPRINT_LIMITS.maxCategories} kategori.`);
  const categoryNames = new Set<string>();
  let totalChannels = 0;

  for (const category of bp.categories) {
    totalChannels += category.channels.length;
    const catKey = category.name.trim().toLowerCase();
    if (!catKey) push("Ada kategori tanpa nama.");
    if (categoryNames.has(catKey)) push(`Nama kategori ganda: "${category.name}".`);
    categoryNames.add(catKey);

    if (category.channels.length > BLUEPRINT_LIMITS.maxChannelsPerCategory) {
      push(`Kategori "${category.name}" maksimal ${BLUEPRINT_LIMITS.maxChannelsPerCategory} channel.`);
    }

    const channelNames = new Set<string>();
    for (const channel of category.channels) {
      const chKey = channel.name.trim().toLowerCase();
      if (!chKey) push(`Ada channel tanpa nama di kategori "${category.name}".`);
      if (channelNames.has(chKey)) push(`Channel ganda "${channel.name}" di kategori "${category.name}".`);
      channelNames.add(chKey);

      if (channel.type !== "text" && channel.type !== "voice") {
        push(`Channel "${channel.name}" harus bertipe text atau voice.`);
      }

      const seenRoles = new Set<string>();
      for (const override of channel.permissions) {
        const roleKey = override.role.trim().toLowerCase();
        if (roleKey !== "@everyone" && !roleNames.has(roleKey)) {
          push(`Channel #${channel.name} memberi izin ke role "${override.role}" yang tidak ada di daftar role.`);
        }
        if (seenRoles.has(roleKey)) push(`Channel #${channel.name} punya izin ganda untuk role "${override.role}".`);
        seenRoles.add(roleKey);

        for (const p of [...override.allow, ...override.deny]) {
          if (!DISCORD_PERMISSIONS.includes(p)) push(`Channel #${channel.name} memakai izin tidak dikenal: ${p}.`);
        }
        const conflict = override.allow.filter((p) => override.deny.includes(p));
        if (conflict.length) {
          push(`Channel #${channel.name} role "${override.role}": ${conflict.join(", ")} ada di allow dan deny sekaligus.`);
        }
      }
    }
  }

  if (totalChannels > BLUEPRINT_LIMITS.maxTotalChannels) {
    push(`Total channel ${totalChannels} melebihi batas ${BLUEPRINT_LIMITS.maxTotalChannels}.`);
  }

  /* Safety: maksimal 3 role dengan izin sensitif. */
  const dangerousRoles = bp.roles.filter((r) =>
    r.permissions.some((p) => (DANGEROUS_PERMISSIONS as readonly string[]).includes(p)),
  );
  if (dangerousRoles.length > MAX_DANGEROUS_ROLES) {
    push(
      `Ada ${dangerousRoles.length} role dengan izin sensitif (Administrator, ManageGuild, ManageRoles, ManageChannels, BanMembers, KickMembers, ModerateMembers). Maksimal ${MAX_DANGEROUS_ROLES}.`,
    );
  }

  return errors;
}

/** Peringatan (bukan error) yang akan muncul saat bot membangun server. */
export function blueprintWarnings(bp: Blueprint): string[] {
  const warnings: string[] = [];

  for (const role of bp.roles) {
    const dangerous = role.permissions.filter((p) => (DANGEROUS_PERMISSIONS as readonly string[]).includes(p));
    if (dangerous.length > 0) {
      warnings.push(`Role "${role.name}" punya izin sensitif: ${dangerous.join(", ")}.`);
    }
  }

  for (const category of bp.categories) {
    for (const channel of category.channels) {
      for (const override of channel.permissions) {
        if ([...override.allow, ...override.deny].includes("Administrator")) {
          warnings.push(`Channel "${channel.name}" memberi Administrator ke role "${override.role}".`);
        }
      }
    }
  }

  return warnings;
}
