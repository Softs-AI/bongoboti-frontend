/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production";

const nextConfig = {
  images: {
    // Optimization is ON (the primary LCP fix — the hero is served as resized
    // AVIF/WebP at device width instead of the full ~2400px original).
    // With optimization enabled, every remote image host must be allowed or the
    // page throws at render time. Content images can come from the backend on
    // arbitrary hosts, so we allow any HTTPS source: an unreachable host then
    // degrades to a broken image instead of crashing the whole route.
    // Trade-off: this leaves the image optimizer open to any URL. To lock it
    // down, replace the wildcard with an explicit per-host allowlist.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400, // 31 days — keep optimized variants warm in cache
    unoptimized: true,
  },
  ...(isProd ? { output: "standalone" } : {}),
  compress: true,
  // The hero film: file names carry a version, so browsers may keep them.
  async headers() {
    return [
      {
        source: "/video/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  serverExternalPackages: [
    "@react-pdf/renderer",
    "html2canvas",
    "jspdf",
    "jsbarcode",
  ],
  turbopack: {},
  experimental: {
    // Rewrites `import { FaX } from "react-icons/fa"` into a direct deep import
    // so the dev server compiles one icon module instead of the whole barrel.
    // react-icons alone is 77MB of source across these subpaths — without this
    // every barrel is fully compiled and cached, which is what pushed the
    // Turbopack dev cache past 7GB. Every subpath imported anywhere in src/
    // must be listed here; a missing one silently falls back to the full barrel.
    optimizePackageImports: [
      "react-icons",
      "react-icons/ai",
      "react-icons/bi",
      "react-icons/bs",
      "react-icons/cg",
      "react-icons/ci",
      "react-icons/fa",
      "react-icons/fa6",
      "react-icons/fi",
      "react-icons/gi",
      "react-icons/go",
      "react-icons/hi",
      "react-icons/hi2",
      "react-icons/io",
      "react-icons/io5",
      "react-icons/md",
      "react-icons/pi",
      "react-icons/ri",
      "react-icons/rx",
      "react-icons/tb",
      "react-icons/vsc",
      "lucide-react",
      "@headlessui/react",
    ],
    // Target ceiling for Turbopack's native (Rust) allocator. Without it the
    // dev server grows to fill available RAM; the 16GB machine here was seeing
    // ~11GB RSS. Dev only — builds are short-lived and want the headroom.
    ...(isProd ? {} : { turbopackMemoryLimit: 4 * 1024 * 1024 * 1024 }),
  },
  // Only applies to `npm run dev:webpack`; ignored under --turbopack.
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        ...config.watchOptions,
        ignored: ["**/node_modules/**", "**/.git/**", "**/.next/cache/**"],
      };
    }

    return config;
  },
};

module.exports = nextConfig;
