// Recent rooms are remembered per user on THIS device (localStorage) until the
// backend's activity API exists. Call upsertRecent() from anywhere that joins a
// room (e.g. VideoMeet) to have it show up on the dashboard.
const MAX = 8;
const key = (username) => `meetly:recent:${username}`;

export function loadRecent(username) {
  try {
    const list = JSON.parse(localStorage.getItem(key(username)));
    return Array.isArray(list)
      ? list.filter(
          (i) => i && typeof i.code === "string" && typeof i.at === "number",
        )
      : [];
  } catch {
    return [];
  }
}

export function saveRecent(username, list) {
  try {
    localStorage.setItem(key(username), JSON.stringify(list));
  } catch {
    /* storage unavailable: recents just won't persist */
  }
}

// Newest first, one entry per room code.
export function upsertRecent(list, { code, role }) {
  return [
    { code, role, at: Date.now() },
    ...list.filter((i) => i.code !== code),
  ].slice(0, MAX);
}
