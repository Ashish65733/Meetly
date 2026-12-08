export function greetingFor(date = new Date()) {
  const h = date.getHours();
  if (h < 5) return "Good night";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const timeFmt = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});
const dateFmt = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
});

// "Today, 10:30 AM" / "Yesterday, 3:00 PM" / "Dec 3, 3:00 PM"
export function formatWhen(ts, now = new Date()) {
  const d = new Date(ts);
  const startOfDay = (x) =>
    new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffDays = Math.round((startOfDay(now) - startOfDay(d)) / 86_400_000);
  const day =
    diffDays === 0 ? "Today" : diffDays === 1 ? "Yesterday" : dateFmt.format(d);
  return `${day}, ${timeFmt.format(d)}`;
}

export function formatTime(ts) {
  return timeFmt.format(new Date(ts));
}
