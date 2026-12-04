import { useId, useState } from "react";
import Icon from "../common/Icon";

export default function AuthField({
  label,
  icon,
  error,
  hint,
  type = "text",
  className = "",
  ...inputProps
}) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-label-lg text-on-surface">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <Icon
            name={icon}
            size={20}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline"
          />
        )}
        <input
          id={id}
          type={isPassword && show ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`h-11 w-full rounded-lg border bg-surface-container-lowest text-body-md text-on-surface placeholder:text-outline transition-colors focus:outline-none focus:ring-2 ${
            icon ? "pl-10" : "pl-3.5"
          } ${isPassword ? "pr-11" : "pr-3.5"} ${
            error
              ? "border-error focus:ring-error/30"
              : "border-outline-variant focus:border-primary-container focus:ring-primary-container/25"
          }`}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
            className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-outline hover:bg-surface-container-low hover:text-on-surface"
          >
            <Icon name={show ? "visibility_off" : "visibility"} size={20} />
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 text-body-sm text-error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-body-sm text-on-surface-variant">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
