import Icon from "../common/Icon";

// Host-only alerts: one card per guest waiting at the door.
export default function JoinRequests({
  requests,
  notice,
  onAdmit,
  onDecline,
  onDismissNotice,
}) {
  if (requests.length === 0 && !notice) return null;

  return (
    <div className="pointer-events-none fixed right-3 top-3 z-40 flex max-h-[80dvh] w-[calc(100vw-1.5rem)] max-w-sm flex-col gap-2 overflow-y-auto">
      {notice && (
        <div
          role="status"
          className="pointer-events-auto flex items-start gap-2 rounded-xl bg-inverse-surface p-3 text-body-sm text-inverse-on-surface shadow-lg">
          <Icon name="info" size={18} className="mt-0.5 shrink-0" />
          <p className="flex-1">{notice}</p>
          <button
            type="button"
            onClick={onDismissNotice}
            aria-label="Dismiss"
            className="shrink-0">
            <Icon name="close" size={18} />
          </button>
        </div>
      )}

      <div aria-live="assertive" className="flex flex-col gap-2">
        {requests.map((req) => (
          <div
            key={req.id}
            role="alert"
            className="pointer-events-auto rounded-xl bg-surface-container-lowest p-3 shadow-lg ring-1 ring-outline-variant/40">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-title-md text-on-primary">
                {req.name.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-title-md text-on-surface">
                  {req.name}
                </p>
                <p className="text-body-sm text-on-surface-variant">
                  wants to join this meeting
                </p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => onDecline(req.id)}
                className="h-9 flex-1 rounded-lg border border-outline-variant text-label-lg text-on-surface transition-colors hover:bg-surface-container">
                Decline
              </button>
              <button
                type="button"
                onClick={() => onAdmit(req.id)}
                className="h-9 flex-1 rounded-lg bg-primary text-label-lg text-on-primary transition-colors hover:bg-primary-container">
                Admit
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
