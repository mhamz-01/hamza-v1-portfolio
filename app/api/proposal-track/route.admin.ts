import { getSession } from "@/lib/dashboard/auth";
import { getProposalByToken, recordEvent } from "@/lib/proposals";

/**
 * Receives what a reader does on a private proposal: { token, visit, type, section?, seconds? }.
 * The token must match a live proposal. Bots, link previews and your own signed-in visits are ignored.
 * Always answers 204, so the page can't learn anything from the response.
 */
export const dynamic = "force-dynamic";

const BOT = /bot|crawl|spider|preview|headless|lighthouse|facebookexternalhit|slackbot|whatsapp|telegram|discord|curl|wget|python-requests/i;
const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  try {
    if (BOT.test(req.headers.get("user-agent") ?? "")) return done();
    if (Number(req.headers.get("content-length") ?? 0) > 2000) return done();
    const b = (await req.json()) as { token?: string; visit?: string; type?: string; section?: string; seconds?: number };
    if (typeof b.token !== "string" || typeof b.visit !== "string" || typeof b.type !== "string") return done();
    if (await getSession()) return done(); // that's you
    const p = await getProposalByToken(b.token);
    if (!p || !p.active) return done();
    await recordEvent(p.id, { visit: b.visit, type: b.type, section: b.section, seconds: b.seconds });
  } catch {
    /* tracking must never error */
  }
  return done();
}
