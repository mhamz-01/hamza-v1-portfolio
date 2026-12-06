import { writings } from "@/content/site";

/** "2026-12-01" -> "Dec 1, 2026" (UTC, so the build machine's timezone can't shift the day). */
export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** About 220 words a minute, never less than one. */
export const readingTime = (body: string[]) => {
  const words = body.join(" ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
};

/**
 * A post body is a list of strings, one block each. A small prefix picks the block type:
 *   "## Heading"   a section heading
 *   "> Quote"      a pull quote
 *   anything else  a paragraph
 */
export type Block = { type: "h2" | "quote" | "p"; text: string; id?: string };

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const toBlocks = (body: string[]): Block[] =>
  body.map((raw) => {
    const s = raw.trim();
    if (s.startsWith("## ")) { const text = s.slice(3); return { type: "h2", text, id: slugify(text) }; }
    if (s.startsWith("> ")) return { type: "quote", text: s.slice(2) };
    return { type: "p", text: s };
  });

/**
 * The posts either side of this one, by date. A published post only links to published posts;
 * a draft links to every post, so drafts can be previewed in order.
 */
export const neighbours = (slug: string, publishedOnly = true) => {
  const live = writings.filter((w) => !publishedOnly || w.published).sort((a, b) => b.date.localeCompare(a.date));
  const i = live.findIndex((w) => w.slug === slug);
  return { newer: i > 0 ? live[i - 1] : null, older: i >= 0 && i < live.length - 1 ? live[i + 1] : null };
};
