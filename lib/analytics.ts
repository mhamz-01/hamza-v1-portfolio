/**
 * Umami analytics: settings and a tiny `track()` helper.
 *
 * Page views are counted automatically by the script (components/Analytics.tsx).
 * Use `track()` for actions that matter (booking, email). For plain links, the
 * attribute data-umami-event="name" is enough: Umami counts the click itself.
 */

/** Each hostname plus its www / bare twin, so a www redirect never stops visits being counted. */
function withWww(list: string): string {
  const hosts = list.split(",").map((h) => h.trim().toLowerCase()).filter(Boolean);
  const all = hosts.flatMap((h) => [h, h.startsWith("www.") ? h.slice(4) : `www.${h}`]);
  return [...new Set(all)].join(",");
}

export const umami = {
  /**
   * From your self-hosted Umami: Settings → Websites → Edit → Website ID.
   * Not a secret (it's visible in every page's source), so it can live here;
   * NEXT_PUBLIC_UMAMI_WEBSITE_ID overrides it if set.
   */
  websiteId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || "35ea1915-1fa7-4bbe-89e1-4a3cb4fd445c",
  /** Only count visits on these hostnames (comma-separated), so localhost and Vercel preview URLs stay out. */
  domains: withWww(process.env.NEXT_PUBLIC_UMAMI_DOMAINS || "hamza-01.space"),
  /**
   * "1" when the site runs on a server (Vercel): the script and its data go through
   * this site's own /stats/ path, which ad blockers mostly leave alone (see next.config.ts).
   * "0" for the static export, which loads the script from Umami directly.
   */
  proxied: process.env.NEXT_PUBLIC_UMAMI_PROXY === "1",
  /** Your self-hosted Umami (its own Vercel project, data in Neon). Keep in step with next.config.ts. */
  host: (process.env.NEXT_PUBLIC_UMAMI_HOST || "https://umami-analytics-lerl.vercel.app").replace(/\/$/, ""),
};

/** Every custom event the site sends, in one place (so the dashboard names stay consistent). */
export type AnalyticsEvent =
  | "book-call-open" // the booking window opened (data: from)
  | "booking-day-picked" // a day was picked in the booking calendar
  | "booking-slot-picked" // a time was picked
  | "booking-handoff" // the visitor was sent to Calendly to confirm
  | "email-copied"; // the email address was copied

type EventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: { track: (event: string, data?: EventData) => void };
  }
}

/** Send a custom event. Safe to call anywhere: does nothing if Umami isn't loaded or is blocked. */
export function track(event: AnalyticsEvent, data?: EventData) {
  try {
    window.umami?.track(event, data);
  } catch {
    /* analytics must never break the page */
  }
}
