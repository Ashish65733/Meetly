import { api } from "./client";
import { rangeStart } from "../utils/history";

export const activityService = {
  // Called when the user actually joins a room. role: "hosted" | "joined"
  add: ({ meetingCode, role }) =>
    api.post("/user/add-to-activity", { meetingCode, role }),

  // filters: { q, role, range, sort, page, limit }  (range: all | today | 7d | 30d)
  list: ({ range, ...filters } = {}, signal) => {
    const from = rangeStart(range);
    const params = { ...filters, ...(from && { from: from.toISOString() }) };
    for (const k of Object.keys(params))
      if (params[k] === "" || params[k] == null) delete params[k];
    return api.get("/user/get-all-activity", { params, signal });
  },
};
