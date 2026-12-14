import { useState } from "react";
import {
  fromInputs,
  isPast,
  nextHalfHour,
  toInputs,
  tzLabel,
} from "../../utils/time";
import { getErrorMessage } from "../../utils/validators";
import AuthAlert from "../auth/AuthAlert";
import AuthField from "../auth/AuthField";
import SubmitButton from "../auth/SubmitButton";

const MAX_TITLE = 80;

// Title + date + time. Used to schedule a new meeting and to edit one.
// `initial` is { title, scheduledFor }; leave it out for "next half hour".
// onSubmit({ title, scheduledFor: Date }) should throw if saving fails.
export default function ScheduleForm({
  initial,
  submitLabel,
  busyLabel,
  onSubmit,
  onCancel,
}) {
  const [slot] = useState(() =>
    initial?.scheduledFor ? toInputs(initial.scheduledFor) : nextHalfHour(),
  );
  const [title, setTitle] = useState(initial?.title ?? "");
  const [date, setDate] = useState(slot.date);
  const [time, setTime] = useState(slot.time);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    const when = fromInputs(date, time);
    if (!when) return setError("Pick a date and a time.");
    if (isPast(when.getTime() + 60_000))
      return setError("Pick a time in the future.");

    setBusy(true);
    setError("");
    try {
      await onSubmit({ title: title.trim(), scheduledFor: when });
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
    // on success the parent closes or resets this form, so there is nothing to undo here
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <AuthField
        label="Title (optional)"
        icon="edit_note"
        value={title}
        maxLength={MAX_TITLE}
        placeholder="Weekly sync"
        onChange={(e) => setTitle(e.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <AuthField
          label="Date"
          icon="event"
          type="date"
          value={date}
          min={toInputs(new Date()).date}
          onChange={(e) => setDate(e.target.value)}
        />
        <AuthField
          label="Time"
          icon="schedule"
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
      </div>
      <p className="-mt-1 text-body-sm text-on-surface-variant">
        Times are in your time zone ({tzLabel()}). Everyone else sees it in
        theirs.
      </p>
      <AuthAlert>{error}</AuthAlert>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="sm:w-48">
          <SubmitButton loading={busy} loadingText={busyLabel}>
            {submitLabel}
          </SubmitButton>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="h-11 rounded-lg border border-outline-variant px-5 text-label-lg text-on-surface hover:bg-surface-container disabled:opacity-60">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
