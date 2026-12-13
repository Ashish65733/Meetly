// Per-browser settings (Settings page). Stored locally; no server needed.
const KEY = "meetly:preferences";
const DEFAULTS = { camera: true, mic: true }; // start with camera / mic ON when joining

export function loadPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      camera:
        typeof saved.camera === "boolean" ? saved.camera : DEFAULTS.camera,
      mic: typeof saved.mic === "boolean" ? saved.mic : DEFAULTS.mic,
    };
  } catch {
    return { ...DEFAULTS }; // storage blocked or corrupt: use defaults
  }
}

export function savePreferences(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: the setting just won't persist */
  }
}
