import { useState } from "react";
import { authService } from "../../api/authService";
import { useAuth } from "../../hooks/useAuth";
import { getErrorMessage } from "../../utils/validators";
import AuthAlert from "../auth/AuthAlert";
import AuthField from "../auth/AuthField";
import SubmitButton from "../auth/SubmitButton";

export default function ProfileForm() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return setError("Name can't be empty.");
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const { data } = await authService.updateProfile({ name });
      updateUser(data.user);
      setName(data.user.name);
      setSaved(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const unchanged = name.trim() === (user?.name ?? "");

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <AuthField
        label="Full name"
        icon="badge"
        value={name}
        maxLength={60}
        autoComplete="name"
        onChange={(e) => {
          setName(e.target.value);
          setSaved(false);
        }}
      />
      <AuthField
        label="Username"
        icon="alternate_email"
        value={user?.username ?? ""}
        readOnly
        hint="Your username can't be changed."
      />
      <AuthAlert>{error}</AuthAlert>
      <AuthAlert type="success">{saved ? "Profile updated." : ""}</AuthAlert>
      <div className="sm:w-48">
        <SubmitButton loading={busy} loadingText="Saving…" disabled={unchanged}>
          Save changes
        </SubmitButton>
      </div>
    </form>
  );
}
