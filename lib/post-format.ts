/**
 * The post format: plain text with a few simple marks, written in the dashboard editor.
 * Pure functions with no server code, so the public post page and the editor's live preview
 * share one parser and always look the same.
 *
 * Blocks (separated by a blank line):
 *   ## Heading           ### Smaller heading
 *   > A pull quote
 *   - bullet item        1. numbered item
 *   ```  code  ```       ---  (a divider)
 *   anything else is a paragraph
 *
 * Inside text:  **bold**   *italic*   `code`   [link text](https://…)
 *
 * Nothing is ever rendered as raw HTML: text becomes React text nodes, and links only
 * allow http(s), mailto, and on-site paths.
 */

export type Inline =
  | { t: "text"; v: string }
  | { t: "b" | "i"; c: Inline[] }
  | { t: "code"; v: string }
  | { t: "a"; href: string; c: Inline[] };

export type Block =
  | { type: "h2" | "h3"; text: string; id: string }
  | { type: "p" | "quote"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "code"; text: string }
  | { type: "hr" };

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

const isUl = (l: string) => /^\s*[-*]\s+/.test(l);
const isOl = (l: string) => /^\s*\d+[.)]\s+/.test(l);

export function toBlocks(body: string): Block[] {
  const lines = body.replace(/\r\n?/g, "\n").split("\n");
  const out: Block[] = [];
  const ids = new Map<string, number>();
  const uniqueId = (text: string) => {
    const base = slugify(text) || "section";
    const n = ids.get(base) ?? 0;
    ids.set(base, n + 1);
    return n ? `${base}-${n + 1}` : base;
  };
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const s = line.trim();
    if (!s) { i++; continue; }

    if (s.startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) code.push(lines[i++]);
      i++; // closing fence (or end of text)
      out.push({ type: "code", text: code.join("\n") });
      continue;
    }
    if (/^(-{3,}|\*{3,})$/.test(s)) { out.push({ type: "hr" }); i++; continue; }
    if (s.startsWith("### ")) { const text = s.slice(4).trim(); out.push({ type: "h3", text, id: uniqueId(text) }); i++; continue; }
    if (s.startsWith("## ")) { const text = s.slice(3).trim(); out.push({ type: "h2", text, id: uniqueId(text) }); i++; continue; }
    if (s.startsWith("# ")) { const text = s.slice(2).trim(); out.push({ type: "h2", text, id: uniqueId(text) }); i++; continue; }
    if (s.startsWith(">")) {
      const q: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) q.push(lines[i++].trim().replace(/^>\s?/, ""));
      out.push({ type: "quote", text: q.join(" ").trim() });
      continue;
    }
    if (isUl(line) || isOl(line)) {
      const ordered = isOl(line);
      const items: string[] = [];
      while (i < lines.length && lines[i].trim() && (ordered ? isOl(lines[i]) : isUl(lines[i]))) {
        items.push(lines[i++].replace(ordered ? /^\s*\d+[.)]\s+/ : /^\s*[-*]\s+/, "").trim());
      }
      out.push({ type: ordered ? "ol" : "ul", items });
      continue;
    }
    // paragraph: runs until a blank line or the start of another block
    const p: string[] = [];
    while (i < lines.length) {
      const t = lines[i].trim();
      if (!t || t.startsWith("```") || t.startsWith(">") || /^#{1,3} /.test(t) || isUl(lines[i]) || isOl(lines[i]) || /^(-{3,}|\*{3,})$/.test(t)) break;
      p.push(t);
      i++;
    }
    out.push({ type: "p", text: p.join(" ") });
  }
  return out;
}

/** Only these link targets are allowed; anything else renders as plain text. */
export const safeHref = (href: string) => {
  const h = href.trim();
  return /^(https?:\/\/|mailto:)/i.test(h) || (h.startsWith("/") && !h.startsWith("//")) || h.startsWith("#") ? h : null;
};

const INLINE = /(`[^`\n]+`)|(\*\*[^*\n]+?\*\*)|(\[[^\]\n]+\]\([^)\s]+\))|(\*[^*\n]+?\*)|(_[^_\n]+?_)/;

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let rest = text;
  while (rest) {
    const m = INLINE.exec(rest);
    if (!m) { out.push({ t: "text", v: rest }); break; }
    if (m.index > 0) out.push({ t: "text", v: rest.slice(0, m.index) });
    const tok = m[0];
    if (m[1]) out.push({ t: "code", v: tok.slice(1, -1) });
    else if (m[2]) out.push({ t: "b", c: parseInline(tok.slice(2, -2)) });
    else if (m[3]) {
      const lm = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(tok)!;
      const href = safeHref(lm[2]);
      out.push(href ? { t: "a", href, c: parseInline(lm[1]) } : { t: "text", v: lm[1] });
    } else out.push({ t: "i", c: parseInline(tok.slice(1, -1)) });
    rest = rest.slice(m.index + tok.length);
  }
  return out;
}

/** Plain text of a body (marks removed), for word counts and summaries. */
export const plainText = (body: string) =>
  body.replace(/```[\s\S]*?```/g, " ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[#>*_`-]/g, " ");

export const wordCount = (body: string) => plainText(body).split(/\s+/).filter(Boolean).length;

/** About 220 words a minute, never less than one. */
export const readingTime = (body: string) => Math.max(1, Math.round(wordCount(body) / 220));

/** "2026-12-01" -> "Dec 1, 2026" (UTC, so a server's timezone can't shift the day). */
export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
