import { bookSlot, calendlyConfigured } from "@/lib/calendly";
import { validZone } from "@/lib/booking-time";
import { person } from "@/content/site";

/**
 * Public: book a slot. Body { start, name, email, message, tz, website }.
 * Validates, limits abuse, then books it in Calendly (which emails both sides). Answers with what
 * the confirmation screen needs, or an error the screen can show (with a Calendly fallback link).
 */
export const dynamic = "force-dynamic";

const hits = new Map<string, number[]>(); // best-effort limit per IP, in this server instance
const LIMIT = 6, WINDOW = 3_600_000;

const bad = (error: string, status = 400) => Response.json({ ok: false, error }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  if (!calendlyConfigured()) return bad("Booking is not available right now.", 503);
  if (Number(req.headers.get("content-length") ?? 0) > 6000) return bad("That is too long.");

  const ip = (req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown").trim();
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) return bad("Too many attempts. Please try again later.", 429);
  hits.set(ip, [...recent, now]);

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return bad("Something went wrong. Please try again."); }
  if (typeof b.website === "string" && b.website) return Response.json({ ok: true }); // honeypot: a bot filled it

  const start = Number(b.start);
  const name = String(b.name ?? "").trim().slice(0, 120);
  const email = String(b.email ?? "").trim().slice(0, 200);
  const message = String(b.message ?? "").replace(/\r\n?/g, "\n").trim().slice(0, 1500);
  const tz = String(b.tz ?? "").slice(0, 60);
  if (!Number.isFinite(start) || start < now) return bad("Pick a time first.");
  if (name.length < 2) return bad("Please add your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad("That email doesn’t look right.");

  try {
    const r = await bookSlot(person.calendly, { start, name, email, message, tz: validZone(tz) ? tz : "UTC" });
    if (r.ok) {
      return Response.json(
        { ok: true, booking: { start, end: r.end, minutes: r.minutes, rescheduleUrl: r.rescheduleUrl, cancelUrl: r.cancelUrl } },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    if (r.reason === "taken") return bad("Sorry, that time was just taken. Please pick another.", 409);
    if (r.reason === "limited") return bad("Instant booking is busy right now. You can finish on Calendly in one click, with your details filled in.", 503);
    return bad("We couldn’t book that automatically.", 502);
  } catch {
    return bad("We couldn’t book that automatically.", 502);
  }
}
