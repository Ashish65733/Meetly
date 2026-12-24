import { api } from "./client";

export const healthService = {
  // -> { ok: true, ready: boolean }. `ready` is false while the server is still connecting to the database.
  check: (timeout) => api.get("/health", { timeout }),
};
