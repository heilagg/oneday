import type { NextConfig } from "next";

const isStatic = process.env.NEXT_PUBLIC_STATIC === "1";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // `npm run build:static`: plain files in out/. Only .tsx files are routes there, which leaves out
  // the API (route.ts): it needs a server, and so do the headers and the redirect below.
  ...(isStatic ? {
    output: "export" as const,
    pageExtensions: ["tsx"],
    trailingSlash: true,
    basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  } : { headers, redirects }),
};

async function headers() {
  return [{
    source: "/:path*",
    headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
    ],
  }, { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" }] }];
}

async function redirects() {
  return [{ source: "/", destination: "/en", permanent: false }];
}

export default nextConfig;
