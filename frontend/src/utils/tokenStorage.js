const KEY = "token";

// "Remember me" -> localStorage (survives restarts); otherwise sessionStorage
// (cleared when the tab closes). Reads check both.
export const tokenStorage = {
  get() {
    try {
      return localStorage.getItem(KEY) || sessionStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set(token, remember = true) {
    try {
      this.clear();
      (remember ? localStorage : sessionStorage).setItem(KEY, token);
    } catch {
      /* storage unavailable (private mode): session lives in memory only */
    }
  },
  clear() {
    try {
      localStorage.removeItem(KEY);
      sessionStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
};
