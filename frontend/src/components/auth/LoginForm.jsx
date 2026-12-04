import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import {
  getErrorMessage,
  validateLoginPassword,
  validateLoginUsername,
} from "../../utils/validators";
import AuthAlert from "./AuthAlert";
import AuthField from "./AuthField";
import SubmitButton from "./SubmitButton";

// On success the PublicRoute guard sees isAuthenticated and redirects, so this
// component does not navigate itself.
export default function LoginForm({ defaultUsername = "", notice = "" }) {
  const { login } = useAuth();
  const [username, setUsername] = useState(defaultUsername);
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const next = {
      username: validateLoginUsername(username),
      password: validateLoginPassword(password),
    };
    setErrors(next);
    setServerError("");
    if (next.username || next.password) return;

    setLoading(true);
    try {
      await login({ username: username.trim(), password, remember });
    } catch (err) {
      setServerError(getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <AuthAlert type="success">{notice}</AuthAlert>
      <AuthAlert>{serverError}</AuthAlert>

      <AuthField
        label="Username"
        icon="person"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="your_username"
        value={username}
        error={errors.username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <AuthField
        label="Password"
        icon="lock"
        type="password"
        autoComplete="current-password"
        placeholder="Enter your password"
        value={password}
        error={errors.password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <label className="flex cursor-pointer items-center gap-2.5 text-body-md text-on-surface-variant">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
          className="h-4 w-4 rounded border-outline-variant accent-primary-container"
        />
        Keep me signed in on this device
      </label>

      <SubmitButton loading={loading} loadingText="Signing in…">
        Sign in
      </SubmitButton>
    </form>
  );
}
