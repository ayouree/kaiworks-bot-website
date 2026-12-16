import type { Blueprint, PermissionOverride, Role } from "./blueprint";

/* ────────────────────────────────────────────────────────────────────
 * Template blueprint siap pakai (format KaiWorks Bot v1)
 * ──────────────────────────────────────────────────────────────────── */

export type TemplateKey = "gaming" | "study" | "startup" | "creator" | "community";

export interface TemplateMeta {
  key: TemplateKey;
  label: string;
  description: string;
  emoji: string;
  create: () => Blueprint;
}

const role = (
  name: string,
  color: string,
  permissions: Role["permissions"] = [],
  extra: Partial<Role> = {},
): Role => ({ name, color, permissions, hoist: false, mentionable: false, ...extra });

const text = (name: string, permissions: PermissionOverride[] = []) =>
  ({ name, type: "text", permissions }) as const;

const voice = (name: string, permissions: PermissionOverride[] = []) =>
  ({ name, type: "voice", permissions }) as const;

/** Info channel: semua orang bisa baca, hanya staf yang bisa menulis. */
const readOnly = (staff: string[] = []): PermissionOverride[] => [
  {
    role: "@everyone",
    allow: ["ViewChannel", "ReadMessageHistory"],
    deny: ["SendMessages", "CreatePublicThreads", "CreatePrivateThreads"],
  },
  ...staff.map((r) => ({
    role: r,
    allow: ["SendMessages", "EmbedLinks", "AttachFiles", "MentionEveryone"] as PermissionOverride["allow"],
    deny: [] as PermissionOverride["deny"],
  })),
];

/** Channel privat: disembunyikan dari @everyone, dibuka untuk role tertentu. */
const privateFor = (roles: string[], kind: "text" | "voice" = "text"): PermissionOverride[] => [
  {
    role: "@everyone",
    allow: [],
    deny: kind === "voice" ? ["ViewChannel", "Connect"] : ["ViewChannel"],
  },
  ...roles.map((r) => ({
    role: r,
    allow:
      kind === "voice"
        ? (["ViewChannel", "Connect", "Speak"] as PermissionOverride["allow"])
        : (["ViewChannel", "SendMessages", "ReadMessageHistory"] as PermissionOverride["allow"]),
    deny: [] as PermissionOverride["deny"],
  })),
];

const gaming = (): Blueprint => ({
  version: 1,
  server: { name: "Komunitas Gaming" },
  roles: [
    role("Founder", "#e74c3c", ["Administrator"], { hoist: true, mentionable: true }),
    role("Admin", "#e67e22", ["ManageGuild", "ManageRoles", "ManageChannels", "KickMembers", "BanMembers", "ModerateMembers", "ManageMessages"], { hoist: true, mentionable: true }),
    role("Moderator", "#f1c40f", ["ManageMessages", "KickMembers", "ModerateMembers", "MuteMembers", "MoveMembers"], { hoist: true, mentionable: true }),
    role("Event Host", "#9b59b6", ["MentionEveryone"], { mentionable: true }),
    role("Content Creator", "#e91e63", ["EmbedLinks", "AttachFiles", "UseExternalEmojis"]),
    role("Member", "#3498db"),
    role("Bot", "#95a5a6", ["ManageMessages"]),
  ],
  categories: [
    {
      name: "INFORMASI",
      channels: [
        text("selamat-datang"),
        text("pengumuman", readOnly(["Admin", "Moderator", "Event Host"])),
        text("aturan", readOnly(["Admin", "Moderator"])),
        text("faq"),
      ],
    },
    {
      name: "KOMUNITAS",
      channels: [text("umum"), text("perkenalan"), text("cari-tim"), text("meme")],
    },
    {
      name: "GAMING",
      channels: [text("ngobrol-game"), text("rekomendasi-game"), voice("Voice Umum"), voice("Voice Ranked")],
    },
    {
      name: "EVENT",
      channels: [text("event-info"), text("jadwal-turnamen"), voice("Panggung Turnamen")],
    },
    {
      name: "STAF",
      channels: [
        text("staf-chat", privateFor(["Founder", "Admin", "Moderator"])),
        text("laporan", privateFor(["Founder", "Admin", "Moderator"])),
      ],
    },
  ],
});

const study = (): Blueprint => ({
  version: 1,
  server: { name: "Server Belajar" },
  roles: [
    role("Pengajar", "#2ecc71", ["ManageMessages", "MentionEveryone", "ManageChannels"], { hoist: true, mentionable: true }),
    role("Mentor", "#3498db", ["ManageMessages", "CreatePublicThreads"], { hoist: true, mentionable: true }),
    role("Mahasiswa", "#f39c12", [], { hoist: true }),
    role("Alumni", "#95a5a6"),
    role("Bot", "#9b59b6", ["ManageMessages"]),
  ],
  categories: [
    {
      name: "INFORMASI",
      channels: [
        text("selamat-datang"),
        text("pengumuman", readOnly(["Pengajar", "Mentor"])),
        text("jadwal-kelas", readOnly(["Pengajar", "Mentor"])),
      ],
    },
    {
      name: "DISKUSI",
      channels: [text("umum"), text("tanya-jawab"), text("cari-teman-belajar")],
    },
    {
      name: "KELAS",
      channels: [text("kelas-matematika"), text("kelas-coding"), voice("Ruang Fokus")],
    },
    {
      name: "TUGAS",
      channels: [
        text("pengumpulan-tugas", [
          { role: "@everyone", allow: [], deny: ["SendMessages"] },
          { role: "Mahasiswa", allow: ["SendMessages", "AttachFiles"], deny: [] },
          { role: "Pengajar", allow: ["SendMessages", "AttachFiles", "ManageMessages"], deny: [] },
        ]),
        text("review-tugas", readOnly(["Pengajar", "Mentor"])),
      ],
    },
    {
      name: "ARSIP",
      channels: [text("arsip-kelas", readOnly(["Pengajar"]))],
    },
  ],
});

const startup = (): Blueprint => ({
  version: 1,
  server: { name: "Startup & Tim Produk" },
  roles: [
    role("Founder", "#e74c3c", ["Administrator"], { hoist: true, mentionable: true }),
    role("Product", "#9b59b6", ["ManageChannels"], { hoist: true, mentionable: true }),
    role("Engineering", "#3498db", [], { hoist: true }),
    role("Design", "#e91e63", [], { hoist: true }),
    role("Marketing", "#f1c40f", [], { hoist: true }),
    role("Ops", "#2ecc71", ["ManageGuild", "KickMembers"]),
    role("Intern", "#95a5a6"),
  ],
  categories: [
    {
      name: "HQ",
      channels: [
        text("umum"),
        text("pengumuman", readOnly(["Founder", "Product", "Ops"])),
        text("roadmap"),
      ],
    },
    {
      name: "PRODUK",
      channels: [text("product-chat"), text("design-review"), text("bug-report")],
    },
    {
      name: "ENGINEERING",
      channels: [text("dev-chat"), text("code-review"), text("deploy-log")],
    },
    {
      name: "GROWTH",
      channels: [text("marketing"), text("konten-sosial")],
    },
    {
      name: "OPERASIONAL",
      channels: [
        text("keuangan-private", privateFor(["Founder", "Ops"])),
        voice("Standup"),
        voice("Deep Work"),
      ],
    },
  ],
});

const creator = (): Blueprint => ({
  version: 1,
  server: { name: "Kreator Konten" },
  roles: [
    role("Kreator", "#e91e63", ["Administrator"], { hoist: true, mentionable: true }),
    role("Editor", "#9b59b6", ["AttachFiles", "EmbedLinks"], { hoist: true }),
    role("Moderator", "#f1c40f", ["ManageMessages", "KickMembers", "ModerateMembers"], { hoist: true, mentionable: true }),
    role("Supporter", "#2ecc71", ["UseExternalEmojis"]),
    role("Fan", "#3498db"),
  ],
  categories: [
    {
      name: "INFO",
      channels: [
        text("selamat-datang"),
        text("pengumuman", readOnly(["Kreator", "Editor", "Moderator"])),
        text("kolaborasi"),
      ],
    },
    {
      name: "KOMUNITAS",
      channels: [text("ngobrol"), text("fan-art"), text("clip-viral")],
    },
    {
      name: "KONTEN",
      channels: [
        text("ide-konten", privateFor(["Kreator", "Editor", "Moderator"])),
        text("jadwal-rilis"),
        text("draft-video"),
      ],
    },
    {
      name: "VOICE",
      channels: [voice("Ngobrol Bareng"), voice("Watch Party")],
    },
    {
      name: "STAF",
      channels: [text("staf", privateFor(["Kreator", "Editor", "Moderator"]))],
    },
  ],
});

const community = (): Blueprint => ({
  version: 1,
  server: { name: "Komunitas Umum" },
  roles: [
    role("Owner", "#e74c3c", ["Administrator"], { hoist: true, mentionable: true }),
    role("Moderator", "#f1c40f", ["ManageMessages", "KickMembers", "ModerateMembers", "MuteMembers"], { hoist: true, mentionable: true }),
    role("Helper", "#2ecc71", ["ManageMessages"], { hoist: true }),
    role("Member", "#3498db"),
    role("Muted", "#7f8c8d"),
  ],
  categories: [
    {
      name: "INFORMASI",
      channels: [
        text("selamat-datang"),
        text("pengumuman", readOnly(["Owner", "Moderator", "Helper"])),
        text("aturan", readOnly(["Owner", "Moderator"])),
      ],
    },
    {
      name: "UMUM",
      channels: [text("obrolan"), text("pertanyaan"), text("media")],
    },
    {
      name: "MINAT",
      channels: [text("teknologi"), text("musik"), text("seni")],
    },
    {
      name: "VOICE",
      channels: [voice("Lounge"), voice("Musik")],
    },
    {
      name: "STAF",
      channels: [text("staf-chat", privateFor(["Owner", "Moderator", "Helper"]))],
    },
  ],
});

export const TEMPLATES: TemplateMeta[] = [
  { key: "gaming", label: "Komunitas Gaming", description: "Squad, event, voice, dan tim moderasi.", emoji: "🎮", create: gaming },
  { key: "study", label: "Server Belajar", description: "Kelas, diskusi, tugas, dan ruang fokus.", emoji: "📚", create: study },
  { key: "startup", label: "Startup & Tim Produk", description: "HQ, produk, engineering, dan standup.", emoji: "🚀", create: startup },
  { key: "creator", label: "Kreator Konten", description: "Fans, fan art, jadwal rilis, dan watch party.", emoji: "🎬", create: creator },
  { key: "community", label: "Komunitas Umum", description: "Serbaguna: obrolan, minat, voice, staf.", emoji: "🌐", create: community },
];

export function getTemplate(key: TemplateKey): Blueprint {
  const t = TEMPLATES.find((t) => t.key === key) ?? TEMPLATES[0];
  return t.create();
}

/** Pilih template terdekat dari prompt, dipakai ketika AI belum dikonfigurasi. */
export function templateFromPrompt(prompt: string): { key: TemplateKey; blueprint: Blueprint } {
  const p = prompt.toLowerCase();
  const rules: [RegExp, TemplateKey][] = [
    [/(game|gaming|esport|minecraft|roblox|valorant|mlbb|pubg|dota|clash|turnamen)/, "gaming"],
    [/(belajar|study|sekolah|kampus|kelas|ujian|mahasiswa|kursus|les)/, "study"],
    [/(startup|bisnis|saham|kantor|tim|kerja|produk|saas|company|perusahaan)/, "startup"],
    [/(kreator|creator|konten|content|youtube|tiktok|stream|artis|musik|fanbase|vtuber)/, "creator"],
  ];
  for (const [re, key] of rules) {
    if (re.test(p)) return { key, blueprint: getTemplate(key) };
  }
  return { key: "community", blueprint: getTemplate("community") };
}
