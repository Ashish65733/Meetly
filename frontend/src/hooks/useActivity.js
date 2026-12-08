import { useCallback, useEffect, useState } from "react";
import { activityService } from "../api/activityService";
import { getErrorMessage } from "../utils/validators";

const PAGE_SIZE = 20;
const EMPTY_COUNTS = { all: 0, hosted: 0, joined: 0 };

// Loads the signed-in user's meeting history for the given filters.
// Changing a filter starts a fresh load; loadMore() appends the next page.
export function useActivity(filters) {
  const key = JSON.stringify(filters);
  const [state, setState] = useState({
    key: null, // which filters `items` belong to (null = nothing loaded yet)
    items: [],
    total: 0,
    page: 1,
    pages: 1,
    counts: EMPTY_COUNTS,
    error: "",
  });
  const [tick, setTick] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState("");

  useEffect(() => {
    const ctrl = new AbortController();
    activityService
      .list({ ...JSON.parse(key), page: 1, limit: PAGE_SIZE }, ctrl.signal)
      .then(({ data }) =>
        setState({
          key,
          items: data.meetings,
          total: data.total,
          page: data.page,
          pages: data.pages,
          counts: data.counts,
          error: "",
        }),
      )
      .catch((err) => {
        if (ctrl.signal.aborted) return; // superseded by a newer filter
        setState((s) => ({
          ...s,
          key,
          items: [],
          total: 0,
          error: getErrorMessage(err),
        }));
      });
    return () => ctrl.abort();
  }, [key, tick]);

  const loadMore = useCallback(async () => {
    if (loadingMore || state.page >= state.pages) return;
    setLoadingMore(true);
    setMoreError("");
    try {
      const { data } = await activityService.list({
        ...JSON.parse(key),
        page: state.page + 1,
        limit: PAGE_SIZE,
      });
      setState((s) =>
        s.key !== key
          ? s // filters changed while loading: drop this page
          : {
              ...s,
              items: [...s.items, ...data.meetings],
              page: data.page,
              pages: data.pages,
              total: data.total,
            },
      );
    } catch (err) {
      setMoreError(getErrorMessage(err));
    } finally {
      setLoadingMore(false);
    }
  }, [key, loadingMore, state.page, state.pages]);

  const retry = useCallback(() => {
    setState((s) => ({ ...s, key: null, error: "" })); // back to the loading state
    setTick((t) => t + 1);
  }, []);

  return {
    loading: state.key !== key,
    error: state.error,
    items: state.items,
    total: state.total,
    counts: state.counts,
    hasMore: state.page < state.pages,
    loadMore,
    loadingMore,
    moreError,
    retry,
  };
}
