import { useEffect, useState } from "react";
import { greetingFor } from "../../utils/format";
import Icon from "../common/Icon";

const dateFmt = new Intl.DateTimeFormat(undefined, {
  weekday: "long",
  month: "short",
  day: "numeric",
});
const timeFmt = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export default function GreetingHeader({ name }) {
  const [now, setNow] = useState(() => new Date());

  // Update every 30s so the greeting and clock stay right.
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const firstName = name?.trim().split(/\s+/)[0] ?? "";

  return (
    <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
      <div className="max-w-2xl space-y-1">
        <h1 className="text-headline-lg-mobile text-on-surface sm:text-headline-lg">
          {greetingFor(now)}, {firstName} 👋
        </h1>
        <p className="text-body-lg text-on-surface-variant">
          Start a call in one click, or enter a room code to join your team.
        </p>
      </div>

      <div className="flex items-center gap-3 self-start rounded-xl bg-surface-container-lowest p-3 shadow-sm lg:self-auto">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container-high text-primary">
          <Icon name="calendar_today" size={22} />
        </span>
        <span className="flex flex-col pr-3">
          <span className="text-title-md text-on-surface">
            {dateFmt.format(now)}
          </span>
          <span className="text-label-sm font-medium text-on-surface-variant">
            {timeFmt.format(now)} · {timeZone}
          </span>
        </span>
      </div>
    </section>
  );
}
