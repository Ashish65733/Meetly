// ─────────────────────────────────────────────────────────────────────────────
// ONE place for time. Times are stored and sent as real moments (ISO/UTC) and
// only turned into text here, in the VIEWER'S OWN time zone (whatever their
// browser is set to). Someone in India sees IST, someone in London sees GMT/BST.
//
// Day maths (today / yesterday / start of day) uses local Date constructors,
// which stay correct across daylight-saving changes.
// ─────────────────────────────────────────────────────────────────────────────
export const TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;
const DAY_MS = 86_400_000;

// Short zone name for the viewer: "IST" for India, otherwise e.g. "GMT+1", "PST".
export function tzLabel(ts = new Date()) {
  if (TIME_ZONE === "Asia/Kolkata" || TIME_ZONE === "Asia/Calcutta")
    return "IST";
  const part = new Intl.DateTimeFormat("en-US", { timeZoneName: "short" })
    .formatToParts(new Date(ts))
    .find((p) => p.type === "timeZoneName");
  return part?.value ?? TIME_ZONE;
}

// Calendar fields of a moment in the viewer's zone (month is 0-11, like Date).
export function localParts(ts) {
  const d = new Date(ts);
  return {
    year: d.getFullYear(),
    month: d.getMonth(),
    day: d.getDate(),
    hour: d.getHours(),
    minute: d.getMinutes(),
  };
}

// 00:00 (viewer's time) of the day containing `ts`.
export function dayStart(ts) {
  const { year, month, day } = localParts(ts);
  return new Date(year, month, day);
}

// "2026-12-13": same string for every moment of one local day (used for grouping).
export function dayKey(ts) {
  const { year, month, day } = localParts(ts);
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

// How many calendar days `ts` is before `now` (0 = today, 1 = yesterday, -1 = tomorrow).
export function daysAgo(ts, now = new Date()) {
  return Math.round((dayStart(now) - dayStart(ts)) / DAY_MS);
}

const fmt = (options) => new Intl.DateTimeFormat(undefined, options);
const timeFmt = fmt({ hour: "numeric", minute: "2-digit" });
const dateShortFmt = fmt({ month: "short", day: "numeric" });
const dateLongFmt = fmt({ month: "short", day: "numeric", year: "numeric" });
const weekdayFmt = fmt({ weekday: "long" });
const weekdayDateFmt = fmt({ weekday: "long", month: "short", day: "numeric" });
const dateTimeFmt = fmt({
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

export const formatTimeOfDay = (ts) => timeFmt.format(new Date(ts)); // "4:30 PM"
export const formatDateShort = (ts) => dateShortFmt.format(new Date(ts)); // "13 Dec"
export const formatDateLong = (ts) => dateLongFmt.format(new Date(ts)); // "13 Dec 2026"
export const formatWeekday = (ts) => weekdayFmt.format(new Date(ts)); // "Sunday"
export const formatWeekdayDate = (ts) => weekdayDateFmt.format(new Date(ts)); // "Sunday, 13 Dec"
export const formatDateTime = (ts) =>
  `${dateTimeFmt.format(new Date(ts))} ${tzLabel(ts)}`; // "Sun, 13 Dec, 4:30 PM IST"

// <input type="date"> + <input type="time"> values (the viewer's own time) -> a real moment.
export function fromInputs(dateStr, timeStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || !/^\d{2}:\d{2}$/.test(timeStr))
    return null;
  const d = new Date(`${dateStr}T${timeStr}:00`); // no offset = browser's time zone
  return Number.isNaN(d.getTime()) ? null : d;
}

// A moment -> the values for <input type="date"> and <input type="time">.
export function toInputs(ts) {
  const { year, month, day, hour, minute } = localParts(ts);
  const p = (n) => String(n).padStart(2, "0");
  return {
    date: `${year}-${p(month + 1)}-${p(day)}`,
    time: `${p(hour)}:${p(minute)}`,
  };
}

// Export-friendly: "2026-12-13 16:30". 
export function formatStamp(ts) {
  const { date, time } = toInputs(ts);
  return `${date} ${time}`;
}

// The next half hour from now, as input values: a sensible default for "schedule a meeting".
export function nextHalfHour(now = new Date()) {
  const d = new Date(now);
  d.setSeconds(0, 0);
  d.setMinutes(d.getMinutes() < 30 ? 30 : 60); // 60 rolls over to the next hour
  return toInputs(d);
}

export const isPast = (ts) => new Date(ts).getTime() < Date.now();

// "Today" / "Tomorrow" for a moment in the viewer's time, otherwise null.
export function relativeDay(ts) {
  const diff = daysAgo(ts);
  return diff === 0 ? "Today" : diff === -1 ? "Tomorrow" : null;
}
