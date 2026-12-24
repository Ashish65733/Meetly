import { createContext } from "react";

// null until <BackendProvider> mounts, so useBackend can detect a missing provider.
export const BackendContext = createContext(null);
