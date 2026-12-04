import { useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../common/Icon";
import { extractRoomCode } from "../../utils/roomCode";

const VALID_CODE = /^[a-z0-9][a-z0-9-]{2,31}$/;

export default function QuickJoinInput({ id = "meeting-code", hint }) {
  const navigate = useNavigate();
  const errorId = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    const code = extractRoomCode(value);
    if (!VALID_CODE.test(code)) {
      setError("Enter a valid meeting code or invite link (e.g. sync-402).");
      return;
    }
    setError("");
    
    navigate(`/lobby/${code}`);
  };

  return (
    <div className="flex flex-col gap-2 rounded-xl bg-surface-container-lowest p-2 shadow-sm">
      <form onSubmit={onSubmit} noValidate className="flex items-center gap-1">
        <div className="relative flex-1">
          <label htmlFor={id} className="sr-only">
            Meeting code or invite link
          </label>
          <Icon
            name="meeting_room"
            size={20}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/70"
          />
          <input
            id={id}
            type="text"
            value={value}
            autoComplete="off"
            spellCheck="false"
            placeholder="Enter meeting code (e.g. sync-402)"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError("");
            }}
            className={`h-11 w-full rounded-lg bg-surface-container-low pl-10 pr-3 text-body-md text-on-surface placeholder:text-on-surface-variant/60 transition-all focus:bg-surface-container-lowest focus:outline-none focus:ring-2 ${
              error ? "ring-2 ring-error" : "focus:ring-primary-container"
            }`}
          />
        </div>
        <button
          type="submit"
          className="flex h-11 items-center justify-center rounded-lg bg-inverse-surface px-5 text-title-md text-inverse-on-surface transition-colors hover:bg-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container">
          Join
        </button>
      </form>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1.5 px-1 text-body-sm text-error">
          <Icon name="error" size={14} />
          {error}
        </p>
      ) : (
        hint && <div className="px-1">{hint}</div>
      )}
    </div>
  );
}
