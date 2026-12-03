import api from "../contexts/AuthContext.jsx";

export const authService = {
  register: (data) => api.post("/user/register", data),       // { name, username, password }
  login: (data) => api.post("/user/login", data),              // { username, password } -> { message, token }
};