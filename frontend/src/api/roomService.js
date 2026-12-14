import { api } from "./client";

export const roomService = {
  // Logged-in users only. Omit `code` to let the server generate one.
  // Creates the meeting and makes you its host; it goes live when you enter it.
  create: (code) => api.post("/rooms", code ? { code } : {}),

  // Schedule a meeting for later. scheduledFor is an ISO string (a real moment, any time zone).
  // -> { room: { code, status, title, scheduledFor } }
  schedule: ({ title, scheduledFor }) =>
    api.post("/rooms", { title, scheduledFor }),

  // Your upcoming scheduled meetings, soonest first -> { rooms }
  upcoming: (signal) => api.get("/rooms/scheduled", { signal }),

  // Host only, before the meeting starts. patch: { title?, scheduledFor? }
  update: (code, patch) =>
    api.patch(`/rooms/${encodeURIComponent(code)}`, patch),

  // Host only, before the meeting starts. The code can't be used again.
  cancel: (code) => api.delete(`/rooms/${encodeURIComponent(code)}`),

  // Public. Answers "can I join this?" -> { state, joinable, isHost, title, scheduledFor, message }
  //   state: live | not_started | ended | not_found
  status: (code, signal) =>
    api.get(`/rooms/${encodeURIComponent(code)}`, { signal }),
};
