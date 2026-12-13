import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../../api/authService";
import { useAuth } from "../../hooks/useAuth";
import { getErrorMessage } from "../../utils/validators";
import AuthAlert from "../auth/AuthAlert";
import AuthField from "../auth/AuthField";

// Deleting an account can't be undone, so it asks for the password first.
export default function DeleteAccountDialog({ onCancel }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !busy && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel, busy]);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!password) return setError("Enter your password to confirm.");
    setBusy(true);
    setError("");
    try {
      await authService.deleteAccount({ password });
      await logout(); // clears the local session
      navigate("/", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <form
        onSubmit={onSubmit}
        noValidate
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        className="w-full max-w-sm space-y-4 rounded-2xl bg-surface-container-lowest p-6 shadow-xl">
        <div>
          <h2 id="delete-title" className="text-headline-sm text-on-surface">
            Delete your account?
          </h2>
          <p className="mt-2 text-body-md text-on-surface-variant">
            This permanently removes your account and meeting history. It can't
            be undone.
          </p>
        </div>
        <AuthField
          label="Confirm with your password"
          icon="lock"
          type="password"
          value={password}
          autoFocus
          autoComplete="current-password"
          onChange={(e) => setPassword(e.target.value)}
        />
        <AuthAlert>{error}</AuthAlert>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="h-10 flex-1 rounded-lg border border-outline-variant text-label-lg text-on-surface hover:bg-surface-container disabled:opacity-60">
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="h-10 flex-1 rounded-lg bg-error text-label-lg text-on-error hover:opacity-90 disabled:opacity-60">
            {busy ? "Deleting…" : "Delete account"}
          </button>
        </div>
      </form>
    </div>
  );
}
