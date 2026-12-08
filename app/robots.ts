import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";

export const dynamic = "force-static";

// Search engines AND AI answer engines are welcome: the goal is to be found and cited.
const aiCrawlers = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User",
  "ClaudeBot", "Claude-SearchBot", "Claude-User",
  "PerplexityBot", "Perplexity-User",
  "Google-Extended", "Applebot-Extended", "Bingbot", "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    // the private dashboard and the analytics path stay out of every index
    // (the dashboard also sends noindex headers and requires a login)
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/dashboard", "/stats/", "/proposal/"] },
      ...aiCrawlers.map((ua) => ({ userAgent: ua, allow: "/", disallow: ["/dashboard", "/stats/", "/proposal/"] })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
