import type { NextConfig } from "next";

// `npm run export` builds a static copy (used for the hosted preview).
// Deploying to Vercel or any Node host: just `npm run build`.
const isExport = process.env.STATIC_EXPORT === "1";

// Umami analytics host: your self-hosted Umami (keep in step with lib/analytics.ts).
const umamiHost = (process.env.NEXT_PUBLIC_UMAMI_HOST || "https://umami-analytics-lerl.vercel.app").replace(/\/$/, "");

// Strict headers for the private dashboard (/dashboard and /dashboard/login)
const dashboardHeaders = [
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }, // never in search results
  { key: "Cache-Control", value: "private, no-store, max-age=0" }, // never cached by the browser or a CDN
  { key: "X-Frame-Options", value: "DENY" }, // can't be framed by another site (clickjacking)
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // tells components/Analytics.tsx whether the /stats/ proxy below exists
  env: { NEXT_PUBLIC_UMAMI_PROXY: isExport ? "0" : "1" },
  // Pages named *.admin.tsx (the private dashboard) need a server for login and the Umami API,
  // so they're only built on a server host; the static export leaves them out entirely.
  pageExtensions: isExport ? ["tsx", "ts"] : ["tsx", "ts", "admin.tsx", "admin.ts"],
  ...(isExport
    ? { output: "export", trailingSlash: true, images: { unoptimized: true } }
    : {
        // Serve Umami through this site's own domain, so ad blockers are far less likely
        // to block it (a static export can't do rewrites, so it loads from Umami directly).
        async rewrites() {
          return [
            { source: "/stats/script.js", destination: `${umamiHost}/script.js` },
            { source: "/stats/api/send", destination: `${umamiHost}/api/send` },
          ];
        },
        async headers() {
          return [
            { source: "/dashboard", headers: dashboardHeaders },
            { source: "/dashboard/:path*", headers: dashboardHeaders },
            // private proposals: never indexed, never cached by a CDN, no referrer leaks
            { source: "/proposal/:path*", headers: [
              { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
              { key: "Cache-Control", value: "private, no-store, max-age=0" },
              { key: "Referrer-Policy", value: "no-referrer" },
            ] },
          ];
        },
      }),
};

export default nextConfig;
