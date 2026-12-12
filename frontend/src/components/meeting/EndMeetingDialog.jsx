import { useEffect } from "react";

// The host leaving closes the meeting for EVERYONE, so ask first.
export default function EndMeetingDialog({ onConfirm, onCancel }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="end-title"
        className="w-full max-w-sm rounded-2xl bg-surface-container-lowest p-6 shadow-xl">
        <h2 id="end-title" className="text-headline-sm text-on-surface">
          End meeting for everyone?
        </h2>
        <p className="mt-2 text-body-md text-on-surface-variant">
          You're the host. If you leave, everyone is removed and this meeting
          code can't be used again.
        </p>
        <div className="mt-6 flex gap-2">
          <button
            autoFocus
            type="button"
            onClick={onCancel}
            className="h-10 flex-1 rounded-lg border border-outline-variant text-label-lg text-on-surface hover:bg-surface-container">
            Stay
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-10 flex-1 rounded-lg bg-tertiary-container text-label-lg text-white hover:bg-tertiary">
            End for all
          </button>
        </div>
      </div>
    </div>
  );
}
