import Icon from "../common/Icon";

const TONES = {
  neutral: "bg-surface-container text-on-surface-variant",
  info: "bg-primary/10 text-primary",
  danger: "bg-error-container text-error",
};

// A full-page message used for every "you can't be in the call" state:
// meeting unavailable, waiting for the host, declined, ended, disconnected.
export default function GateScreen({
  icon,
  tone = "neutral",
  title,
  message,
  spinner = false,
  children,
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface px-4 py-10">
      <div
        role="status"
        aria-live="polite"
        className="w-full max-w-md rounded-2xl bg-surface-container-lowest p-8 text-center shadow-sm">
        <span
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${TONES[tone]}`}>
          {spinner ? (
            <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-current border-t-transparent motion-reduce:animate-none" />
          ) : (
            <Icon name={icon} size={28} />
          )}
        </span>
        <h1 className="mt-5 text-headline-sm text-on-surface">{title}</h1>
        {message && (
          <p className="mt-2 text-body-md text-on-surface-variant">{message}</p>
        )}
        {children && (
          <div className="mt-6 flex flex-col items-stretch gap-2 sm:flex-row sm:justify-center">
            {children}
          </div>
        )}
      </div>
    </main>
  );
}

export const primaryBtn =
  "inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-label-lg text-on-primary transition-colors hover:bg-primary-container";
export const ghostBtn =
  "inline-flex h-10 items-center justify-center rounded-lg border border-outline-variant px-5 text-label-lg text-on-surface transition-colors hover:bg-surface-container";
