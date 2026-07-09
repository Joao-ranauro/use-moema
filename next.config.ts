import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // O posthog-js faz requests com trailing slash; sem esta flag o Next
  // redireciona e quebra o ingest via /ingest
  skipTrailingSlashRedirect: true,
  async rewrites() {
    // Reverse proxy do PostHog — tracking primeiro-partido, fura ad-blockers
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://us-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://us.i.posthog.com/:path*",
      },
    ];
  },
  async redirects() {
    // www → domínio principal (308 permanente) — evita conteúdo duplicado no Google
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.usemoema.com.br" }],
        destination: "https://usemoema.com.br/:path*",
        permanent: true,
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
