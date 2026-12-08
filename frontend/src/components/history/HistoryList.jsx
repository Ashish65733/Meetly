import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { groupByDay } from "../../utils/history";
import Icon from "../common/Icon";
import MeetingRow from "./MeetingRow";

function Skeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading meetings"
      className="divide-y divide-surface-container-high/50 overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex animate-pulse items-center gap-4 p-5 motion-reduce:animate-none">
          <span className="h-11 w-11 rounded-xl bg-surface-container" />
          <div className="flex-1 space-y-2">
            <span className="block h-4 w-40 rounded bg-surface-container" />
            <span className="block h-3 w-20 rounded bg-surface-container-high" />
          </div>
          <span className="hidden h-9 w-24 rounded-lg bg-surface-container sm:block" />
        </div>
      ))}
    </div>
  );
}

function Message({ icon, title, body, children, tone = "primary" }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-container-lowest px-6 py-14 text-center shadow-sm">
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-full ${tone === "error" ? "bg-error-container text-error" : "bg-surface-container text-primary"}`}>
        <Icon name={icon} size={26} />
      </span>
      <p className="text-title-md text-on-surface">{title}</p>
      <p className="max-w-sm text-body-md text-on-surface-variant">{body}</p>
      {children}
    </div>
  );
}

const actionClass =
  "mt-2 rounded-lg bg-primary-container px-5 py-2 text-label-lg text-on-primary hover:bg-primary";

export default function HistoryList({
  activity,
  hasFilters,
  onClearFilters,
  onRejoin,
}) {
  const navigate = useNavigate();
  const {
    loading,
    error,
    items,
    total,
    counts,
    hasMore,
    loadMore,
    loadingMore,
    moreError,
    retry,
  } = activity;
  const groups = useMemo(() => groupByDay(items), [items]);

  if (loading) return <Skeleton />;

  if (error) {
    return (
      <Message
        icon="error"
        tone="error"
        title="Couldn't load your history"
        body={error}>
        <button type="button" onClick={retry} className={actionClass}>
          Try again
        </button>
      </Message>
    );
  }

  if (items.length === 0) {
    return hasFilters ? (
      <Message
        icon="search_off"
        title="No meetings match"
        body="Try a different room code or widen the time range.">
        <button type="button" onClick={onClearFilters} className={actionClass}>
          Clear filters
        </button>
      </Message>
    ) : (
      <Message
        icon="history"
        title="No meetings yet"
        body="Meetings you start or join while signed in will show up here.">
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className={actionClass}>
          Go to dashboard
        </button>
      </Message>
    );
  }

  return (
    <div className="space-y-8">
      {groups.map((g) => (
        <section key={g.key} aria-label={g.label}>
          <div className="mb-3 flex items-center gap-2">
            <h2 className="text-title-md font-bold text-on-surface">
              {g.label}
            </h2>
            <span className="text-body-md text-on-surface-variant">
              — {g.dateText}
            </span>
            <span className="ml-1 rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm font-semibold text-primary">
              {g.items.length} {g.items.length === 1 ? "session" : "sessions"}
            </span>
          </div>
          <ul className="divide-y divide-surface-container-high/50 overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm">
            {g.items.map((item) => (
              <MeetingRow key={item.id} item={item} onRejoin={onRejoin} />
            ))}
          </ul>
        </section>
      ))}

      {hasMore && (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={loadMore}
            disabled={loadingMore}
            className="rounded-lg bg-surface-container px-6 py-2.5 text-label-lg text-on-surface shadow-sm transition-colors hover:bg-surface-container-high disabled:opacity-60">
            {loadingMore
              ? "Loading…"
              : `Load more (${Math.max(total - items.length, 0)} left)`}
          </button>
          {moreError && (
            <p role="alert" className="text-body-sm text-error">
              {moreError}
            </p>
          )}
        </div>
      )}
      {!hasMore && counts.all > 0 && (
        <p className="text-center text-body-sm text-on-surface-variant">
          You&apos;ve reached the end.
        </p>
      )}
    </div>
  );
}
