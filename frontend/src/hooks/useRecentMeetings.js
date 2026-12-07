import { useCallback, useEffect, useState } from "react";
import { loadRecent, saveRecent, upsertRecent } from "../utils/recentMeetings";

export function useRecentMeetings(username) {
  const [items, setItems] = useState(() => loadRecent(username));

  useEffect(() => {
    saveRecent(username, items);
  }, [username, items]);

  const add = useCallback(
    (entry) => setItems((list) => upsertRecent(list, entry)),
    [],
  );
  const remove = useCallback(
    (code) => setItems((list) => list.filter((i) => i.code !== code)),
    [],
  );
  const clear = useCallback(() => setItems([]), []);

  return { items, add, remove, clear };
}
