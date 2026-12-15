import Icon from "../common/Icon";
import UpcomingRow from "./UpcomingRow";

function Message({ icon, title, body, error = false, children }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-container-lowest px-6 py-12 text-center shadow-sm">
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-full ${error ? "bg-error-container text-error" : "bg-surface-container text-primary"}`}>
        <Icon name={icon} size={26} />
      </span>
      <p className="text-title-md text-on-surface">{title}</p>
      <p className="max-w-sm text-body-md text-on-surface-variant">{body}</p>
      {children}
    </div>
  );
}

function Skeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading upcoming meetings"
      className="divide-y divide-surface-container-high/50 overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="flex animate-pulse items-center gap-4 p-5 motion-reduce:animate-none">
          <span className="h-11 w-11 rounded-xl bg-surface-container" />
          <div className="flex-1 space-y-2">
            <span className="block h-4 w-40 rounded bg-surface-container" />
            <span className="block h-3 w-28 rounded bg-surface-container-high" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function UpcomingList({
  status,
  items,
  error,
  onRetry,
  onCancelled,
  onUpdated,
}) {
  if (status === "loading") return <Skeleton />;

  if (status === "error") {
    return (
      <Message
        icon="error"
        error
        title="Couldn't load your meetings"
        body={error}>
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 rounded-lg bg-primary-container px-5 py-2 text-label-lg text-on-primary hover:bg-primary">
          Try again
        </button>
      </Message>
    );
  }

  if (!items.length) {
    return (
      <Message
        icon="event_available"
        title="Nothing scheduled"
        body="Plan a meeting with the form and it will show up here."
      />
    );
  }

  return (
    <ul className="divide-y divide-surface-container-high/50 overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm">
      {items.map((item) => (
        <UpcomingRow
          key={item.code}
          item={item}
          onCancelled={onCancelled}
          onUpdated={onUpdated}
        />
      ))}
    </ul>
  );
}
