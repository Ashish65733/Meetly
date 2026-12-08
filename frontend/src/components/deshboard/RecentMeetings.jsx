import { Link } from "react-router-dom";
import { useCopyToClipboard } from "../../hooks/useCopyToClipboard";
import { formatWhen } from "../../utils/format";
import Icon from "../common/Icon";

function RecentRow({ item, onOpen }) {
  const { copiedKey, copy } = useCopyToClipboard();
  const link = `${window.location.origin}/room/${item.meetingCode}`;
  const hosted = item.role === "hosted";

  return (
    <li className="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-surface-container-low/50 sm:p-5 md:flex-row md:items-center">
      <div className="flex min-w-0 items-center gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-container text-primary">
          <Icon name={hosted ? "video_call" : "login"} size={22} />
        </span>
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-surface-container px-2 py-0.5 font-mono text-body-md font-medium text-on-surface">
              {item.meetingCode}
            </span>
            <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-on-surface-variant">
              {hosted ? "Hosted" : "Joined"}
            </span>
          </div>
          <p className="flex items-center gap-1 text-label-sm font-medium text-on-surface-variant">
            <Icon name="schedule" size={14} />
            {formatWhen(item.date)}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end md:self-center">
        <button
          type="button"
          onClick={() => copy(link, item.meetingCode)}
          aria-label={`Copy link for ${item.meetingCode}`}
          title="Copy room link"
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container-low text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface">
          <Icon
            name={copiedKey === item.meetingCode ? "check" : "share"}
            size={18}
            className={copiedKey === item.meetingCode ? "text-secondary" : ""}
          />
        </button>
        <button
          type="button"
          onClick={() => onOpen(item.meetingCode, item.role)}
          className="flex h-9 items-center gap-1 rounded-lg bg-primary px-4 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary-container">
          <Icon name="sync" size={16} />
          Rejoin
        </button>
      </div>
    </li>
  );
}

function Skeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading recent meetings"
      className="divide-y divide-surface-container-high/50 overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex animate-pulse items-center gap-4 p-5 motion-reduce:animate-none">
          <span className="h-11 w-11 rounded-xl bg-surface-container" />
          <div className="flex-1 space-y-2">
            <span className="block h-4 w-40 rounded bg-surface-container" />
            <span className="block h-3 w-24 rounded bg-surface-container-high" />
          </div>
          <span className="hidden h-9 w-24 rounded-lg bg-surface-container sm:block" />
        </div>
      ))}
    </div>
  );
}

function Message({ icon, title, body, tone, children }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-container-lowest px-6 py-12 text-center shadow-sm">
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

export default function RecentMeetings({
  status,
  items,
  error,
  onOpen,
  onRetry,
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-0.5">
          <h2 className="text-headline-sm text-on-surface">Recent meetings</h2>
          <p className="text-body-md text-on-surface-variant">
            Pick up where you left off.
          </p>
        </div>
        <Link
          to="/history"
          className="flex shrink-0 items-center gap-1 text-label-md font-semibold text-primary hover:text-primary-container">
          View all history
          <Icon name="arrow_forward" size={18} />
        </Link>
      </div>

      {status === "loading" && <Skeleton />}

      {status === "error" && (
        <Message
          icon="error"
          tone="error"
          title="Couldn't load recent meetings"
          body={error}>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 rounded-lg bg-primary-container px-5 py-2 text-label-lg text-on-primary hover:bg-primary">
            Try again
          </button>
        </Message>
      )}

      {status === "ready" && items.length === 0 && (
        <Message
          icon="history"
          title="No meetings yet"
          body="Start an instant meeting or join with a code. It will show up here so you can rejoin in one click."
        />
      )}

      {status === "ready" && items.length > 0 && (
        <ul className="divide-y divide-surface-container-high/50 overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm">
          {items.map((item) => (
            <RecentRow key={item.meetingCode} item={item} onOpen={onOpen} />
          ))}
        </ul>
      )}
    </section>
  );
}
