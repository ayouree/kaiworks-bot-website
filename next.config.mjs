/** @type {import('next').NextConfig} */
const nextConfig = {
  // Panduan AI dibaca dari disk saat runtime; pastikan ikut terbawa saat deploy.
  outputFileTracingIncludes: {
    "/api/ai/generate": ["./prompts/**/*"],
  },
};

export default nextConfig;
