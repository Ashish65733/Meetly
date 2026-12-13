import { daysAgo, formatDateShort, formatTimeOfDay, localParts } from "./time";

// Greeting for the viewer's local hour.
export function greetingFor(date = new Date()) {
  const h = localParts(date).hour;
  if (h < 5) return "Good night";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

// "Today, 10:30 AM" / "Yesterday, 3:00 PM" / "13 Dec, 3:00 PM"  (viewer's time)
export function formatWhen(ts, now = new Date()) {
  const diff = daysAgo(ts, now);
  const day =
    diff === 0 ? "Today" : diff === 1 ? "Yesterday" : formatDateShort(ts);
  return `${day}, ${formatTimeOfDay(ts)}`;
}

export function formatTime(ts) {
  return formatTimeOfDay(ts);
}
