import Script from "next/script";
import { umami } from "@/lib/analytics";

/**
 * Loads the Umami script on every page (rendered once, in app/layout.tsx).
 * Renders nothing until NEXT_PUBLIC_UMAMI_WEBSITE_ID is set.
 *
 * - data-domains: only the live domain is counted (local dev and previews are ignored).
 * - data-do-not-track: visitors whose browser asks not to be tracked are skipped.
 * - Proxied (Vercel): /stats/script.js, and the script then sends to /stats/api/send on
 *   this same domain. Static export: straight from the Umami host.
 */
export default function Analytics() {
  // never count your own local testing (npm run dev)
  if (!umami.websiteId || process.env.NODE_ENV !== "production") return null;
  const src = umami.proxied ? "/stats/script.js" : `${umami.host}/script.js`;
  return (
    <Script
      src={src}
      data-website-id={umami.websiteId}
      data-domains={umami.domains || undefined}
      data-do-not-track="true"
      strategy="afterInteractive"
    />
  );
}
