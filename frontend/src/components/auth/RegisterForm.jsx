import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import {
  getErrorMessage,
  validateName,
  validatePassword,
  validateUsername,
} from "../../utils/validators";
import AuthAlert from "./AuthAlert";
import AuthField from "./AuthField";
import PasswordStrength from "./PasswordStrength";
import SubmitButton from "./SubmitButton";

export default function RegisterForm({ onRegistered }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", username: "", password: "" });
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    const next = {
      name: validateName(form.name),
      username: validateUsername(form.username),
      password: validatePassword(form.password),
      terms: terms ? "" : "Accept the terms to continue",
    };
    setErrors(next);
    setServerError("");
    if (Object.values(next).some(Boolean)) return;

    setLoading(true);
    try {
      const message = await register({
        name: form.name.trim(),
        username: form.username.trim(),
        password: form.password,
      });
      onRegistered(form.username.trim(), message);
    } catch (err) {
      const msg = getErrorMessage(err);
      // 409: surface on the field it belongs to, not only in the banner.
      if (err?.response?.status === 409) {
        setErrors((prev) => ({ ...prev, username: msg }));
      } else {
        setServerError(msg);
      }
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <AuthAlert>{serverError}</AuthAlert>

      <AuthField
        label="Full name"
        icon="badge"
        autoComplete="name"
        placeholder="Alex Morgan"
        value={form.name}
        error={errors.name}
        onChange={set("name")}
      />
      <AuthField
        label="Username"
        icon="person"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="alex_morgan"
        hint="4-20 characters: letters, numbers or underscore."
        value={form.username}
        error={errors.username}
        onChange={set("username")}
      />
      <div>
        <AuthField
          label="Password"
          icon="lock"
          type="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          value={form.password}
          error={errors.password}
          onChange={set("password")}
        />
        <PasswordStrength password={form.password} />
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-2.5 text-body-md text-on-surface-variant">
          <input
            type="checkbox"
            checked={terms}
            onChange={(e) => setTerms(e.target.checked)}
            aria-invalid={Boolean(errors.terms)}
            className="mt-0.5 h-4 w-4 rounded border-outline-variant accent-primary-container"
          />
          <span>I agree to the Terms of Service and Privacy Policy.</span>
        </label>
        {errors.terms && (
          <p className="mt-1.5 text-body-sm text-error">{errors.terms}</p>
        )}
      </div>

      <SubmitButton loading={loading} loadingText="Creating account…">
        Create account
      </SubmitButton>
    </form>
  );
}
