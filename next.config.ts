import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    const legacyAbhayAiSlug = "bihars-ai-push-abhay-kumar-singhs-implementation-mandate-and-nitish-mishras-poli-mryok25s";
    const abhayAiSlug = "abhay-kumar-singhs-bihar-ai-mandate";

    return [
      { source: "/chit-chat", destination: "/chitchat", permanent: true },
      { source: "/events/ai-public-policy", destination: "/chitchat", permanent: false },
      {
        source: `/blog/${legacyAbhayAiSlug}`,
        destination: `/lok-post/${abhayAiSlug}`,
        permanent: true,
      },
      {
        source: `/lok-post/${legacyAbhayAiSlug}`,
        destination: `/lok-post/${abhayAiSlug}`,
        permanent: true,
      },
    ];
  },
  // Matching is case-insensitive, so this serves /chitchat for /ChitChat etc.
  // (a redirect here would loop on /chitchat itself).
  async rewrites() {
    return [{ source: "/chitchat", destination: "/chitchat" }];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "firebasestorage.googleapis.com" },
      { protocol: "https", hostname: "storage.googleapis.com" },
      { protocol: "https", hostname: "*.googleusercontent.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
  },
  compress: true,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts", "framer-motion"],
  },
};

export default nextConfig;
