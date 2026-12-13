import { dayKey, dayStart, formatDateLong, formatWeekday } from "./time";

// Helpers for the History page. "Days" are the viewer's own calendar days.

// "Time range" select -> start date (null = no limit). Computed when the
// request is made, so "Today" always means since midnight, viewer's time.
export function rangeStart(range, now = new Date()) {
  if (range === "today") return dayStart(now);
  if (range === "7d") return new Date(now.getTime() - 7 * 86_400_000);
  if (range === "30d") return new Date(now.getTime() - 30 * 86_400_000);
  return null;
}

// [{ key, label: "Today", dateText: "13 Dec 2026", items: [...] }, ...]
// Keeps the order of `items` (the server already sorted them).
export function groupByDay(items, now = new Date()) {
  const today = dayKey(now);
  const yesterday = dayKey(new Date(dayStart(now).getTime() - 1));
  const groups = [];

  for (const item of items) {
    const key = dayKey(item.date);
    let group = groups.find((g) => g.key === key);
    if (!group) {
      const label =
        key === today
          ? "Today"
          : key === yesterday
            ? "Yesterday"
            : formatWeekday(item.date);
      group = { key, label, dateText: formatDateLong(item.date), items: [] };
      groups.push(group);
    }
    group.items.push(item);
  }
  return groups;
}
