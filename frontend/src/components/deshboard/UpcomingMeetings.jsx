import { Link } from "react-router-dom";
import { formatDateTime, isPast, relativeDay } from "../../utils/time";
import Icon from "../common/Icon";

const SHOW = 3;

// Dashboard teaser for the Schedule page: the next few meetings you planned.
export default function UpcomingMeetings({ status, items, onRetry }) {
  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-0.5">
          <h2 className="text-headline-sm text-on-surface">
            Upcoming meetings
          </h2>
          <p className="text-body-md text-on-surface-variant">
            What you have planned next.
          </p>
        </div>
        <Link
          to="/schedule"
          className="flex shrink-0 items-center gap-1 text-label-md font-semibold text-primary hover:text-primary-container">
          {items.length ? "Manage schedule" : "Schedule a meeting"}
          <Icon name="arrow_forward" size={18} />
        </Link>
      </div>

      {status === "loading" && (
        <div
          aria-busy="true"
          aria-label="Loading upcoming meetings"
          className="h-20 animate-pulse rounded-xl bg-surface-container-lowest shadow-sm motion-reduce:animate-none"
        />
      )}

      {status === "error" && (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
          <p className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Icon name="error" size={18} className="text-error" />
            Couldn't load your upcoming meetings.
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="text-label-md font-semibold text-primary hover:text-primary-container">
            Try again
          </button>
        </div>
      )}

      {status === "ready" && items.length === 0 && (
        <p className="rounded-xl bg-surface-container-lowest p-5 text-body-md text-on-surface-variant shadow-sm">
          Nothing scheduled. Plan a meeting ahead and share the link in advance.
        </p>
      )}

      {status === "ready" && items.length > 0 && (
        <ul className="divide-y divide-surface-container-high/50 overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm">
          {items.slice(0, SHOW).map((item) => {
            const day = isPast(item.scheduledFor)
              ? "Due now"
              : relativeDay(item.scheduledFor);
            return (
              <li
                key={item.code}
                className="flex items-center justify-between gap-3 p-4 sm:p-5">
                <div className="flex min-w-0 items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-container text-primary">
                    <Icon name="event" size={22} />
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-2">
                      <span className="truncate text-title-md text-on-surface">
                        {item.title || "Untitled meeting"}
                      </span>
                      {day && (
                        <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-label-sm text-primary">
                          {day}
                        </span>
                      )}
                    </p>
                    <p className="text-body-sm text-on-surface-variant">
                      {formatDateTime(item.scheduledFor)}
                    </p>
                  </div>
                </div>
                <Link
                  to={`/room/${item.code}`}
                  className="flex h-9 shrink-0 items-center gap-1 rounded-lg bg-primary px-4 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary-container">
                  <Icon name="play_arrow" size={18} />
                  Start
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
