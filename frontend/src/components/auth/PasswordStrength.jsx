import { passwordStrength } from "../../utils/validators";

const COLORS = ["bg-error", "bg-error", "bg-amber-500", "bg-secondary-fixed-dim", "bg-secondary"];

export default function PasswordStrength({ password }) {
  const { score, label } = passwordStrength(password);
  if (!password) return null;

  return (
    <div className="mt-1.5" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              i <= score ? COLORS[score] : "bg-surface-container-high"
            }`}
          />
        ))}
      </div>
      <p className="mt-1 text-body-sm text-on-surface-variant">
        Password strength: <span className="font-medium text-on-surface">{label}</span>
      </p>
    </div>
  );
}
