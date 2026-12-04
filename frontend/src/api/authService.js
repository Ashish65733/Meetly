import { api } from "./client";

export const authService = {
  register: (data) => api.post("/user/register", data), // { name, username, password }
  login: (data) => api.post("/user/login", data), // { username, password } -> { message, token, user }
  me: () => api.get("/user/me"), // -> { user }
  logout: () => api.post("/user/logout"),
};
