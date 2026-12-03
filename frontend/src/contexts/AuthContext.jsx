import { createContext, useContext, useState } from "react";
import { authService } from "../api/authService";
import axios from "axios";
import httpStatus from "http-status";

export const AuthContext = createContext({});

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

export const AuthProvider = ({ children }) => {
  const authContext = useContext(AuthContext);

  const [user, setUser] = useState(authContext);

  const login = async (credentials) => {
    try {
      let request = await authService.login(credentials);

      if (request.status === httpStatus.OK) {
        localStorage.setItem("token", request.data.token);
        setUser(request.data.user);
        return request.data;
      }
    } catch (err) {
      throw err;
    }
  };

  const register = async (credentials) => {
    try {
      let request = await authService.register(credentials);

      if (request.status === httpStatus.CREATED) {
        return request.data.message;
      }
    } catch (err) {
      throw err;
    }
  };

  const data = {
    user,
    setUser,
    register,
    login,
  };

  return <AuthContext.Provider value={data}>{children}</AuthContext.Provider>;
};
