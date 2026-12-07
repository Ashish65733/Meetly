import { useCallback, useEffect, useRef, useState } from "react";

// copy(text, key) -> copiedKey === key for ~2s, so each button can show "Copied".
export function useCopyToClipboard(resetMs = 2000) {
  const [copiedKey, setCopiedKey] = useState(null);
  const timer = useRef(0);

  const copy = useCallback(
    async (text, key = "default") => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        return false; // insecure origin or permission denied
      }
      setCopiedKey(key);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopiedKey(null), resetMs);
      return true;
    },
    [resetMs],
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return { copiedKey, copy };
}
