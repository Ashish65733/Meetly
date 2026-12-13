import { useState } from "react";
import { authService } from "../../api/authService";
import { MIN_PASSWORD_LENGTH, getErrorMessage } from "../../utils/validators";
import AuthAlert from "../auth/AuthAlert";
import AuthField from "../auth/AuthField";
import SubmitButton from "../auth/SubmitButton";

export default function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setDone(false);
    if (!current) return setError("Enter your current password.");
    if (next.length < MIN_PASSWORD_LENGTH)
      return setError(
        `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      );
    if (next !== confirm) return setError("The new passwords don't match.");

    setBusy(true);
    setError("");
    try {
      await authService.changePassword({
        currentPassword: current,
        newPassword: next,
      });
      setCurrent("");
      setNext("");
      setConfirm("");
      setDone(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <AuthField
        label="Current password"
        icon="lock"
        type="password"
        value={current}
        autoComplete="current-password"
        onChange={(e) => setCurrent(e.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <AuthField
          label="New password"
          icon="key"
          type="password"
          value={next}
          autoComplete="new-password"
          onChange={(e) => setNext(e.target.value)}
        />
        <AuthField
          label="Confirm new password"
          icon="key"
          type="password"
          value={confirm}
          autoComplete="new-password"
          onChange={(e) => setConfirm(e.target.value)}
        />
      </div>
      <AuthAlert>{error}</AuthAlert>
      <AuthAlert type="success">{done ? "Password changed." : ""}</AuthAlert>
      <div className="sm:w-48">
        <SubmitButton loading={busy} loadingText="Updating…">
          Change password
        </SubmitButton>
      </div>
    </form>
  );
}
