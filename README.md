# KaiWorks Control Panel

Website untuk mengelola **KaiWorks Discord Bot** dari browser: login Discord, pilih server, lalu atur bot. Di dalamnya juga ada **Blueprint Studio** untuk merancang blueprint server Discord, mempratinjau hasilnya, dan mengirimkannya ke bot untuk dibangun otomatis.

Dibuat dengan Next.js 15 (App Router), TypeScript, Tailwind CSS 4, Auth.js (Discord OAuth), next-intl (ID/EN), dan zod.

## Fitur

- **Dashboard multi-server**: login Discord, daftar server yang boleh dikelola (`Manage Guild`), status bot per server.
- **Editor visual** role, kategori, channel teks/suara, dan izin khusus per role per channel.
- **Pratinjau ala Discord** (sidebar channel, chat, voice, daftar anggota) + tab daftar role + tab JSON.
- **Generator AI** yang memakai panduan `prompt.md` milik bot (`prompts/kaiworks-blueprint.md`), lewat API OpenAI-compatible (default: router BangunWeb).
- **Validasi persis aturan bot** sebelum dikirim: skema v1, batas jumlah, referensi role, konflik allow/deny, dan safety (maks. 3 role berizin sensitif).
- **Kirim ke bot**: memanggil `POST /api/build` milik bot → dapat `buildCode` → jalankan `/setup <kode>` di Discord.
- **Template siap pakai**: gaming, belajar, startup, kreator, komunitas umum.
- **Bahasa ID/EN** bisa diganti dari topbar.
- **Penyimpanan fleksibel**: file JSON (lokal), Postgres (`DATABASE_URL`), atau Redis (`REDIS_URL`).

## Menjalankan

```bash
npm install
```

Salin `.env.example` menjadi `.env.local`, lalu isi:

| Variabel      | Wajib | Keterangan                                                                 |
| ------------- | ----- | -------------------------------------------------------------------------- |
| `DISCORD_CLIENT_ID` | ya | Client ID aplikasi Discord (Developer Portal).                         |
| `DISCORD_CLIENT_SECRET` | ya | Client Secret aplikasi Discord.                                     |
| `AUTH_SECRET` | ya | Secret acak untuk Auth.js (`npx auth secret` atau string acak panjang).      |
| `AUTH_URL` | ya | URL website, mis. `http://localhost:3001` / `https://kaiworks.my.id`.        |
| `AI_BASE_URL` | tidak | Endpoint OpenAI-compatible. Default `https://router.bangunweb.com/v1`.      |
| `AI_API_KEY`  | tidak | Kunci AI. Tanpa ini, AI memakai template terdekat sebagai fallback.         |
| `AI_MODEL`    | tidak | Default `bw-swift`.                                                          |
| `BOT_API_URL` | ya    | Alamat Express API bot. Default `http://localhost:3000`.                     |
| `BOT_API_TOKEN` | ya  | Token ke API bot. Harus sama dengan `API_AUTH_TOKEN` di `.env` bot.          |
| `DATA_DIR`    | tidak | Lokasi penyimpanan JSON. Default `./data`.                                   |
| `DATABASE_URL` | tidak | Connection string Postgres. Jika diisi, penyimpanan memakai Postgres.      |
| `REDIS_URL`   | tidak | Connection string Redis (mis. `redis://127.0.0.1:6379`). Jika diisi, penyimpanan memakai Redis. |

Untuk login Discord, buat aplikasi di [Discord Developer Portal](https://discord.com/developers/applications) → OAuth2 → Redirect URL:

```
http://localhost:3001/api/auth/callback/discord
```

(untuk production: `https://kaiworks.my.id/api/auth/callback/discord`)

Jalankan API bot dari repo `kaiworks-bot-discord`, lalu:

```bash
npm run dev
```

> `npm run dev` berjalan di port **3001**, karena port 3000 dipakai API bot (`API_PORT` di `api/server.js`). Buka http://localhost:3001.

Produksi: `npm run build && npm start` (atur `PORT` bila perlu).

## Alur integrasi

1. **Rancang** blueprint di web (manual, template, atau AI).
2. **Simpan & kirim ke bot** → website memvalidasi blueprint dengan aturan bot, lalu memanggil `POST {BOT_API_URL}/api/build` dengan body `{ blueprint }`.
3. Bot membalas `buildCode` (`KW-XXXXXXXX`, berlaku 1 jam).
4. Jalankan **`/setup <kode>`** di server Discord tujuan; bot membangun role, kategori, channel, dan izinnya.

Website memanggil API bot **dari sisi server** (route `/api/bot/build`), jadi API bot tidak perlu mengaktifkan CORS.

## Format blueprint

Blueprint di web sama persis dengan `schemas/blueprintSchema.js` milik bot:

```json
{
  "version": 1,
  "server": { "name": "Nama Server" },
  "roles": [
    { "name": "Admin", "color": "#e74c3c", "permissions": ["Administrator"], "hoist": true, "mentionable": true }
  ],
  "categories": [
    {
      "name": "UMUM",
      "channels": [
        { "name": "obrolan", "type": "text" },
        { "name": "Lounge", "type": "voice" },
        {
          "name": "staf",
          "type": "text",
          "permissions": [{ "role": "@everyone", "allow": [], "deny": ["ViewChannel"] }]
        }
      ]
    }
  ]
}
```

Batas yang divalidasi: maks. 25 role, 30 kategori, 50 channel/kategori, 100 channel total, maks. 3 role dengan izin sensitif (`Administrator`, `ManageGuild`, `ManageRoles`, `ManageChannels`, `BanMembers`, `KickMembers`, `ModerateMembers`). Role `@everyone` hanya boleh dipakai di `permissions` channel, bukan di daftar role.

## Struktur

```
prompts/kaiworks-blueprint.md     Panduan AI (salinan prompt.md bot)
src/app/(studio)/page.tsx          Dashboard Blueprint Studio
src/app/(studio)/blueprints/[id]/page.tsx   Editor + pratinjau
src/app/dashboard/                Panel: server list & overview per server
src/app/login/                    Halaman login Discord
src/app/api/auth/                 Auth.js (Discord OAuth)
src/app/api/blueprints/           CRUD blueprint (penyimpanan JSON/Postgres/Redis)
src/app/api/ai/generate/          Generator AI
src/app/api/bot/build/            Proxy ke POST /api/build milik bot
src/app/api/bot/health/           Cek koneksi API bot
src/auth.ts                       Konfigurasi Auth.js (Discord)
src/i18n/                         Konfigurasi next-intl (ID/EN)
messages/                         Terjemahan id.json & en.json
src/components/                   Editor, pratinjau Discord, dashboard, app shell
src/lib/blueprint.ts              Skema, normalisasi, validasi format bot
src/lib/discord.ts                Fetch guild user + cek Manage Guild
src/lib/bot.ts                    Client ke API bot
src/lib/templates.ts              Template blueprint
src/lib/store.ts                  Pemilih penyimpanan (file/PostgreSQL/Redis)
src/middleware.ts                 Proteksi halaman dashboard & API
```

Panduan AI disalin dari repo bot. Bila `prompt.md` bot diperbarui, salin ulang ke `prompts/kaiworks-blueprint.md`.

## Deploy

### Vercel

Vercel tidak punya filesystem permanen, jadi blueprint disimpan di **Postgres** (`DATABASE_URL`) atau **Redis** (`REDIS_URL`). Pilih salah satu; jika keduanya kosong, file JSON dipakai (lokal). Penyimpanan dipilih otomatis: `REDIS_URL` > `DATABASE_URL`/`POSTGRES_URL` > file JSON.

1. Import repo ini di Vercel.
2. Tambahkan database Postgres dari Marketplace (Vercel Postgres / Neon / Supabase), lalu pastikan connection string tersedia di project. Yang dikenali otomatis: `DATABASE_URL`, `POSTGRES_URL`, `DATABASE_URL_POSTGRES_URL`, `DATABASE_URL_POSTGRES_PRISMA_URL`, `DATABASE_URL_POSTGRES_URL_NON_POOLING` (integrasi Supabase di Vercel memakai nama berawalan `DATABASE_URL_`). Tabel `blueprints` dibuat otomatis saat pertama dipakai.
   - Atau tambahkan Redis via Marketplace (mis. Upstash) dan set `REDIS_URL` (mis. string koneksi TCP seperti `rediss://default:<token>@<host>:6379`).
3. Isi environment variables di Vercel:

   | Variabel | Nilai |
   | --- | --- |
   | `DATABASE_URL` atau `REDIS_URL` | connection string Postgres / Redis (sesuatu yang harus diisi) |
   | `BOT_API_URL` | alamat API bot yang **bisa dijangkau dari internet** |
   | `BOT_API_TOKEN` | sama dengan `API_AUTH_TOKEN` di `.env` bot |
   | `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` | OAuth2 aplikasi Discord |
   | `AUTH_SECRET` | secret acak untuk Auth.js |
   | `AUTH_URL` | `https://kaiworks.my.id` |
   | `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL` | konfigurasi AI |

4. Deploy. Semua halaman dinamis, jadi tidak ada data yang diakses saat build.

> **Penting:** `BOT_API_URL=http://localhost:3000` hanya jalan di mesinmu sendiri. Dari Vercel, API bot harus publik (hosting VPS, atau tunnel seperti Cloudflare Tunnel/ngrok) dan tetap dilindungi `API_AUTH_TOKEN`.

### Docker

`Dockerfile` dan `docker-compose.yml` juga tersedia untuk VPS.

1. Salin konfigurasi: `cp .env.example .env`, lalu isi nilainya.
2. Jalankan:

   ```bash
   docker compose up -d --build
   ```

3. Buka `http://localhost:3001` (port host; bot API memakai 3000).

Catatan deploy:

- Blueprint disimpan di volume `blueprint-data` (`/app/data`), tetap aman saat container diganti.
- Di dalam container, `BOT_API_URL` biasanya `http://host.docker.internal:3000` bila API bot ada di host yang sama.
- Login memakai Discord OAuth; daftarkan callback URL yang sesuai domain (HTTPS) di Developer Portal.
- Jangan membuka API bot ke internet publik tanpa `API_AUTH_TOKEN`; website memanggilnya dari sisi server.

### Tanpa Docker

```bash
npm ci
npm run build
```

Lalu jalankan di port pilihan (mis. 3001 karena bot API di 3000):

```powershell
$env:PORT=3001; npm start
```

Pastikan folder `data/` dapat ditulis (tanpa `DATABASE_URL`) dan folder `prompts/` ikut terkirim.

## Catatan produksi

- Penyimpanan: Redis bila `REDIS_URL` diatur, lalu Postgres bila `DATABASE_URL` diatur, selain itu file JSON di `data/` (di-gitignore).
- API bot memakai autentikasi shared secret (`Authorization: Bearer <API_AUTH_TOKEN>`) yang dikirim dari sisi server website. Website memakai login Discord OAuth; akses per server dicek lewat permission `Manage Guild`.
- `.env`, `.env.local`, dan token bot berisi rahasia dan tidak boleh di-commit.
