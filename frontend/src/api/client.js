import axios from "axios";
import { tokenStorage } from "../utils/tokenStorage";

export const AUTH_EXPIRED_EVENT = "auth:expired";

// VITE_API_BASE_URL must include the /api prefix, e.g. http://localhost:3000/api
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "/api",
});

api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url ?? "";
    const isCredentialCall = /\/user\/(login|register)$/.test(url);

    // A 401 on any other call means the stored token is no longer valid.
    if (error.response?.status === 401 && !isCredentialCall) {
      tokenStorage.clear();
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  },
);
