import { api } from "./client";

export const roomService = {
  // Logged-in users only. Omit `code` to let the server generate one.
  // Creates the meeting and makes you its host; it goes live when you enter it.
  create: (code) => api.post("/rooms", code ? { code } : {}),

  // Public. Answers "can I join this?" -> { state, joinable, isHost, message }
  //   state: live | not_started | ended | not_found
  status: (code, signal) =>
    api.get(`/rooms/${encodeURIComponent(code)}`, { signal }),
};
