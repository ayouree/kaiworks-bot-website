import createNextIntlPlugin from "next-intl/plugin";

/** @type {import("next").NextConfig} */
const nextConfig = {
  // Panduan AI dibaca dari disk saat runtime; pastikan ikut terbawa saat deploy.
  outputFileTracingIncludes: {
    "/api/ai/generate": ["./prompts/**/*"],
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withNextIntl(nextConfig);
