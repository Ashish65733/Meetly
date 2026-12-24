import { useCallback, useEffect, useMemo, useState } from "react";
import { BackendContext } from "./backend-context";
import { healthService } from "../api/healthService";

// Free hosting puts the server to sleep when nobody uses it, and the first request
// after that can take a minute. So when the app opens we ask the server "are you up?"
// until it answers, and tell the rest of the app how that is going:
//
//   checking  the first moment; if the server is awake we never leave this state for long
//   waking    no answer yet (after SHOW_AFTER_MS): show the "server is starting" screen
//   ready     the server (and its database) answered
//   failed    still nothing after GIVE_UP_MS: offer a Retry button
const SHOW_AFTER_MS = 1500;
const RETRY_MS = 3000;
const GIVE_UP_MS = 120_000;
const ATTEMPT_TIMEOUT_MS = 10_000;

// Did this attempt prove the server is up?
//   200 + ready:true     yes
//   200 + anything else  no (a host's "waking up" page, or the database is still connecting)
//   4xx                  yes (the server answered, it just has no /health, e.g. an older deploy)
//   5xx / no answer      no (the host's proxy while the server boots)
function isUp(error, response) {
  if (response) return response.status === 200 && response.data?.ready === true;
  const status = error?.response?.status;
  return Boolean(status && status < 500);
}

export function BackendProvider({ children }) {
  const [status, setStatus] = useState("checking");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let retryTimer;
    const startedAt = Date.now();

    // Only show the "starting" screen when the server is actually slow to answer.
    const slowTimer = setTimeout(
      () => setStatus((s) => (s === "checking" ? "waking" : s)),
      SHOW_AFTER_MS,
    );

    const check = async () => {
      let up;
      try {
        up = isUp(null, await healthService.check(ATTEMPT_TIMEOUT_MS));
      } catch (err) {
        up = isUp(err, null);
      }
      if (cancelled) return;
      if (up) return setStatus("ready");
      if (Date.now() - startedAt > GIVE_UP_MS) return setStatus("failed");
      retryTimer = setTimeout(check, RETRY_MS);
    };
    check();

    return () => {
      cancelled = true;
      clearTimeout(slowTimer);
      clearTimeout(retryTimer);
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setStatus("checking");
    setAttempt((n) => n + 1);
  }, []);

  const value = useMemo(() => ({ status, retry }), [status, retry]);
  return (
    <BackendContext.Provider value={value}>{children}</BackendContext.Provider>
  );
}
