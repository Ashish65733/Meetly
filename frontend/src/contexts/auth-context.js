import { createContext } from "react";

// null until <AuthProvider> mounts, so useAuth can detect a missing provider.
export const AuthContext = createContext(null);
