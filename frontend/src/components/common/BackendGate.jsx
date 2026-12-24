import { useLocation } from "react-router-dom";
import { useBackend } from "../../hooks/useBackend";
import Icon from "./Icon";
import ServerStarting from "./ServerStarting";

// Pages that are just text and links: they can be read while the server is still asleep.
const STATIC_PATHS = new Set(["/", "/about", "/401"]);

// While the server is asleep or unreachable:
//   * pages that need it show the full "server is starting" screen instead
//   * static pages stay readable and get a small notice at the bottom
export default function BackendGate({ children }) {
  const { status, retry } = useBackend();
  const { pathname } = useLocation();

  const down = status === "waking" || status === "failed";
  if (!down) return children;

  if (!STATIC_PATHS.has(pathname))
    return <ServerStarting failed={status === "failed"} onRetry={retry} />;

  return (
    <>
      {children}
      <div
        role="status"
        className="fixed bottom-4 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-body-md text-white shadow-lg">
        {status === "failed" ? (
          <>
            <Icon
              name="cloud_off"
              size={20}
              className="shrink-0 text-error-container"
            />
            <span className="flex-1">Can't reach the server right now.</span>
            <button
              type="button"
              onClick={retry}
              className="shrink-0 text-label-md font-semibold text-secondary-fixed-dim hover:underline">
              Try again
            </button>
          </>
        ) : (
          <>
            <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-white/80 border-t-transparent motion-reduce:animate-none" />
            <span>
              Server is starting up. Sign in and meetings will work in a moment.
            </span>
          </>
        )}
      </div>
    </>
  );
}
