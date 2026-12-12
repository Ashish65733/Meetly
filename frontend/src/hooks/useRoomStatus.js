import { useEffect, useState } from "react";
import axios from "axios";
import { roomService } from "../api/roomService";
import { useAuth } from "./useAuth";

const POLL_MS = 4000;

// Asks the server whether this code can be joined BEFORE we open the camera or
// a socket. While a meeting simply hasn't started yet we keep re-checking, so
// a waiting guest gets in the moment the host starts it.
//
// -> { status: "checking" | "ready" | "unavailable" | "error", info, retry }
export function useRoomStatus(code) {
  const { loading: authLoading } = useAuth(); // wait: the check depends on who you are
  const [result, setResult] = useState({
    code: null,
    info: null,
    failed: false,
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (authLoading) return undefined;
    const controller = new AbortController();

    roomService
      .status(code, controller.signal)
      .then(({ data }) => setResult({ code, info: data, failed: false }))
      .catch((err) => {
        if (!axios.isCancel(err)) setResult({ code, info: null, failed: true });
      });

    return () => controller.abort();
  }, [code, attempt, authLoading]);

  const info = result.code === code ? result.info : null;
  const waitingForHost = info?.state === "not_started" && !info.joinable;

  // Not started yet -> look again shortly.
  useEffect(() => {
    if (!waitingForHost) return undefined;
    const id = setTimeout(() => setAttempt((n) => n + 1), POLL_MS);
    return () => clearTimeout(id);
  }, [waitingForHost, attempt]);

  let status = "checking";
  if (!authLoading && result.code === code) {
    if (result.failed) status = "error";
    else status = info.joinable ? "ready" : "unavailable";
  }

  return { status, info, retry: () => setAttempt((n) => n + 1) };
}
