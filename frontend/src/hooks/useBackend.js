import { useContext } from "react";
import { BackendContext } from "../contexts/backend-context";

// -> { status: "checking" | "waking" | "ready" | "failed", retry }
export const useBackend = () => {
  const ctx = useContext(BackendContext);
  if (!ctx) throw new Error("useBackend must be used inside <BackendProvider>");
  return ctx;
};
