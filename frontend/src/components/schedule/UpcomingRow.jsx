import { useState } from "react";
import { Link } from "react-router-dom";
import { roomService } from "../../api/roomService";
import { useCopyToClipboard } from "../../hooks/useCopyToClipboard";
import {
  downloadIcs,
  googleCalendarUrl,
  meetingLink,
} from "../../utils/calendar";
import { formatDateTime, isPast, relativeDay } from "../../utils/time";
import { getErrorMessage } from "../../utils/validators";
import Icon from "../common/Icon";
import ScheduleForm from "./ScheduleForm";

const iconBtn =
  "flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container-low text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface";
const textBtn =
  "flex items-center gap-1 text-label-md font-semibold text-primary hover:text-primary-container";

export default function UpcomingRow({ item, onCancelled, onUpdated }) {
  const { copiedKey, copy } = useCopyToClipboard();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const day = relativeDay(item.scheduledFor);
  const due = isPast(item.scheduledFor);
  const calendarEvent = {
    title: item.title,
    code: item.code,
    start: item.scheduledFor,
  };

  const cancelMeeting = async () => {
    setBusy(true);
    setError("");
    try {
      await roomService.cancel(item.code);
      onCancelled(item.code); // the row disappears
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  const save = async ({ title, scheduledFor }) => {
    const { data } = await roomService.update(item.code, {
      title,
      scheduledFor: scheduledFor.toISOString(),
    });
    onUpdated(data.room);
    setEditing(false);
  };

  if (editing) {
    return (
      <li className="space-y-4 p-4 sm:p-5">
        <h3 className="text-title-md text-on-surface">Edit meeting</h3>
        <ScheduleForm
          initial={item}
          submitLabel="Save changes"
          busyLabel="Saving…"
          onSubmit={save}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li className="space-y-3 p-4 sm:p-5">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div className="flex min-w-0 items-start gap-4">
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
        </div>

        <div className="flex shrink-0 items-center gap-2 self-end md:self-center">
          <button
            type="button"
            onClick={() => copy(meetingLink(item.code), item.code)}
            aria-label={`Copy link for ${item.title || item.code}`}
            title="Copy meeting link"
            className={iconBtn}>
            <Icon
              name={copiedKey === item.code ? "check" : "share"}
              size={18}
              className={copiedKey === item.code ? "text-secondary" : ""}
            />
          </button>
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label={`Edit ${item.title || item.code}`}
            title="Edit title or time"
            className={iconBtn}>
            <Icon name="edit" size={18} />
          </button>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            disabled={confirming}
            aria-label={`Cancel ${item.title || item.code}`}
            title="Cancel meeting"
            className={`${iconBtn} hover:text-error disabled:opacity-50`}>
            <Icon name="event_busy" size={18} />
          </button>
          <Link
            to={`/room/${item.code}`}
            className="flex h-9 items-center gap-1 rounded-lg bg-primary px-4 text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary-container">
            <Icon name="play_arrow" size={18} />
            Start
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pl-0 sm:pl-15">
        <span className="text-label-sm uppercase text-on-surface-variant">
          Add to calendar
        </span>
        <a
          href={googleCalendarUrl(calendarEvent)}
          target="_blank"
          rel="noreferrer"
          className={textBtn}>
          Google Calendar
        </a>
        <button
          type="button"
          onClick={() => downloadIcs(calendarEvent)}
          className={textBtn}>
          Download .ics
        </button>
      </div>

      {confirming && (
        <div
          role="alertdialog"
          aria-label="Confirm cancel"
          className="flex flex-col gap-3 rounded-lg bg-error-container/40 p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-body-md text-on-surface">
            Cancel this meeting? Its link will stop working for good.
          </p>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={busy}
              className="h-9 rounded-lg border border-outline-variant px-4 text-label-md text-on-surface hover:bg-surface-container disabled:opacity-60">
              Keep it
            </button>
            <button
              type="button"
              onClick={cancelMeeting}
              disabled={busy}
              className="h-9 rounded-lg bg-error px-4 text-label-md text-on-error hover:opacity-90 disabled:opacity-60">
              {busy ? "Cancelling…" : "Cancel meeting"}
            </button>
          </div>
        </div>
      )}
      {error && (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-body-sm text-error">
          <Icon name="error" size={14} />
          {error}
        </p>
      )}
    </li>
  );
}
