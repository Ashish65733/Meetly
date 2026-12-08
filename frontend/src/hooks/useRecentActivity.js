import { useCallback, useEffect, useState } from "react";
import { activityService } from "../api/activityService";
import { getErrorMessage } from "../utils/validators";

const FETCH_COUNT = 30; // the server logs every join, so fetch extra and dedupe
const SHOW_COUNT = 5;

// One row per room, newest first.
function uniqueRooms(meetings) {
  const seen = new Set();
  const rooms = [];
  for (const m of meetings) {
    if (seen.has(m.meetingCode)) continue;
    seen.add(m.meetingCode);
    rooms.push(m);
  }
  return rooms.slice(0, SHOW_COUNT);
}

// The dashboard's "Recent meetings": the latest rooms from the server history.
export function useRecentActivity() {
  const [state, setState] = useState({
    status: "loading",
    items: [],
    error: "",
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    activityService
      .list({ limit: FETCH_COUNT }, ctrl.signal)
      .then(({ data }) =>
        setState({
          status: "ready",
          items: uniqueRooms(data.meetings),
          error: "",
        }),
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

  return { ...state, retry };
}
