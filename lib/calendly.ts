/**
 * Calendly's API, server side: the free times of your event, and booking one.
 * Needs CALENDLY_TOKEN (a Personal Access Token). SERVER ONLY: the token never reaches the browser.
 * Docs: developer.calendly.com (Scheduling API: POST /invitees, GET /event_type_available_times).
 */
if (typeof window !== "undefined") throw new Error("lib/calendly is server-only");

const API = "https://api.calendly.com";
const TOKEN = process.env.CALENDLY_TOKEN || "";
export const calendlyConfigured = () => TOKEN.length > 0;

type Json = Record<string, unknown>;

async function call(path: string, init?: RequestInit): Promise<{ status: number; json: Json }> {
  const r = await fetch(API + path, {
    ...init,
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
  });
  return { status: r.status, json: (await r.json().catch(() => ({}))) as Json };
}

type Question = { name: string; type: string; position: number; enabled: boolean; required: boolean; answer_choices?: string[] };
type EventType = { uri: string; duration: number; kind: string; scheduling_url: string; locations: { kind: string }[] | null; custom_questions: Question[]; is_paid: boolean };

/** Your user URI, read from the token itself (a Personal Access Token carries your user id), so the users:read scope isn't needed. */
function userUri() {
  try {
    const payload = JSON.parse(Buffer.from(TOKEN.split(".")[1], "base64url").toString()) as { user_uuid?: string };
    return payload.user_uuid ? `${API}/users/${payload.user_uuid}` : "";
  } catch {
    return "";
  }
}

let cached: { at: number; et: EventType } | null = null;

/** Your event type: CALENDLY_EVENT_TYPE if set, else the one whose link ends with the slug in `link`. */
export async function eventType(link: string): Promise<EventType> {
  if (cached && Date.now() - cached.at < 10 * 60_000) return cached.et;
  let uri = process.env.CALENDLY_EVENT_TYPE || "";
  let et: EventType | undefined;
  if (uri) {
    const id = uri.split("/").pop()!;
    et = ((await call(`/event_types/${id}`)).json.resource as EventType | undefined);
  } else {
    const user = userUri();
    if (!user) throw new Error("calendly auth");
    const list = await call(`/event_types?user=${encodeURIComponent(user)}&active=true&count=50`);
    const all = (list.json.collection as EventType[] | undefined) ?? [];
    const slug = link.replace(/\/$/, "").split("/").pop();
    et = all.find((e) => e.scheduling_url.replace(/\/$/, "").split("/").pop() === slug) ?? all.find((e) => e.kind === "solo" && !e.is_paid);
  }
  if (!et?.uri) throw new Error("calendly event type");
  cached = { at: Date.now(), et };
  return et;
}

let slotCache: { at: number; key: string; slots: number[] } | null = null;

/** Free start times (UTC ms) for the next 30 days. Cached for a minute so busy pages don't hit Calendly's rate limit. */
export async function availableTimes(link: string) {
  const et = await eventType(link);
  if (slotCache && slotCache.key === et.uri && Date.now() - slotCache.at < 60_000) return { minutes: et.duration, slots: slotCache.slots };
  const start = new Date(Date.now() + 90_000); // must not be in the past
  const end = new Date(start.getTime() + 30 * 86_400_000); // Calendly allows at most 31 days
  const q = new URLSearchParams({ event_type: et.uri, start_time: start.toISOString(), end_time: end.toISOString() });
  const r = await call(`/event_type_available_times?${q}`);
  if (r.status !== 200) throw new Error(`calendly slots ${r.status}`);
  const slots = ((r.json.collection as { status: string; start_time: string }[]) ?? [])
    .filter((t) => t.status === "available").map((t) => Date.parse(t.start_time)).filter(Number.isFinite).sort((a, b) => a - b);
  slotCache = { at: Date.now(), key: et.uri, slots };
  return { minutes: et.duration, slots };
}

export type BookResult =
  | { ok: true; end: number; minutes: number; rescheduleUrl: string; cancelUrl: string }
  | { ok: false; reason: "taken" | "limited" | "refused" };

/** Books the time in Calendly as `name`/`email`. Calendly then sends the invite and confirmation emails. */
export async function bookSlot(link: string, i: { start: number; name: string; email: string; message: string; tz: string }): Promise<BookResult> {
  const et = await eventType(link);
  if (et.is_paid) return { ok: false, reason: "refused" }; // the API can't book paid events

  // fill the event's own questions: our message goes into the first free-text one, other required ones get a neutral answer
  const qs = (et.custom_questions ?? []).filter((q) => q.enabled).sort((a, b) => a.position - b.position);
  let used = false;
  const qa: { question: string; answer: string; position: number }[] = [];
  for (const q of qs) {
    const text = q.type === "string" || q.type === "text";
    if (text && !used && i.message) { qa.push({ question: q.name, answer: i.message, position: q.position }); used = true; }
    else if (q.required) {
      if (q.type === "single_select" || q.type === "multi_select") { if (q.answer_choices?.[0]) qa.push({ question: q.name, answer: q.answer_choices[0], position: q.position }); }
      else if (q.type === "phone_number") return { ok: false, reason: "refused" }; // can't invent a number
      else qa.push({ question: q.name, answer: "-", position: q.position });
    }
  }

  // video/phone locations must match the event; free-text ones (address, "ask invitee") are left to Calendly
  const kind = et.locations?.[0]?.kind;
  const withLocation = kind && /_conference$|^inbound_call$/.test(kind);

  const r = await call("/invitees", {
    method: "POST",
    body: JSON.stringify({
      event_type: et.uri,
      start_time: new Date(i.start).toISOString(),
      invitee: { name: i.name, email: i.email, timezone: i.tz || "UTC" },
      ...(withLocation ? { location: { kind } } : {}),
      ...(qa.length ? { questions_and_answers: qa } : {}),
      tracking: { utm_source: "hamza-01.space", utm_medium: "booking-panel" },
    }),
  });
  if (r.status === 201) {
    slotCache = null; // that time is gone now
    const inv = (r.json.resource ?? {}) as { reschedule_url?: string; cancel_url?: string };
    return { ok: true, end: i.start + et.duration * 60_000, minutes: et.duration, rescheduleUrl: inv.reschedule_url ?? "", cancelUrl: inv.cancel_url ?? "" };
  }
  slotCache = null; // times may have changed
  // Calendly's free plan allows only a few API bookings a day: 429 means "use the Calendly page instead"
  if (r.status === 429) return { ok: false, reason: "limited" };
  const msg = JSON.stringify(r.json).toLowerCase();
  console.error("[calendly] booking refused", r.status, JSON.stringify(r.json).slice(0, 400)); // visible in the host's logs
  const taken = r.status === 409 || (r.status === 400 && /unavailable|no longer|already|taken|not available|booked/.test(msg));
  return { ok: false, reason: taken ? "taken" : "refused" };
}
