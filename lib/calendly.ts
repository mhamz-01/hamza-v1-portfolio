/**
 * Calendly's API, server side: the free times of your event. Booking happens on Calendly's own page.
 * Needs CALENDLY_TOKEN (a Personal Access Token). SERVER ONLY: the token never reaches the browser.
 * Docs: developer.calendly.com (GET /event_types, GET /event_type_available_times).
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

type EventType = { uri: string; duration: number; kind: string; scheduling_url: string; is_paid: boolean };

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
