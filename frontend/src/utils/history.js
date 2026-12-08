// Helpers for the History page.

// "Time range" select -> start date (null = no limit). Computed when the
// request is made, so "Today" always means today.
export function rangeStart(range, now = new Date()) {
  if (range === "today")
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (range === "7d") return new Date(now.getTime() - 7 * 86_400_000);
  if (range === "30d") return new Date(now.getTime() - 30 * 86_400_000);
  return null;
}

const weekdayFmt = new Intl.DateTimeFormat(undefined, { weekday: "long" });
const dateFmt = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
});
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

// [{ key, label: "Today", dateText: "Dec 8, 2026", items: [...] }, ...]
// Keeps the order of `items` (the server already sorted them).
export function groupByDay(items, now = new Date()) {
  const today = dayKey(now);
  const yesterday = dayKey(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1),
  );
  const groups = [];

  for (const item of items) {
    const d = new Date(item.date);
    const key = dayKey(d);
    let group = groups.find((g) => g.key === key);
    if (!group) {
      const label =
        key === today
          ? "Today"
          : key === yesterday
            ? "Yesterday"
            : weekdayFmt.format(d);
      group = { key, label, dateText: dateFmt.format(d), items: [] };
      groups.push(group);
    }
    group.items.push(item);
  }
  return groups;
}
