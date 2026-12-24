import { useElapsed } from "../../hooks/useElapsed";
import Icon from "./Icon";

// Full-page message shown while the (free-tier) server wakes up, or when it never answered.
export default function ServerStarting({ failed = false, onRetry }) {
  const elapsed = useElapsed().slice(3); // "00:12" (mm:ss)

  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface px-4 py-10">
      <div
        role="status"
        aria-live="polite"
        className="w-full max-w-md rounded-2xl bg-surface-container-lowest p-8 text-center shadow-sm">
        <span
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${failed ? "bg-error-container text-error" : "bg-primary/10 text-primary"}`}>
          {failed ? (
            <Icon name="cloud_off" size={28} />
          ) : (
            <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-current border-t-transparent motion-reduce:animate-none" />
          )}
        </span>
        <h1 className="mt-5 text-headline-sm text-on-surface">
          {failed ? "Can't reach the server" : "Starting the server…"}
        </h1>
        <p className="mt-2 text-body-md text-on-surface-variant">
          {failed
            ? "The server didn't respond. It may be down, or your connection dropped. Try again in a moment."
            : "Meetly runs on free hosting, which puts the server to sleep when nobody is using it. Waking it up usually takes under a minute. This page continues by itself."}
        </p>
        {!failed && (
          <p className="mt-4 text-label-md tabular-nums text-on-surface-variant">
            Waiting {elapsed}
          </p>
        )}
        {failed && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-6 text-label-lg text-on-primary transition-colors hover:bg-primary-container">
            Try again
          </button>
        )}
      </div>
    </main>
  );
}
