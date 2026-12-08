/** Small calendar helpers shared by the booking screen (calendar file and "add to calendar" link). */

const icsDate = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, (c) => `\\${c}`);

export function buildIcs(e: { uid: string; start: number; end: number; title: string; description: string; location: string }) {
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//hamza-01.space//Booking//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${e.uid}@hamza-01.space`, `DTSTAMP:${icsDate(Date.now())}`, `DTSTART:${icsDate(e.start)}`, `DTEND:${icsDate(e.end)}`,
    `SUMMARY:${icsText(e.title)}`, `DESCRIPTION:${icsText(e.description)}`, ...(e.location ? [`LOCATION:${icsText(e.location)}`] : []),
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}

export const googleCalendarUrl = (e: { start: number; end: number; title: string; description: string; location: string }) =>
  "https://calendar.google.com/calendar/render?" + new URLSearchParams({
    action: "TEMPLATE", text: e.title, dates: `${icsDate(e.start)}/${icsDate(e.end)}`, details: e.description, location: e.location,
  }).toString();

export const validZone = (tz: string) => {
  try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); return true; } catch { return false; }
};
