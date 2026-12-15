import { useCallback, useEffect, useState } from "react";
import { roomService } from "../api/roomService";
import { getErrorMessage } from "../utils/validators";

const byTime = (a, b) => new Date(a.scheduledFor) - new Date(b.scheduledFor);

// The signed-in user's upcoming scheduled meetings, soonest first.
// upsert / remove keep the list in step after you add, edit or cancel one,
// so the page doesn't need to re-fetch.
export function useUpcoming() {
  const [state, setState] = useState({
    status: "loading",
    items: [],
    error: "",
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    roomService
      .upcoming(ctrl.signal)
      .then(({ data }) =>
        setState({ status: "ready", items: data.rooms, error: "" }),
      )
      .catch((err) => {
        if (ctrl.signal.aborted) return;
        setState({ status: "error", items: [], error: getErrorMessage(err) });
      });
    return () => ctrl.abort();
  }, [tick]);

  const retry = useCallback(() => {
    setState({ status: "loading", items: [], error: "" });
    setTick((t) => t + 1);
  }, []);

  const upsert = useCallback(
    (room) =>
      setState((s) => ({
        ...s,
        items: [...s.items.filter((r) => r.code !== room.code), room].sort(
          byTime,
        ),
      })),
    [],
  );

  const remove = useCallback(
    (code) =>
      setState((s) => ({
        ...s,
        items: s.items.filter((r) => r.code !== code),
      })),
    [],
  );

  return { ...state, retry, upsert, remove };
}
