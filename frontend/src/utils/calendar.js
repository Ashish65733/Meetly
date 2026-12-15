// "Add to calendar" for a scheduled meeting. No email or server needed: we hand
// the user's own calendar an event with the join link in it.

export const MEETING_MINUTES = 60; // calendar entries need an end; Meetly has no fixed length

// 2026-12-15T10:30:00.000Z -> 20261215T103000Z (calendar format, always UTC)
const stamp = (date) =>
  new Date(date)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
const endOf = (start) =>
  new Date(new Date(start).getTime() + MEETING_MINUTES * 60_000);

export const meetingLink = (code) => `${window.location.origin}/room/${code}`;
export const meetingName = (title) => title || "Meetly meeting";

export function googleCalendarUrl({ title, code, start }) {
  const link = meetingLink(code);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: meetingName(title),
    dates: `${stamp(start)}/${stamp(endOf(start))}`,
    details: `Join the Meetly meeting: ${link}`,
    location: link,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

// .ics text must escape \ ; , and newlines, and lines should be 75 characters or less.
const escapeText = (t) =>
  t.replace(/\\/g, "\\\\").replace(/[;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
const fold = (line) => (line.match(/.{1,74}/g) ?? [""]).join("\r\n ");

export function buildIcs({ title, code, start }) {
  const link = meetingLink(code);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Meetly//Schedule//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${code}@meetly`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(endOf(start))}`,
    `SUMMARY:${escapeText(meetingName(title))}`,
    `DESCRIPTION:${escapeText(`Join the Meetly meeting: ${link}`)}`,
    `LOCATION:${escapeText(link)}`,
    `URL:${link}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(fold).join("\r\n")}\r\n`;
}

export function downloadIcs(meeting) {
  const blob = new Blob([buildIcs(meeting)], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `meetly-${meeting.code}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
