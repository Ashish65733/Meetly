const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789"; // no look-alike chars (0/o, 1/l/i)

function randomChars(n) {
  const buf = new Uint32Array(n);
  crypto.getRandomValues(buf);
  return Array.from(buf, (v) => ALPHABET[v % ALPHABET.length]).join("");
}

// e.g. "k9w-x2m-p4q"
export function generateRoomCode() {
  return `${randomChars(3)}-${randomChars(3)}-${randomChars(3)}`;
}

// Accepts "sync-402", "https://meetly.io/room/sync-402" or "/room/sync-402".
export function extractRoomCode(raw) {
  const value = raw.trim();
  if (!value) return "";
  const last = value.split(/[/?#]/).filter(Boolean).pop() ?? "";
  return last.toLowerCase();
}

// 3-32 chars: lowercase letters, digits and dashes (same rule the backend rooms accept).
export function isValidRoomCode(code) {
  return /^[a-z0-9][a-z0-9-]{2,31}$/.test(code);
}
