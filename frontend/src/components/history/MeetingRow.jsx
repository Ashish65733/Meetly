import { useCopyToClipboard } from "../../hooks/useCopyToClipboard";
import { formatTime } from "../../utils/format";
import { tzLabel } from "../../utils/time";
import Icon from "../common/Icon";

export default function MeetingRow({ item, onRejoin }) {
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
            <time dateTime={new Date(item.date).toISOString()}>
              {formatTime(item.date)} {tzLabel(item.date)}
            </time>
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end md:self-center">
        <button
          type="button"
          onClick={() => copy(link, item.id)}
          aria-label={`Copy link for ${item.meetingCode}`}
          title="Copy room link"
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container-low text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface">
          <Icon
            name={copiedKey === item.id ? "check" : "share"}
            size={18}
            className={copiedKey === item.id ? "text-secondary" : ""}
          />
        </button>
        <button
          type="button"
          onClick={() => onRejoin(item)}
          className="flex h-9 items-center gap-1 rounded-lg bg-primary px-4 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary-container">
          <Icon name="sync" size={16} />
          Rejoin
        </button>
      </div>
    </li>
  );
}
