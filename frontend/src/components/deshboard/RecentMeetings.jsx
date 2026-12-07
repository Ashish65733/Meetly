import { Link } from "react-router-dom";
import { useCopyToClipboard } from "../../hooks/useCopyToClipboard";
import { formatWhen } from "../../utils/format";
import Icon from "../common/Icon";

function RecentRow({ item, onOpen, onRemove }) {
  const { copiedKey, copy } = useCopyToClipboard();
  const link = `${window.location.origin}/room/${item.code}`;

  return (
    <li className="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-surface-container-low/50 sm:p-5 md:flex-row md:items-center">
      <div className="flex min-w-0 items-center gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-container text-primary">
          <Icon
            name={item.role === "hosted" ? "video_call" : "login"}
            size={22}
          />
        </span>
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-surface-container px-2 py-0.5 font-mono text-body-md font-medium text-on-surface">
              {item.code}
            </span>
            <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-on-surface-variant">
              {item.role === "hosted" ? "Hosted" : "Joined"}
            </span>
          </div>
          <p className="flex items-center gap-1 text-label-sm font-medium text-on-surface-variant">
            <Icon name="schedule" size={14} />
            {formatWhen(item.at)}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end md:self-center">
        <button
          type="button"
          onClick={() => copy(link, item.code)}
          aria-label={`Copy link for ${item.code}`}
          title="Copy room link"
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container-low text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface">
          <Icon
            name={copiedKey === item.code ? "check" : "share"}
            size={18}
            className={copiedKey === item.code ? "text-secondary" : ""}
          />
        </button>
        <button
          type="button"
          onClick={() => onRemove(item.code)}
          aria-label={`Remove ${item.code} from recent`}
          title="Remove"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-error-container/40 hover:text-error">
          <Icon name="close" size={18} />
        </button>
        <button
          type="button"
          onClick={() => onOpen(item.code)}
          className="flex h-9 items-center gap-1 rounded-lg bg-primary px-4 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary-container">
          <Icon name="sync" size={16} />
          Rejoin
        </button>
      </div>
    </li>
  );
}

export default function RecentMeetings({ items, onOpen, onRemove, onClear }) {
  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-0.5">
          <h2 className="text-headline-sm text-on-surface">Recent meetings</h2>
          <p className="text-body-md text-on-surface-variant">
            Rooms you started or joined on this device.
          </p>
        </div>
        {items.length > 0 ? (
          <button
            type="button"
            onClick={onClear}
            className="shrink-0 text-label-md text-on-surface-variant hover:text-error">
            Clear all
          </button>
        ) : (
          <Link
            to="/history"
            className="flex shrink-0 items-center gap-1 text-label-md font-semibold text-primary hover:text-primary-container">
            View history
            <Icon name="arrow_forward" size={18} />
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-container-lowest px-6 py-12 text-center shadow-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-container text-primary">
            <Icon name="history" size={26} />
          </span>
          <p className="text-title-md text-on-surface">No meetings yet</p>
          <p className="max-w-sm text-body-md text-on-surface-variant">
            Start an instant meeting or join with a code. It will show up here
            so you can rejoin in one click.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-surface-container-high/50 overflow-hidden rounded-xl bg-surface-container-lowest shadow-sm">
          {items.map((item) => (
            <RecentRow
              key={item.code}
              item={item}
              onOpen={onOpen}
              onRemove={onRemove}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
