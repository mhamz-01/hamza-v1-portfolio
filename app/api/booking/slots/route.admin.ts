import { availableTimes, calendlyConfigured } from "@/lib/calendly";
import { person } from "@/content/site";

/** Public: the free start times (UTC ms) the calendar shows, read live from Calendly. */
export const dynamic = "force-dynamic";

export async function GET() {
  if (!calendlyConfigured()) return Response.json({ error: "unavailable" }, { status: 503 });
  try {
    const { minutes, slots } = await availableTimes(person.calendly);
    return Response.json({ minutes, slots }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
