import { useEffect, useId, useRef, useState } from "react";
import { extractRoomCode, isValidRoomCode } from "../../utils/roomCode";
import Icon from "../common/Icon";

export default function JoinMeetingCard({ onJoin }) {
  const inputId = useId();
  const errorId = useId();
  const inputRef = useRef(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  // Keyboard shortcut: "/" or Ctrl/Cmd+J jumps to the code field.
  useEffect(() => {
    const onKey = (e) => {
      const el = document.activeElement;
      const typing =
        /^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName) || el?.isContentEditable;
      const combo = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j";
      const slash = e.key === "/" && !typing && !e.metaKey && !e.ctrlKey;
      if (combo || slash) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const paste = async () => {
    try {
      setValue(await navigator.clipboard.readText());
      setError("");
    } catch {
      /* clipboard blocked: user can paste manually */
    }
    inputRef.current?.focus();
  };

  const submit = (e) => {
    e.preventDefault();
    const code = extractRoomCode(value);
    if (!isValidRoomCode(code)) {
      setError("Enter a valid room code or invite link (e.g. sync-402).");
      inputRef.current?.focus();
      return;
    }
    onJoin(code);
  };

  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-xl bg-surface-container-lowest p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6 lg:col-span-5">
      <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-surface-container/60 blur-3xl" />

      <form
        onSubmit={submit}
        noValidate
        className="relative z-10 flex h-full flex-col justify-between gap-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-container-low text-primary shadow-sm">
              <Icon name="login" size={26} />
            </span>
            <span className="rounded-full bg-surface-container px-2.5 py-1 text-label-sm font-medium text-on-surface-variant">
              Instant entry
            </span>
          </div>

          <div className="space-y-1">
            <h2 className="text-headline-sm text-on-surface">Join a meeting</h2>
            <p className="text-body-md text-on-surface-variant">
              Enter the invite code or link from the host.
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={inputId}
              className="block text-label-md text-on-surface">
              Room code or invite link
            </label>
            <div className="relative flex items-center">
              <Icon
                name="tag"
                size={20}
                className="pointer-events-none absolute left-3 text-on-surface-variant"
              />
              <input
                ref={inputRef}
                id={inputId}
                type="text"
                value={value}
                autoComplete="off"
                spellCheck="false"
                placeholder="e.g. sync-402"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                onChange={(e) => {
                  setValue(e.target.value);
                  if (error) setError("");
                }}
                className={`h-11 w-full rounded-lg border bg-surface-container-lowest pl-10 pr-24 text-body-md text-on-surface placeholder:text-outline/70 transition-all focus:outline-none focus:ring-2 ${
                  error
                    ? "border-error focus:ring-error/25"
                    : "border-outline-variant focus:border-primary-container focus:ring-primary-container/25"
                }`}
              />
              <button
                type="button"
                onClick={paste}
                className="absolute right-1.5 flex h-8 items-center gap-1 rounded-md px-2 text-label-md text-primary hover:bg-surface-container-low">
                <Icon name="content_paste" size={16} />
                Paste
              </button>
            </div>
            {error ? (
              <p
                id={errorId}
                role="alert"
                className="flex items-center gap-1 text-body-sm text-error">
                <Icon name="error" size={14} />
                {error}
              </p>
            ) : (
              <p className="flex items-center gap-1 text-body-sm text-on-surface-variant">
                <Icon name="info" size={14} />
                Press{" "}
                <kbd className="rounded border border-outline-variant px-1 font-mono text-label-sm">
                  /
                </kbd>{" "}
                to jump here
              </p>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <button
            type="submit"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-title-md text-on-primary shadow transition-all hover:bg-primary-container active:scale-[0.99]">
            Join meeting
            <Icon name="arrow_forward" size={18} />
          </button>
          <p className="flex items-center justify-center gap-1.5 text-body-sm text-on-surface-variant">
            <Icon name="verified_user" size={14} className="text-secondary" />
            No password needed with a room code.
          </p>
        </div>
      </form>
    </div>
  );
}
