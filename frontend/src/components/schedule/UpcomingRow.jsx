import { formatDateTime, isPast, relativeDay } from "../../utils/time";
import Icon from "../common/Icon";

export default function UpcomingRow({ item }) {
  const day = relativeDay(item.scheduledFor);
  const due = isPast(item.scheduledFor);

  return (
    <li className="flex items-start gap-4 p-4 sm:p-5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-container text-primary">
        <Icon name="event" size={22} />
      </span>
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate text-title-md text-on-surface">
            {item.title || "Untitled meeting"}
          </h3>
          {(due || day) && (
            <span
              className={`rounded-full px-2 py-0.5 text-label-sm ${due ? "bg-secondary-container/60 text-on-secondary-container" : "bg-primary/10 text-primary"}`}>
              {due ? "Due now" : day}
            </span>
          )}
        </div>
        <p className="text-body-md text-on-surface-variant">
          {formatDateTime(item.scheduledFor)}
        </p>
        <p className="font-mono text-body-sm text-on-surface-variant">
          {item.code}
        </p>
      </div>
    </li>
  );
}
