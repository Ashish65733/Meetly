import { api } from "./client";

export const authService = {
  register: (data) => api.post("/user/register", data), // { name, username, password }
  login: (data) => api.post("/user/login", data), // { username, password } -> { message, token, user }
  me: () => api.get("/user/me"), // -> { user }
  logout: () => api.post("/user/logout"),
  updateProfile: (data) => api.patch("/user/me", data), // { name } -> { user }
  changePassword: (data) => api.post("/user/change-password", data), // { currentPassword, newPassword }
  deleteAccount: (data) => api.delete("/user/me", { data }), // { password }
};
